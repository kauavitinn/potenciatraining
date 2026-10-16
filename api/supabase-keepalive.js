export default async function handler(request, response) {
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed' });

  const cronSecret = process.env.CRON_SECRET;
  if (cronSecret && request.headers.authorization !== `Bearer ${cronSecret}`) {
    return response.status(401).json({ error: 'Unauthorized' });
  }

  const supabaseUrl = process.env.SUPABASE_URL;
  const serviceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
  if (!supabaseUrl || !serviceKey) {
    return response.status(500).json({ error: 'Server not configured' });
  }

  // A zero-row query records only the minimum database activity. It never reads,
  // changes, or returns any student, purchase, or lesson information.
  const activity = await fetch(
    `${supabaseUrl}/rest/v1/course_entitlements?select=id&limit=0`,
    {
      headers: {
        apikey: serviceKey,
        Authorization: `Bearer ${serviceKey}`
      }
    }
  );

  if (!activity.ok) {
    return response.status(502).json({ error: 'Could not reach Supabase' });
  }

  return response.status(200).json({ ok: true });
}
