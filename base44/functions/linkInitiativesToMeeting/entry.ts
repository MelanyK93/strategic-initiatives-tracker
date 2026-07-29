import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();
    const initiativeIds = data?.initiativeIds;
    const meetingId = data?.meetingId;
    if (!Array.isArray(initiativeIds) || !meetingId) {
      return Response.json({ error: 'initiativeIds (array) and meetingId are required' }, { status: 400 });
    }

    const results = [];
    for (const id of initiativeIds) {
      try {
        await base44.entities.Initiative.update(id, { source_meeting: meetingId });
        results.push({ ok: true, id });
      } catch (e) {
        results.push({ ok: false, id, error: e.message });
      }
    }

    return Response.json({
      updated: results.filter(r => r.ok).length,
      failed: results.filter(r => !r.ok).length,
      results
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}