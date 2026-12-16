// عقل الأبليكيشن = عقل الموقع (Cloudflare Worker). لو VITE_BRAIN_URL و VITE_APP_KEY متظبطين،
// الأبليكيشن بيكلم الـ Worker. لو لأ، بيكمّل على سيرفر Express المحلي (للتطوير بس).
const BRAIN = ((import.meta.env.VITE_BRAIN_URL as string | undefined) || 'https://dooz-fix-phone.fahdooz.workers.dev').replace(/\/$/, '');
const KEY = (import.meta.env.VITE_APP_KEY as string | undefined) || '';

export const brainOn = Boolean(BRAIN && KEY);

// رسائل مفهومة بدل أكواد الـ Worker الخام (app_off = سر APP_API_KEY مش متضاف في Cloudflare، app_key = المفتاح مش مطابق)
async function friendly(res: Response): Promise<Response> {
  if (res.ok) return res;
  let code = '';
  try { code = String((await res.clone().json())?.code || ''); } catch { /* مش JSON */ }
  if (code === 'app_off') throw new Error('خدمة التشخيص لسه مش متفعلة على السيرفر. جرّب بعد شوية. / The diagnosis service is not enabled yet. Please try again later.');
  if (code === 'app_key') throw new Error('نسخة التطبيق دي محتاجة تحديث. / This app version needs an update.');
  return res;
}

export function diagnoseRequest(kind: 'chat' | 'plan', body: unknown): Promise<Response> {
  if (brainOn) {
    return fetch(`${BRAIN}/api/app/${kind}`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json', 'X-App-Key': KEY },
      body: JSON.stringify(body),
    }).then(friendly);
  }
  if (import.meta.env.PROD) {
    return Promise.reject(new Error('This build has no access key for the diagnosis server (VITE_APP_KEY is missing).'));
  }
  return fetch(`/api/diagnose/${kind}`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });
}
