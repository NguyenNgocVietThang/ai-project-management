"""Lập kế hoạch khôi phục tất định, ở mức từng trường, từ một snapshot bất biến."""

from collections import defaultdict

FIELDS = {
    "tasks": ("start_date", "due_date", "estimated_hours"),
    "phases": ("start_date", "end_date"),
    "sprints": ("start_date", "end_date"),
    "milestones": ("due_date",),
}


def _reachable(edges, start, end):
    seen = set()
    pending = [start]
    while pending:
        node = pending.pop()
        if node == end:
            return True
        if node not in seen:
            seen.add(node)
            pending.extend(edges[node] - seen)
    return False


def restore_plan(snapshot, current):
    changes, skipped = [], []
    for entity, fields in FIELDS.items():
        target = {row["id"]: row for row in snapshot[entity]}
        live = current[entity]
        for key in sorted(target.keys() | live.keys()):
            reason = None
            if key not in live:
                reason = "task_deleted" if entity == "tasks" else "entity_deleted"
            elif key not in target:
                reason = "task_new" if entity == "tasks" else "entity_new"
            elif entity == "tasks":
                if live[key]["status"] == "DONE":
                    reason = "task_done"
                elif live[key]["actual_start"] is not None:
                    reason = "task_started"
            if reason:
                skipped.append(dict(entity=entity, id=key, reason=reason))
                continue
            for field in fields:
                if field in target[key] and live[key][field] != target[key][field]:
                    changes.append(
                        dict(
                            entity=entity,
                            id=key,
                            field=field,
                            current=live[key][field],
                            restored=target[key][field],
                        )
                    )

    # Task mới thêm giữ nguyên các cạnh nối với nó; các cạnh này vẫn tham gia kiểm tra chu trình.
    common = current["tasks"].keys() & {task["id"] for task in snapshot["tasks"]}
    desired = {(d["predecessor_id"], d["successor_id"]): d for d in snapshot["dependencies"]}
    live = {(d["predecessor_id"], d["successor_id"]): d for d in current["dependencies"].values()}
    edges = defaultdict(set)
    for start, end in live:
        edges[start].add(end)
    for start, end in sorted(live.keys() - desired.keys()):
        if start in common and end in common:
            edges[start].remove(end)
            d = live[start, end]
            changes.append(
                dict(
                    entity="dependencies",
                    id=[start, end],
                    field="edge",
                    current={k: d[k] for k in ("dependency_type", "lag_days")},
                    restored=None,
                )
            )
    for pair, d in sorted(desired.items()):
        start, end = pair
        change = dict(entity="dependencies", id=list(pair))
        if start not in common or end not in common:
            skipped.append(dict(**change, reason="task_deleted"))
        elif pair in live:
            if live[pair]["lag_days"] != d["lag_days"]:
                changes.append(
                    dict(
                        **change,
                        field="lag_days",
                        current=live[pair]["lag_days"],
                        restored=d["lag_days"],
                    )
                )
        elif _reachable(edges, end, start):
            skipped.append(dict(**change, reason="would_create_cycle"))
        else:
            edges[start].add(end)
            changes.append(
                dict(
                    **change,
                    field="edge",
                    current=None,
                    restored={k: d[k] for k in ("dependency_type", "lag_days")},
                )
            )
    return changes, skipped
