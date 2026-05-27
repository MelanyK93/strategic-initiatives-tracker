import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

const STATUS_LABELS = {
    not_started: 'Not Started',
    in_progress: 'In Progress',
    completed: 'Completed',
    at_risk: 'At Risk',
    blocked: 'Blocked'
};

const PRIORITY_LABELS = {
    high: 'High',
    medium: 'Medium',
    low: 'Low'
};

const STATUS_EMOJI = {
    not_started: '⚪',
    in_progress: '🔵',
    completed: '✅',
    at_risk: '🟠',
    blocked: '🔴'
};

Deno.serve(async (req) => {
    try {
        const base44 = createClientFromRequest(req);

        // Fetch all initiatives
        const initiatives = await base44.asServiceRole.entities.Initiative.list("-created_date", 500);

        // Compute stats
        const total = initiatives.length;
        const completed = initiatives.filter(i => i.status === 'completed').length;
        const inProgress = initiatives.filter(i => i.status === 'in_progress').length;
        const atRisk = initiatives.filter(i => i.status === 'at_risk' || i.status === 'blocked').length;
        const notStarted = initiatives.filter(i => i.status === 'not_started').length;
        const avgProgress = total > 0
            ? Math.round(initiatives.reduce((sum, i) => sum + (i.progress || 0), 0) / total)
            : 0;

        // Group by area
        const byArea = {};
        initiatives.forEach(i => {
            const area = i.area || 'Other';
            if (!byArea[area]) byArea[area] = { total: 0, completed: 0, inProgress: 0, atRisk: 0 };
            byArea[area].total++;
            if (i.status === 'completed') byArea[area].completed++;
            if (i.status === 'in_progress') byArea[area].inProgress++;
            if (i.status === 'at_risk' || i.status === 'blocked') byArea[area].atRisk++;
        });

        // At-risk and blocked items
        const riskyItems = initiatives.filter(i => i.status === 'at_risk' || i.status === 'blocked');

        // In-progress with 0% progress (stalled)
        const stalled = initiatives.filter(i => i.status === 'in_progress' && (i.progress || 0) === 0);

        const date = new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' });

        // Build HTML email body
        const areaRows = Object.entries(byArea)
            .sort((a, b) => b[1].total - a[1].total)
            .map(([area, s]) =>
                `<tr>
                    <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;">${area}</td>
                    <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;text-align:center;">${s.total}</td>
                    <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#3b82f6;">${s.inProgress}</td>
                    <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#10b981;">${s.completed}</td>
                    <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;text-align:center;color:#f59e0b;">${s.atRisk}</td>
                </tr>`
            ).join('');

        const riskyRows = riskyItems.map(i =>
            `<tr>
                <td style="padding:6px 12px;border-bottom:1px solid #fde68a;">${i.title || '—'}</td>
                <td style="padding:6px 12px;border-bottom:1px solid #fde68a;">${i.area || '—'}</td>
                <td style="padding:6px 12px;border-bottom:1px solid #fde68a;">${i.responsible || '—'}</td>
                <td style="padding:6px 12px;border-bottom:1px solid #fde68a;">${STATUS_EMOJI[i.status]} ${STATUS_LABELS[i.status] || i.status}</td>
            </tr>`
        ).join('') || `<tr><td colspan="4" style="padding:10px;color:#64748b;text-align:center;">No items at risk 🎉</td></tr>`;

        const stalledRows = stalled.map(i =>
            `<tr>
                <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;">${i.title || '—'}</td>
                <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;">${i.area || '—'}</td>
                <td style="padding:6px 12px;border-bottom:1px solid #e2e8f0;">${i.responsible || '—'}</td>
            </tr>`
        ).join('') || `<tr><td colspan="3" style="padding:10px;color:#64748b;text-align:center;">No stalled items 🎉</td></tr>`;

        const htmlBody = `
<!DOCTYPE html>
<html>
<head><meta charset="UTF-8"></head>
<body style="font-family:Arial,sans-serif;background:#f8fafc;margin:0;padding:0;">
  <div style="max-width:700px;margin:0 auto;background:#fff;border-radius:12px;overflow:hidden;box-shadow:0 2px 8px rgba(0,0,0,0.08);">
    
    <!-- Header -->
    <div style="background:linear-gradient(135deg,#4f46e5,#7c3aed);padding:28px 32px;">
      <h1 style="margin:0;color:#fff;font-size:22px;font-weight:700;">LATAM Action Plan 2026</h1>
      <p style="margin:6px 0 0;color:#c7d2fe;font-size:14px;">Weekly Status Summary · ${date}</p>
    </div>

    <!-- Stats Overview -->
    <div style="padding:24px 32px 8px;">
      <h2 style="margin:0 0 16px;font-size:16px;color:#1e293b;">Overview</h2>
      <div style="display:flex;gap:12px;flex-wrap:wrap;">
        <div style="flex:1;min-width:100px;background:#f1f5f9;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#4f46e5;">${total}</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">Total</div>
        </div>
        <div style="flex:1;min-width:100px;background:#eff6ff;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#3b82f6;">${inProgress}</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">In Progress</div>
        </div>
        <div style="flex:1;min-width:100px;background:#f0fdf4;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#10b981;">${completed}</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">Completed</div>
        </div>
        <div style="flex:1;min-width:100px;background:#fffbeb;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#f59e0b;">${atRisk}</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">At Risk</div>
        </div>
        <div style="flex:1;min-width:100px;background:#f8fafc;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#94a3b8;">${notStarted}</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">Not Started</div>
        </div>
        <div style="flex:1;min-width:100px;background:#fdf4ff;border-radius:8px;padding:14px;text-align:center;">
          <div style="font-size:28px;font-weight:700;color:#a855f7;">${avgProgress}%</div>
          <div style="font-size:12px;color:#64748b;margin-top:4px;">Avg Progress</div>
        </div>
      </div>
    </div>

    <!-- By Area -->
    <div style="padding:24px 32px 8px;">
      <h2 style="margin:0 0 12px;font-size:16px;color:#1e293b;">Status by Area</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px 12px;text-align:left;color:#475569;">Area</th>
            <th style="padding:8px 12px;text-align:center;color:#475569;">Total</th>
            <th style="padding:8px 12px;text-align:center;color:#3b82f6;">In Progress</th>
            <th style="padding:8px 12px;text-align:center;color:#10b981;">Completed</th>
            <th style="padding:8px 12px;text-align:center;color:#f59e0b;">At Risk</th>
          </tr>
        </thead>
        <tbody>${areaRows}</tbody>
      </table>
    </div>

    <!-- At Risk / Blocked -->
    <div style="padding:24px 32px 8px;">
      <h2 style="margin:0 0 12px;font-size:16px;color:#1e293b;">⚠️ At Risk & Blocked Items</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;background:#fffbeb;border-radius:8px;overflow:hidden;">
        <thead>
          <tr style="background:#fef3c7;">
            <th style="padding:8px 12px;text-align:left;color:#92400e;">Title</th>
            <th style="padding:8px 12px;text-align:left;color:#92400e;">Area</th>
            <th style="padding:8px 12px;text-align:left;color:#92400e;">Responsible</th>
            <th style="padding:8px 12px;text-align:left;color:#92400e;">Status</th>
          </tr>
        </thead>
        <tbody>${riskyRows}</tbody>
      </table>
    </div>

    <!-- Stalled -->
    <div style="padding:24px 32px;">
      <h2 style="margin:0 0 12px;font-size:16px;color:#1e293b;">🔄 In Progress with 0% Progress</h2>
      <table style="width:100%;border-collapse:collapse;font-size:13px;">
        <thead>
          <tr style="background:#f1f5f9;">
            <th style="padding:8px 12px;text-align:left;color:#475569;">Title</th>
            <th style="padding:8px 12px;text-align:left;color:#475569;">Area</th>
            <th style="padding:8px 12px;text-align:left;color:#475569;">Responsible</th>
          </tr>
        </thead>
        <tbody>${stalledRows}</tbody>
      </table>
    </div>

    <!-- Footer -->
    <div style="background:#f1f5f9;padding:16px 32px;text-align:center;">
      <p style="margin:0;color:#94a3b8;font-size:12px;">This is an automated weekly report from LATAM Action Plan 2026</p>
    </div>
  </div>
</body>
</html>`;

        // Fetch all users to send to
        const users = await base44.asServiceRole.entities.User.list();
        const recipients = users.filter(u => u.email).map(u => u.email);

        if (recipients.length === 0) {
            return Response.json({ message: 'No recipients found', sent: 0 });
        }

        // Send email to each user
        let sent = 0;
        for (const email of recipients) {
            await base44.asServiceRole.integrations.Core.SendEmail({
                to: email,
                from_name: 'LATAM Action Plan',
                subject: `📊 Weekly Status Summary — LATAM Action Plan 2026 (${new Date().toLocaleDateString('en-US', { month: 'short', day: 'numeric' })})`,
                body: htmlBody
            });
            sent++;
        }

        return Response.json({ message: 'Weekly summary sent successfully', sent, recipients });
    } catch (error) {
        return Response.json({ error: error.message }, { status: 500 });
    }
});