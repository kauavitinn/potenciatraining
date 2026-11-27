const SUPABASE_URL = 'https://qskikljnenmozeanygtw.supabase.co';
const SUPABASE_PUBLIC_KEY = 'sb_publishable_5ymf4X_2eJY0lL2qItjEgw_bNoyWEh-';

export default async function handler(request, response) {
  response.setHeader('Cache-Control', 'private, no-store');
  if (request.method !== 'GET') return response.status(405).json({ error: 'Method not allowed' });
  const authorization = request.headers.authorization || '';
  if (!/^Bearer [^\s]+$/.test(authorization)) return response.status(401).json({ error: 'Sign in required' });

  try {
    const access = await fetch(`${SUPABASE_URL}/rest/v1/course_materials?course_key=eq.potencia-ia-pequenos-negocios&select=content`, {
      headers: { apikey: SUPABASE_PUBLIC_KEY, Authorization: authorization }
    });
    if (!access.ok) return response.status(503).json({ error: 'Could not verify access' });
    const rows = await access.json();
    if (!Array.isArray(rows) || !rows[0]?.content) return response.status(403).json({ error: 'Course access required' });
    return response.status(200).json(rows[0].content);
  } catch {
    return response.status(503).json({ error: 'Could not verify access' });
  }
}
