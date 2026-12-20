# Dashboard: ITSM Service Health

Owner role: `pa_viewer` for leaders, `pa_power_user` for analysts.

## Tab 1 – Overview

| # | Widget | Type | Indicator | Breakdown | Options |
|---|---|---|---|---|---|
| 1 | MTTR | Single score | MTTR (hours) | — | Show target, sparkline 30 days, compare with last month |
| 2 | SLA breach % | Single score | SLA breach % | — | Show threshold colour |
| 3 | First-call resolution | Single score | First-call resolution % | — | Show target |
| 4 | Backlog | Single score | Number of open incidents | — | Sparkline 90 days |
| 5 | Reopen rate | Single score | Reopen rate % | — | Show threshold colour |
| 6 | Demand vs capacity | Time series (column + line) | New vs Resolved | — | 90 days, weekly aggregation |

## Tab 2 – Teams

| # | Widget | Type | Indicator | Breakdown |
|---|---|---|---|---|
| 7 | MTTR by group | Breakdown list | MTTR (hours) | Assignment group, sorted descending |
| 8 | Backlog by group | Breakdown column | Number of open incidents | Assignment group |
| 9 | SLA breach heatmap | Heatmap | SLA breach % | Assignment group × Priority |

## Tab 3 – Quality

| # | Widget | Type | Indicator | Breakdown |
|---|---|---|---|---|
| 10 | FCR trend | Time series | First-call resolution % | — (target line on) |
| 11 | Reopens by category | Breakdown bar | Reopen rate % | Category |
| 12 | Top categories | Breakdown list | Number of new incidents | Category, top 10 |

## Interactive filters

Priority and assignment group apply to every widget on the tab.

## Design choices

- **Tiles first, detail after:** leaders read the first row and only scroll down when a tile turns red.
- **Weekly aggregation on trend charts:** daily data swings too much, and weekly trends are easier to talk about in a review.
- **One unit per widget:** % and hours are never shown on the same axis.
