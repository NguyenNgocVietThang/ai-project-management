"""Tổng hợp quan sát thô của E1 thành các chỉ số M1–M7. Chỉ dùng thư viện chuẩn Python."""

import argparse
import csv
import hashlib
import json
import math
import re
import statistics
import unicodedata
from collections import defaultdict
from graphlib import CycleError, TopologicalSorter
from itertools import combinations
from pathlib import Path


def normalized(value):
    plain = unicodedata.normalize("NFD", value.casefold().replace("đ", "d"))
    return " ".join(re.findall(r"\w+", "".join(c for c in plain if not unicodedata.combining(c))))


def nonempty(value):
    return isinstance(value, str) and bool(value.strip())


def structure(plan):
    if not isinstance(plan, dict) or not all(
        nonempty(plan.get(k)) for k in ("name", "description")
    ):
        raise ValueError("missing project name or description")
    if plan.get("methodology") not in ("agile", "waterfall", "hybrid"):
        raise ValueError("invalid methodology")
    phases = plan.get("phases")
    if not isinstance(phases, list) or not phases:
        raise ValueError("empty phases")
    durations, graph, names = {}, {}, set()
    for phase in phases:
        if not isinstance(phase, dict) or not nonempty(phase.get("name")):
            raise ValueError("invalid phase name")
        names.add(normalized(phase["name"]))
        tasks = phase.get("tasks")
        if not isinstance(tasks, list) or not tasks:
            raise ValueError("empty tasks")
        for task in tasks:
            if not isinstance(task, dict) or not nonempty(task.get("name")):
                raise ValueError("invalid task name")
            name, hours, deps = task["name"], task.get("estimated_hours"), task.get("dependencies")
            if (
                name in graph
                or type(hours) not in (int, float)
                or not math.isfinite(hours)
                or hours <= 0
            ):
                raise ValueError("duplicate name or invalid hours")
            if not isinstance(deps, list) or not all(nonempty(d) for d in deps):
                raise ValueError("invalid dependency list")
            graph[name], durations[name] = deps, hours
    if any(d not in graph for deps in graph.values() for d in deps):
        raise ValueError("unknown predecessor")
    finish = {}
    for name in TopologicalSorter(graph).static_order():
        finish[name] = durations[name] + max((finish[d] for d in graph[name]), default=0)
    return names, durations, max(finish.values())


def measure(run, scenario, reference=None):
    row = {
        k: run.get(k)
        for k in (
            "scenario",
            "repeat",
            "status",
            "seconds",
            "tokens",
            "provider",
            "model",
            "prompt_commit",
            "scenario_sha256",
            "job_id",
        )
    }
    row["M1_valid"] = 0
    if run["status"] != "COMPLETED":
        return row, None
    try:
        phases, durations, critical = structure(run.get("plan"))
    except (ValueError, CycleError) as error:
        row["validation_error"] = str(error)
        return row, None
    labels = scenario["labels"]
    required = labels["key_features"] + labels["in_scope"]
    forbidden = labels["out_of_scope"] + labels["skipped"]

    def evidence(terms):
        return {
            term: [n for n in durations if f" {normalized(term)} " in f" {normalized(n)} "]
            for term in terms
        }

    matches, violations = evidence(required), evidence(forbidden)
    hours, count = sum(durations.values()), len(durations)
    row.update(
        M1_valid=1,
        M2_candidate_pct=100 * sum(map(bool, matches.values())) / len(required),
        M3_candidate_tasks=len({n for hits in violations.values() for n in hits}),
        requirement_evidence=json.dumps(matches, ensure_ascii=False),
        exclusion_evidence=json.dumps(violations, ensure_ascii=False),
        hours=hours,
        critical_path_hours=critical,
        M7_tasks=count,
        M7_depth=2,
        M7_over40_pct=100 * sum(v > 40 for v in durations.values()) / count,
        M7_under1_pct=100 * sum(v < 1 for v in durations.values()) / count,
    )
    if reference:
        for field in ("hours", "critical_path_hours"):
            base = reference[field]
            if not math.isfinite(base) or base <= 0:
                raise ValueError(f"invalid reference {field}")
            row[f"M4_{field}_ape_pct"] = 100 * abs(row[field] - base) / base
    return row, (phases, {normalized(name) for name in durations}, hours)


