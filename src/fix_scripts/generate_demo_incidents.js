/**
 * Background Script: generate ~6 months of realistic demo incidents on a PDI
 * so Performance Analytics has history to collect.
 *
 * - 25–45 incidents per weekday, 5–12 per weekend day
 * - resolve time depends on priority, with some long-tail outliers
 * - ~65% resolved by Service Desk without reassignment (FCR)
 * - ~3% reopened
 *
 * Creates 60 days per run to stay under the PDI transaction time limit.
 * Run 3 times with START_OFFSET = 0, 60, 120.
 *
 * setWorkflow(false) skips SLA attachment. Afterwards, run SLA Repair on these
 * incidents (Service Level Management ▸ Repair SLAs) so task_sla history exists.
 */
(function () {
    var DAYS_BACK = 180;
    var START_OFFSET = 0;   // run again with 60 and then 120 if the script times out

    var groups = names('sys_user_group', 'name', 'Service Desk,Network,Database,Hardware,Software');
    var categories = ['inquiry', 'software', 'hardware', 'network', 'database'];
    var catGroup = { inquiry: 'Service Desk', software: 'Software', hardware: 'Hardware', network: 'Network', database: 'Database' };
    // hours to resolve: [min, max] by priority
    var resolveHours = { 1: [1, 6], 2: [2, 12], 3: [4, 40], 4: [8, 96] };

    var created = 0;
    for (var d = START_OFFSET; d < Math.min(START_OFFSET + 60, DAYS_BACK); d++) {
        var day = new GlideDateTime();
        day.addDaysUTC(-d);
        var dow = day.getDayOfWeekUTC(); // 1 = Monday … 7 = Sunday
        var count = (dow >= 6) ? rand(5, 12) : rand(25, 45);

        for (var i = 0; i < count; i++) {
            var priority = pick([1, 2, 2, 3, 3, 3, 3, 4, 4, 4]);
            var category = pick(categories);
            var fcr = Math.random() < 0.65;

            var opened = new GlideDateTime(day);
            opened.addSeconds(-rand(0, 86399));

            var inc = new GlideRecord('incident');
            inc.initialize();
            inc.setWorkflow(false);   // no notifications, SLAs or routing for demo history
            inc.short_description = 'Demo ' + category + ' issue #' + (created + 1);
            inc.category = category;
            inc.impact = priority <= 2 ? priority : 3;
            inc.urgency = priority <= 2 ? priority : (priority == 3 ? 2 : 3);
            inc.priority = priority;
            inc.caller_id = gs.getUserID();
            inc.opened_at = opened;
            inc.assignment_group = fcr ? groups['Service Desk'] : groups[catGroup[category]];
            inc.reassignment_count = fcr ? 0 : rand(1, 3);

            // Older incidents are resolved; the last few days stay open (backlog).
            var hrs = rand(resolveHours[priority][0], resolveHours[priority][1]);
            if (Math.random() < 0.05) hrs *= 3; // long-tail outliers
            var resolved = new GlideDateTime(opened);
            resolved.addSeconds(hrs * 3600);

            if (resolved.compareTo(new GlideDateTime()) < 0 && Math.random() > 0.04) {
                inc.state = 6; // Resolved
                inc.resolved_at = resolved;
                inc.calendar_stc = hrs * 3600;
                inc.close_code = 'Solved (Permanently)';
                inc.close_notes = 'Demo data';
                inc.reopen_count = Math.random() < 0.03 ? 1 : 0;
            } else {
                inc.state = pick([1, 2, 2, 3]);
            }
            inc.insert();
            created++;
        }
    }
    gs.info('Generated ' + created + ' demo incidents (days ' + START_OFFSET + '–' + (START_OFFSET + 59) + ').');

    function rand(a, b) { return a + Math.floor(Math.random() * (b - a + 1)); }
    function pick(arr) { return arr[Math.floor(Math.random() * arr.length)]; }
    function names(table, field, list) {
        var map = {};
        var g = new GlideRecord(table);
        g.addQuery(field, 'IN', list);
        g.query();
        while (g.next()) map[g.getValue(field)] = g.getUniqueValue();
        return map;
    }
})();
