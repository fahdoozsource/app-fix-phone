const BRAIN = ((import.meta.env.VITE_BRAIN_URL as string | undefined) || 'https://doozfixphone.fahdooz.workers.dev').replace(/\/$/, '');
const KEY = (import.meta.env.VITE_APP_KEY as string | undefined) || '';
export class BrainError extends Error { constructor(public status: number, public code = '') { super(code || String(status)); } }
export async function brainRequest(path: 'chat' | 'plan' | 'outcome' | 'analyze' | 'feedback', body: unknown) {
  if (!KEY) throw new BrainError(401, 'missing_key');
  const url = (path === 'outcome' || path === 'feedback') ? `${BRAIN}/api/${path}` : `${BRAIN}/api/app/${path}`;
  const res = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-App-Key': KEY }, body: JSON.stringify(body) });
  if (!res.ok) { const data = await res.json().catch(() => ({})); throw new BrainError(res.status, String(data.code || '')); }
  return res.json();
}
