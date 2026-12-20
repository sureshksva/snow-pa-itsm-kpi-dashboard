# Validation plan

Every KPI is checked against a plain list or report for the same day, because a PA number nobody can verify won't be trusted.

| # | KPI | Check | Pass when |
|---|---|---|---|
| 1 | Number of new incidents | List: incident, `opened_at` on 2026-11-15 | Count equals the PA score for 2026-11-15 |
| 2 | Number of resolved incidents | List: `resolved_at` on that date | Equal |
| 3 | MTTR (hours) | Report: average of Resolve time for incidents resolved that day | Equal ÷ 3600, to 1 decimal |
| 4 | Backlog | PA snapshot vs list of active incidents at collection time | Equal for yesterday's score (snapshot logic) |
| 5 | SLA breach % | Two `task_sla` lists (breached vs all completed) | Formula result matches manual division |
| 6 | FCR % by group | Breakdown "Service Desk" vs manual count | Equal |
| 7 | Breakdown totals | Sum of the group breakdown vs the total | Equal, or differs only by "Empty" |
| 8 | Historic vs daily | Re-collect one day historically | Same score as the daily run |
| 9 | Threshold colour | Set the target below today's score | Tile turns red |
| 10 | Role access | Log in as a user with only `pa_viewer` | Can view, cannot edit indicators |
