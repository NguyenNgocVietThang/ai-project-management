"""Thu kết quả job sinh kế hoạch qua API sản phẩm, dùng các brief đã chuẩn bị sẵn độc lập."""

import argparse
import hashlib
import json
import os
import time
from pathlib import Path
from urllib.parse import urlsplit

import httpx


def save(path, record):
    tmp = path.with_suffix(".tmp")
    tmp.write_text(json.dumps(record, ensure_ascii=False, indent=2), encoding="utf8")
    tmp.replace(path)


def request(client, method, path, **kwargs):
    response = client.request(method, path, **kwargs)
    response.raise_for_status()
    return response.json()


def verify_brief(detail, case):
    if detail["status"] != "ready" or detail["idea"] != case["idea"]:
        raise ValueError(f"{case['id']}: ready brief with matching idea required")
    for key, value in case["brief"].items():
        item = detail["items"][key]
        if item["value"] != value or item["status"] != (
            "clear" if value is not None else "skipped"
        ):
            raise ValueError(f"{case['id']}: brief mismatch in {key}")


def collect(client, case, path, initial, timeout):
    if path.exists():
        record = json.loads(path.read_text(encoding="utf8"))
        if any(record.get(k) != v for k, v in initial.items()):
            raise ValueError(f"configuration changed for {path.name}")
        if record["status"] in ("COMPLETED", "FAILED"):
            return
    else:
        verify_brief(request(client, "GET", f"requirement-briefs/{initial['brief_id']}"), case)
        record = dict(initial, status="PREPARED", started_at=time.time(), tokens=None)
        save(path, record)
    if "job_id" not in record:
        idem = f"e1-{record['brief_id']}-{record['scenario_sha256'][:16]}"
        job = request(
            client,
            "POST",
            "ai/generate-project-from-brief",
            json={"brief_id": record["brief_id"]},
            headers={"Idempotency-Key": idem},
        )
        record.update(job_id=job["job_id"], status="PENDING")
        save(path, record)
    deadline = time.monotonic() + timeout
    while time.monotonic() < deadline:
        job = request(client, "GET", f"ai/jobs/{record['job_id']}")
        if job["status"] in ("COMPLETED", "FAILED"):
            record.update(
                status=job["status"],
                plan=job.get("result"),
                error=job.get("error"),
                project_id=job.get("project_id"),
                seconds=time.time() - record["started_at"],
            )
            save(path, record)
            return
        time.sleep(2)
    raise TimeoutError(f"{path.name}: resume with the same arguments to poll the existing job")


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    for option in ("api", "provider", "model", "prompt-commit", "parameters"):
        parser.add_argument("--" + option, required=True)
    parser.add_argument(
        "--manifest", type=Path, required=True, help="JSON scenario ID -> distinct ready brief IDs"
    )
    parser.add_argument("--scenarios", type=Path, required=True)
    parser.add_argument("--output", type=Path, required=True)
    parser.add_argument("--timeout", type=int, default=600)
    args = parser.parse_args()
    dest = urlsplit(args.api)
    if dest.scheme != "https" and not (
        dest.scheme == "http" and dest.hostname in ("localhost", "127.0.0.1", "::1")
    ):
        parser.error("use HTTPS or a local test API")
    manifest = json.loads(args.manifest.read_text(encoding="utf8"))
    cases = {p.stem: p for p in args.scenarios.glob("E1-*.json")}
    if not isinstance(manifest, dict) or not manifest or set(manifest) - cases.keys():
        parser.error("manifest must contain known scenario IDs")
    ids = [i for group in manifest.values() for i in group]
    if (
        any(type(i) is not int or i <= 0 for i in ids)
        or len(set(ids)) != len(ids)
        or any(not 1 <= len(group) <= 3 for group in manifest.values())
    ):
        parser.error("supply one to three unique positive brief IDs per scenario")
    args.output.mkdir(parents=True, exist_ok=True)
    with httpx.Client(
        base_url=args.api.rstrip("/") + "/",
        timeout=30,
        headers={"Authorization": "Bearer " + os.environ["E1_API_TOKEN"]},
    ) as client:
        for cid, group in manifest.items():
            data = cases[cid].read_bytes()
            case = json.loads(data)
            for repeat, brief_id in enumerate(group, 1):
                initial = dict(
                    scenario=cid,
                    repeat=repeat,
                    brief_id=brief_id,
                    api=args.api,
                    scenario_sha256=hashlib.sha256(data).hexdigest(),
                    provider=args.provider,
                    model=args.model,
                    prompt_commit=args.prompt_commit,
                    parameters=json.loads(args.parameters),
                )
                collect(client, case, args.output / f"{cid}-r{repeat}.json", initial, args.timeout)


if __name__ == "__main__":
    main()