def stability(samples):
    if len(samples) != 3:
        return {}

    def mean_jaccard(index):
        return statistics.mean(
            len(a[index] & b[index]) / len(a[index] | b[index]) for a, b in combinations(samples, 2)
        )

    hours = [s[2] for s in samples]
    return dict(
        M5_phase_jaccard=mean_jaccard(0),
        M5_task_jaccard=mean_jaccard(1),
        M5_hours_cv_pct=100 * statistics.stdev(hours) / statistics.mean(hours),
    )


def percentile(values, p):
    ordered = sorted(values)
    position = (len(values) - 1) * p
    lo, hi = math.floor(position), math.ceil(position)
    return ordered[lo] + (ordered[hi] - ordered[lo]) * (position - lo)


def write_table(path, rows):
    with path.open("w", encoding="utf-8-sig", newline="") as stream:
        writer = csv.DictWriter(
            stream, fieldnames=list(dict.fromkeys(k for row in rows for k in row))
        )
        writer.writeheader()
        writer.writerows(rows)


def summarize(records, scenarios, references):
    rows, groups, seen = [], defaultdict(list), set()
    for run in records:
        key = (run["scenario"], run["repeat"])
        if key in seen:
            raise ValueError(f"duplicate observation {key}")
        seen.add(key)
        row, sample = measure(run, scenarios[key[0]], references.get(key[0]))
        rows.append(row)
        group = groups[key[0]]
        if sample:
            group.append(sample)
    stable = [dict(scenario=k, valid_runs=len(v), **stability(v)) for k, v in groups.items()]
    summary = dict(
        attempts=len(rows),
        M1_valid_pct=100 * statistics.mean(r["M1_valid"] for r in rows),
        M6_failed_pct=100 * statistics.mean(r["status"] == "FAILED" for r in rows),
        unobserved_terminal=sum(r["status"] not in ("FAILED", "COMPLETED") for r in rows),
    )
    times = [
        r["seconds"]
        for r in rows
        if r["seconds"] is not None and r["status"] in ("FAILED", "COMPLETED")
    ]
    if times:
        summary.update(
            M6_p50_seconds=percentile(times, 0.5), M6_p95_seconds=percentile(times, 0.95)
        )
    for field in ("hours", "critical_path_hours"):
        values = [r[f"M4_{field}_ape_pct"] for r in rows if f"M4_{field}_ape_pct" in r]
        if values:
            summary[f"M4_{field}_mape_pct"] = statistics.mean(values)
    return rows, stable, [summary]


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("raw", type=Path)
    parser.add_argument("scenarios", type=Path)
    parser.add_argument("output", type=Path)
    parser.add_argument(
        "--references", type=Path, help="JSON keyed by scenario: hours, critical_path_hours"
    )
    args = parser.parse_args()
    observations = [
        json.loads(p.read_text(encoding="utf8")) for p in sorted(args.raw.glob("E1-*-r*.json"))
    ]
    if not observations:
        parser.error("no raw observations")
    cases, hashes = {}, {}
    for path in args.scenarios.glob("*.json"):
        contents = path.read_bytes()
        case = json.loads(contents)
        cases[case["id"]] = case
        hashes[case["id"]] = hashlib.sha256(contents).hexdigest()
    for observation in observations:
        if observation["scenario_sha256"] != hashes.get(observation["scenario"]):
            parser.error(f"fixture changed since collection: {observation['scenario']}")
    config_fields = ("api", "provider", "model", "parameters", "prompt_commit")
    configs = {json.dumps([r[k] for k in config_fields], sort_keys=True) for r in observations}
    if len(configs) != 1:
        parser.error("analyze each provider/model/prompt configuration separately")
    tables = summarize(
        observations,
        cases,
        json.loads(args.references.read_text(encoding="utf8")) if args.references else {},
    )
    args.output.mkdir(parents=True, exist_ok=True)
    for suffix, table in zip(("runs", "stability", "summary"), tables):
        write_table(args.output / f"E1-{suffix}.csv", table)
