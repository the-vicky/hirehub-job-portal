const BASE = import.meta.env.VITE_API_URL || 'http://localhost:5000/api';
export function token(){return localStorage.getItem('hirehub_token')}
export async function api(path, options={}) { const headers={...(options.body instanceof FormData?{}:{'Content-Type':'application/json'}),...(token()?{Authorization:`Bearer ${token()}`}:{}) ,...options.headers}; const res=await fetch(`${BASE}${path}`,{...options,headers}); const data=await res.json().catch(()=>({})); if(!res.ok) throw new Error(data.message||'Something went wrong'); return data; }
