# ITSM KPI Dashboard (Performance Analytics)

![ServiceNow](https://img.shields.io/badge/ServiceNow-Performance_Analytics-62d84e?style=flat-square)
![KPIs](https://img.shields.io/badge/KPIs-MTTR_%7C_SLA_%7C_FCR_%7C_Backlog-1f6feb?style=flat-square)
![License](https://img.shields.io/badge/license-MIT-lightgrey?style=flat-square)

A Performance Analytics solution for service desk and IT operations leaders. It tracks **MTTR, SLA breach %, backlog trend, first-call resolution and reopen rate**, broken down by **assignment group, priority and category**, with **targets and thresholds** and daily data collection.

> Built on a ServiceNow Personal Developer Instance (PDI) with generated demo incident data (6 months). It contains no client code or data.

---

## 🎯 Business problem

Static reports show today's numbers. Leaders need **trends**: is MTTR improving, which group's backlog keeps growing, did the new routing rules lower reassignments? This dashboard:

- keeps a **daily snapshot** of every KPI, so trends survive later data changes
- uses **formula indicators** for rates, so percentages are always correct at every breakdown level
- turns red or amber when a **threshold** is crossed, so leaders don't have to read every chart

## 📐 Indicator design

| KPI | Type | Indicator source / formula | Aggregate | Direction | Target |
|---|---|---|---|---|---|
| Number of new incidents | Automated | Incidents opened on the day | Count | — | — |
| Number of resolved incidents | Automated | Incidents resolved on the day | Count | Up | — |
| **MTTR (hours)** | Automated | Incidents resolved on the day | Average of `calendar_stc` ÷ 3600 | Down | ≤ 8 h |
| Number of open incidents (backlog) | Automated | Open incidents (daily snapshot) | Count | Down | ≤ 150 |
| Number of breached SLAs | Automated | `task_sla` completed on the day, `has_breached = true`, task = incident | Count | Down | — |
| Number of completed SLAs | Automated | `task_sla` completed on the day, task = incident | Count | — | — |
| **SLA breach %** | Formula | `[[Number of breached SLAs]] / [[Number of completed SLAs]] * 100` | — | Down | ≤ 5% |
| Resolved first call | Automated | Resolved on the day, `reassignment_count = 0`, group = Service Desk | Count | Up | — |
| **First-call resolution %** | Formula | `[[Resolved first call]] / [[Number of resolved incidents]] * 100` | — | Up | ≥ 70% |
| Reopened incidents | Automated | Resolved on the day, `reopen_count > 0` | Count | Down | — |
| **Reopen rate %** | Formula | `[[Reopened incidents]] / [[Number of resolved incidents]] * 100` | — | Down | ≤ 3% |

Full definitions with conditions are in [config/indicators.md](config/indicators.md).

## 🧭 Breakdowns

| Breakdown | Source | Applied to |
|---|---|---|
| Assignment group | `sys_user_group` (type = itil) | All indicators |
| Priority | Choice: incident.priority | All indicators |
| Category | Choice: incident.category | All except SLA indicators |

## 🏗️ Data flow

```mermaid
flowchart LR
    INC[(incident)] --> IS1[Indicator sources<br/>opened / resolved / open]
    SLA[(task_sla)] --> IS2[Indicator source<br/>completed SLAs]
    IS1 & IS2 --> JOB[Daily data collector<br/>01:00]
    JOB --> SCORE[(pa_scores<br/>daily snapshots)]
    SCORE --> F[Formula indicators<br/>SLA breach %, FCR %, reopen %]
    SCORE & F --> DASH[Dashboard<br/>ITSM Service Health]
    TGT[Targets & thresholds] --> DASH
```

## 📊 Dashboard layout

| Tab | Widgets |
|---|---|
| **Overview** | Single-score tiles for MTTR, SLA breach %, FCR %, backlog and reopen %, each with a sparkline and target · Trend: new vs resolved (90 days) |
| **Teams** | Breakdown list: MTTR and backlog per assignment group · Heatmap: SLA breach % by group × priority |
| **Quality** | FCR % trend with target line · Reopen % by category · Top 10 categories by volume |

Full widget specs are in [config/dashboard.md](config/dashboard.md).

## 🚀 Setup on a PDI

1. Make sure Performance Analytics is available on your PDI (it's usually active for incident).
2. Generate 6 months of demo incidents with [`src/fix_scripts/generate_demo_incidents.js`](src/fix_scripts/generate_demo_incidents.js), then run **Repair SLAs** on them so the SLA indicators have history.
3. Create the indicator sources, indicators, breakdowns and formulas from [config/indicators.md](config/indicators.md).
4. Create the data collector job, then run a **historic collection** for the last 180 days.
5. Build the dashboard from [config/dashboard.md](config/dashboard.md).

## ✅ Validation

See [tests/validation-plan.md](tests/validation-plan.md). Each KPI is checked against a list report on the same day, so the PA numbers can be trusted.

## 📸 Screenshots

Screenshots of the PDI build are in [docs/screenshots](docs/screenshots).

## 🛠️ Skills shown

Performance Analytics · Indicator Sources · Automated & Formula Indicators · Breakdowns · Targets & Thresholds · Data Collector Jobs · Historic Collection · Dashboards

---
**Author:** [Suresh Kumar](https://github.com/sureshksva) · Lead ServiceNow Architect
