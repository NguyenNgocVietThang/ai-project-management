import hashlib
import json
import subprocess
import sys
from copy import deepcopy
from pathlib import Path

import httpx
import pytest

from scripts.eval.plan_metrics import measure, structure, summarize
from scripts.eval.run_plan_eval import collect

FIXTURES = Path(__file__).parent / "fixtures/eval/scenarios"
CASE = json.loads((FIXTURES / "E1-01.json").read_text(encoding="utf8"))
TASKS = [
    {"name": "Giỏ hàng", "estimated_hours": 2, "dependencies": []},
    {"name": "Xác nhận đơn", "estimated_hours": 45, "dependencies": ["Giỏ hàng"]},
    {"name": "Giao hàng liên tỉnh", "estimated_hours": 0.5, "dependencies": ["Giỏ hàng"]},
]
PLAN = {
    "name": "Shop",
    "description": "Order cakes",
    "methodology": "agile",
    "phases": [{"name": "Xây dựng", "tasks": TASKS}],
}


def observation(n):
    return dict(scenario=CASE["id"], repeat=n, status="COMPLETED", plan=PLAN, seconds=n)


def test_fixture_matrix_and_references():
    cases = [json.loads(p.read_text(encoding="utf8")) for p in FIXTURES.glob("*.json")]
    assert len(cases) == len({c["id"] for c in cases}) == 20
    assert len({(c["category"], c["months"]) for c in cases}) == 20
    assert {c["months"] for c in cases} == {1, 3, 6, 12}
    manual = [c for c in cases if c["manual_reference"]]
    assert len(manual) == 6 and len({c["category"] for c in manual}) == 5
    for case in cases:
        assert (
            set(case["answers"])
            == set(case["brief"])
            == {
                "goals",
                "stakeholders",
                "in_scope",
                "out_of_scope",
                "key_features",
                "constraints",
                "success_criteria",
            }
        )
        assert all(case["labels"][field] for field in ("key_features", "in_scope", "out_of_scope"))


@pytest.mark.parametrize(
    "mutation",
    [
        {"estimated_hours": -1},
        {"estimated_hours": True},
        {"estimated_hours": float("nan")},
        {"dependencies": ["missing"]},
        {"dependencies": ["Xác nhận đơn"]},
        {"name": "Xác nhận đơn"},
    ],
)
def test_invalid_plan(mutation):
    plan = deepcopy(PLAN)
    plan["phases"][0]["tasks"][0].update(mutation)
    assert measure(dict(observation(1), plan=plan), CASE)[0]["M1_valid"] == 0


def test_all_metrics():
    assert structure(PLAN)[2] == 47
    runs = [observation(i) for i in (1, 2, 3)]
    rows, stability, summary = summarize(
        runs, {CASE["id"]: CASE}, {CASE["id"]: {"hours": 50, "critical_path_hours": 50}}
    )
    assert rows[0]["M2_candidate_pct"] == pytest.approx(200 / 3)
    assert rows[0]["M3_candidate_tasks"] == 1
    assert rows[0]["M7_over40_pct"] == rows[0]["M7_under1_pct"] == pytest.approx(100 / 3)
    assert rows[0]["M7_depth"] == 2 and rows[0]["M7_tasks"] == 3
    assert (
        summary[0]["M4_hours_mape_pct"] == 5 and summary[0]["M4_critical_path_hours_mape_pct"] == 6
    )
    assert stability[0]["M5_task_jaccard"] == stability[0]["M5_phase_jaccard"] == 1
    assert stability[0]["M5_hours_cv_pct"] == 0
    assert summary[0]["M6_p95_seconds"] == pytest.approx(2.9)
    assert summary[0]["M6_p50_seconds"] == 2


def test_failed_and_unobserved_jobs():
    runs = [
        observation(1),
        dict(observation(2), status="FAILED"),
        dict(observation(3), status="PENDING"),
    ]
    _, stability, (summary,) = summarize(runs, {CASE["id"]: CASE}, {})
    assert summary["M6_failed_pct"] == summary["M1_valid_pct"] == pytest.approx(100 / 3)
    assert summary["unobserved_terminal"] == 1
    assert "M5_phase_jaccard" not in stability[0]


def test_collection_and_resume(tmp_path):
    calls = []

    def serve(req):
        calls.append(req.url.path)
        if req.url.path.endswith("/7"):
            data = dict(
                status="ready",
                idea=CASE["idea"],
                items={k: dict(status="clear", value=v) for k, v in CASE["brief"].items()},
            )
        elif req.method == "POST":
            assert req.headers["Idempotency-Key"] and json.loads(req.content) == {"brief_id": 7}
            data = {"job_id": "8"}
        else:
            data = dict(status="COMPLETED", result=PLAN, project_id=22)
        return httpx.Response(200, json=data)

    initial = dict(brief_id=7, scenario_sha256="abc")
    with httpx.Client(
        base_url="https://eval.test/api/v1/", transport=httpx.MockTransport(serve)
    ) as client:
        output = tmp_path / "result.json"
        collect(client, CASE, output, initial, 1)
        collect(client, CASE, output, initial, 1)
        assert len(calls) == 3 and json.loads(output.read_text(encoding="utf8"))["plan"] == PLAN


def test_report_cli_checks_frozen_inputs(tmp_path):
    raw = tmp_path / "raw"
    raw.mkdir()
    fixture = FIXTURES / "E1-01.json"
    record = dict(
        observation(1),
        scenario_sha256=hashlib.sha256(fixture.read_bytes()).hexdigest(),
        api="local",
        provider="mock",
        model="test",
        parameters={},
        prompt_commit="demo",
    )
    output = tmp_path / "results"
    path = raw / "E1-01-r1.json"
    path.write_text(json.dumps(record), encoding="utf8")
    script = Path(__file__).parents[1] / "scripts/eval/plan_metrics.py"
    command = [sys.executable, str(script), str(raw), str(FIXTURES), str(output)]
    subprocess.run(command, check=True)
    assert {item.stem for item in output.iterdir()} == {"E1-runs", "E1-stability", "E1-summary"}
    record["scenario_sha256"] = "changed"
    path.write_text(json.dumps(record), encoding="utf8")
    retry = subprocess.run(command, capture_output=True, text=True)
    assert retry.returncode != 0 and "fixture changed" in retry.stderr
