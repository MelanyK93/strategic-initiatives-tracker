import { createClientFromRequest } from 'npm:@base44/sdk@0.8.40';

export default async function (req: Request): Promise<Response> {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user) return Response.json({ error: 'Unauthorized' }, { status: 401 });

    const data = await req.json();
    const initiatives = data?.initiatives;
    if (!Array.isArray(initiatives)) {
      return Response.json({ error: 'initiatives must be an array' }, { status: 400 });
    }

    const results = [];
    for (const item of initiatives) {
      try {
        const record = await base44.entities.Initiative.create({
          title: item.title,
          area: item.area,
          country: item.country,
          responsible: item.responsible,
          action: item.action,
          timeline: item.timeline,
          priority: item.priority,
          status: item.status,
          progress: item.progress,
          comments: item.comments || "",
          updates: []
        });
        results.push({ ok: true, id: record.id, title: item.title });
      } catch (e) {
        results.push({ ok: false, title: item.title, error: e.message });
      }
    }

    return Response.json({
      created: results.filter(r => r.ok).length,
      failed: results.filter(r => !r.ok).length,
      results
    });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
}