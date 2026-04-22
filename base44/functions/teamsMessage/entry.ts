import { createClientFromRequest } from 'npm:@base44/sdk@0.8.25';

Deno.serve(async (req) => {
  try {
    const base44 = createClientFromRequest(req);
    const user = await base44.auth.me();
    if (!user || user.role !== 'admin') {
      return Response.json({ error: 'Forbidden' }, { status: 403 });
    }

    const { action, teamId, channelId, message } = await req.json();

    const { accessToken } = await base44.asServiceRole.connectors.getConnection('microsoft_teams');
    const headers = { Authorization: `Bearer ${accessToken}`, 'Content-Type': 'application/json' };

    if (action === 'getTeams') {
      const res = await fetch('https://graph.microsoft.com/v1.0/me/joinedTeams', { headers });
      const data = await res.json();
      return Response.json({ teams: data.value || [] });
    }

    if (action === 'getChannels') {
      const res = await fetch(`https://graph.microsoft.com/v1.0/teams/${teamId}/channels`, { headers });
      const data = await res.json();
      return Response.json({ channels: data.value || [] });
    }

    if (action === 'sendMessage') {
      const res = await fetch(
        `https://graph.microsoft.com/v1.0/teams/${teamId}/channels/${channelId}/messages`,
        {
          method: 'POST',
          headers,
          body: JSON.stringify({ body: { contentType: 'html', content: message } }),
        }
      );
      const data = await res.json();
      if (!res.ok) return Response.json({ error: data.error?.message || 'Error sending message' }, { status: res.status });
      return Response.json({ success: true, messageId: data.id });
    }

    return Response.json({ error: 'Unknown action' }, { status: 400 });
  } catch (error) {
    return Response.json({ error: error.message }, { status: 500 });
  }
});