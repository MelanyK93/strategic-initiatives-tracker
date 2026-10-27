import { createClientFromRequest } from 'npm:@base44/sdk@0.8.54';

const ACTIVE_STATUSES = ['not_started', 'in_progress', 'at_risk', 'blocked'];
const NOT_A_PERSON = /team|manager|^gt$/i;

const esc = (value) =>
    String(value ?? '')
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;');

const headNames = (responsible) => {
    if (!responsible) return ['Unassigned'];
    const names = String(responsible)
        .split(/[\/,]/)
        .map((name) => name.trim())
        .filter((name) => name && !NOT_A_PERSON.test(name));
    return names.length > 0 ? [...new Set(names)] : ['Unassigned'];
};

export default async function (req) {
    try {
        const base44 = createClientFromRequest(req);

        const user = await base44.auth.me().catch((e) => (e.status === 401 ? null : Promise.reject(e)));
        if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });
        if (user.role !== 'admin') return Response.json({ error: 'Forbidden' }, { status: 403 });

        const body = await req.json().catch(() => ({}));
        const dryRun = body?.dry_run === true;

        const initiatives = await base44.asServiceRole.entities.Initiative.list('-created_date', 2000);

        const active = initiatives.filter((i) => ACTIVE_STATUSES.includes(i.status || 'not_started'));
        const completed = initiatives.filter((i) => i.status === 'completed').length;
        const inProgress = active.filter((i) => i.status === 'in_progress').length;
        const notStarted = active.filter((i) => (i.status || 'not_started') === 'not_started').length;
        const risky = active.filter((i) => i.status === 'at_risk' || i.status === 'blocked');

        const avgProgress = active.length > 0
            ? Math.round(active.reduce((sum, i) => sum + (Number(i.progress) || 0), 0) / active.length)
            : 0;

        // Active workload per person
        const byHead = {};
        active.forEach((i) => {
            headNames(i.responsible).forEach((name) => {
                if (!byHead[name]) byHead[name] = { active: 0, inProgress: 0, atRisk: 0, notStarted: 0 };
                byHead[name].active++;
                if (i.status === 'in_progress') byHead[name].inProgress++;
                if (i.status === 'at_risk' || i.status === 'blocked') byHead[name].atRisk++;
                if ((i.status || 'not_started') === 'not_started') byHead[name].notStarted++;
            });
        });

        const allHeads = Object.entries(byHead)
            .sort((a, b) => b[1].active - a[1].active || a[0].localeCompare(b[0]));

        const headLines = allHeads
            .slice(0, 16)
            .map(([name, s]) => {
                const parts = [`${s.active} active`, `${s.inProgress} in progress`];
                if (s.atRisk > 0) parts.push(`${s.atRisk} at risk`);
                if (s.notStarted === s.active) parts.push('not started yet');
                return `<strong>${esc(name)}</strong> · ${parts.join(' · ')}`;
            })
            .concat(allHeads.length > 16 ? [`and ${allHeads.length - 16} more owners in the tracker`] : [])
            .join('<br />');

        const riskLines = risky.length > 0
            ? risky
                .slice(0, 12)
                .map((i) => `<strong>${esc(i.title)}</strong> · ${esc(i.area || 'No area')} · ${esc(i.responsible || 'Unassigned')}`)
                .join('<br />')
            : 'Nothing flagged at risk or blocked this week.';

        const date = new Date().toLocaleDateString('en-US', {
            weekday: 'long', month: 'long', day: 'numeric', year: 'numeric',
            timeZone: 'America/Mexico_City',
        });

        const variables = {
            date,
            total_active: String(active.length),
            in_progress: String(inProgress),
            not_started: String(notStarted),
            at_risk: String(risky.length),
            completed: String(completed),
            avg_progress: String(avgProgress),
            head_lines: headLines,
            risk_lines: riskLines,
        };

        if (dryRun) {
            return Response.json({ dry_run: true, variables, head_count: Object.keys(byHead).length });
        }

        const users = await base44.asServiceRole.entities.User.list();
        const recipients = [...new Set((users || []).map((u) => u.email).filter(Boolean))];

        if (recipients.length === 0) {
            return Response.json({ message: 'No recipients found', sent: 0 });
        }

        const results = await Promise.allSettled(
            recipients.map((email) =>
                base44.asServiceRole.integrations.Core.SendEmail({
                    to: email,
                    from_name: 'Strategic Initiatives Tracker',
                    template_name: 'WeeklyStatusSummary',
                    category: 'transactional',
                    variables,
                })
            )
        );

        const sent = results.filter((r) => r.status === 'fulfilled').length;
        const failed = results
            .map((r, idx) => (r.status === 'rejected' ? { email: recipients[idx], reason: r.reason?.message } : null))
            .filter(Boolean);

        return Response.json({ message: 'Weekly digest processed', sent, failed, recipients, total_active: active.length });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
}