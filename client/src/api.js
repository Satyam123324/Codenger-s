export const CHANNEL = 'https://www.youtube.com/@Codengersfamily';

export async function api(path, opts = {}) {
  const token = localStorage.getItem('token');
  const res = await fetch('/api' + path, {
    ...opts,
    headers: { 'Content-Type': 'application/json', ...(token && { Authorization: 'Bearer ' + token }) },
    body: opts.body ? JSON.stringify(opts.body) : undefined,
  });
  const data = await res.json().catch(()=>({error:'Service unavailable. Try again shortly.'}));
  if (!res.ok) throw new Error(data.error || 'Request failed');
  return data;
}
