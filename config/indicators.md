# Indicator sources and indicators

## Indicator sources

| Name | Facts table | Frequency | Conditions |
|---|---|---|---|
| Incidents.Opened.Daily | `incident` | Daily | `opened_at` ON Today |
| Incidents.Resolved.Daily | `incident` | Daily | `resolved_at` ON Today |
| Incidents.Open.Daily | `incident` | Daily | `active = true` AND `state NOT IN 6,7,8` (snapshot) |
| IncidentSLA.Completed.Daily | `task_sla` | Daily | `end_time` ON Today AND `task.sys_class_name = incident` AND `stage IN completed,breached` |

> **Historic collection:** "ON Today" is evaluated relative to each collection date, so one source serves both the daily job and the back-fill.

## Automated indicators

| Indicator | Source | Aggregate | Additional condition | Unit | Precision |
|---|---|---|---|---|---|
| Number of new incidents | Incidents.Opened.Daily | Count | — | # | 0 |
| Number of resolved incidents | Incidents.Resolved.Daily | Count | — | # | 0 |
| Mean time to resolve (seconds) | Incidents.Resolved.Daily | Average of `calendar_stc` | — | seconds | 0 |
| Number of open incidents | Incidents.Open.Daily | Count | — | # | 0 |
| Number of completed SLAs | IncidentSLA.Completed.Daily | Count | — | # | 0 |
| Number of breached SLAs | IncidentSLA.Completed.Daily | Count | `has_breached = true` | # | 0 |
| Resolved first call | Incidents.Resolved.Daily | Count | `reassignment_count = 0` AND `assignment_group.name = Service Desk` | # | 0 |
| Reopened incidents | Incidents.Resolved.Daily | Count | `reopen_count > 0` | # | 0 |

## Formula indicators

| Indicator | Formula | Unit | Precision |
|---|---|---|---|
| **MTTR (hours)** | `[[Mean time to resolve (seconds)]] / 3600` | h | 1 |
| **SLA breach %** | `[[Number of breached SLAs]] / [[Number of completed SLAs]] * 100` | % | 1 |
| **First-call resolution %** | `[[Resolved first call]] / [[Number of resolved incidents]] * 100` | % | 1 |
| **Reopen rate %** | `[[Reopened incidents]] / [[Number of resolved incidents]] * 100` | % | 1 |
| Net backlog change | `[[Number of new incidents]] - [[Number of resolved incidents]]` | # | 0 |

**Why formulas for rates:** a stored percentage cannot be averaged across groups. Because the formula divides the underlying counts at every breakdown level, "SLA breach % for the Network group" is always correct.

## Targets and thresholds

| Indicator | Target | Amber threshold | Red threshold |
|---|---|---|---|
| MTTR (hours) | 8 | > 8 | > 12 |
| SLA breach % | 5 | > 5 | > 10 |
| First-call resolution % | 70 | < 70 | < 60 |
| Reopen rate % | 3 | > 3 | > 6 |
| Number of open incidents | 150 | > 150 | > 200, or up 3 days in a row |

## Breakdown sources

| Breakdown | Source table | Conditions | Mapped on |
|---|---|---|---|
| Assignment group | `sys_user_group` | `type CONTAINS itil` AND `active = true` | incident.assignment_group; task_sla.task.assignment_group |
| Priority | Bucket group / choice list | incident.priority | incident.priority; task_sla.task.priority |
| Category | Choice list | incident.category | incident.category |

## Data collector job

| Setting | Value |
|---|---|
| Name | [PA ITSM] Daily Data Collection |
| Run | Daily 01:00 |
| Indicators | All indicators above |
| Historic run | Relative start −180 days, end −1 day; Operator = collect for each day |
