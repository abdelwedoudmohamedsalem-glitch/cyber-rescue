const API=process.env.NEXT_PUBLIC_API_BASE_URL||"http://127.0.0.1:8000/api";
export async function api<T>(path:string,init:RequestInit={}):Promise<T>{
 const response=await fetch(`${API}${path}`,{...init,credentials:"include",headers:{"Content-Type":"application/json",...(init.headers||{})},cache:"no-store"});
 const data=await response.json().catch(()=>({}));
 if(!response.ok) throw new Error(data.message||data.error||`Erreur API (${response.status})`);
 return data as T;
}
