import {getStore,getDeployStore} from '@netlify/blobs';
import type {Config} from '@netlify/functions';
const headers={'Cache-Control':'private, no-store','X-Content-Type-Options':'nosniff'};
const json=(v:unknown,status=200)=>new Response(JSON.stringify(v),{status,headers:{...headers,'Content-Type':'application/json'}});
export async function serve(req:Request,store:any,user:any){
 const p=new URL(req.url).pathname,admin=!!user?.app_metadata?.roles?.includes('admin');
 const email=String(user?.email||'').toLowerCase();
 const approved=admin;
 if(req.method!=='GET'&&req.headers.get('origin')!==new URL(req.url).origin)return json({error:'요청 출처 오류'},403);
 if(p==='/drawings-api/session'){
 const manifest=approved?await store.get('current',{type:'json'}):null;
 return json({loggedIn:!!user,admin,approved,email:user?email:'',pages:manifest?.pages||0,ready:!!manifest});
 }
 if(p==='/drawings-api/grant')return json({error:'외부 열람 승인은 폐지되었습니다.'},403);
 if(p==='/drawings-api/import'&&req.method==='POST'){
 if(!admin)return json({error:'관리자 전용'},403);
 if(Number(req.headers.get('content-length')||0)>5000000)return json({error:'등록 세트는 5MB 이하'},413);
 const body=await req.arrayBuffer();if(body.byteLength>5000000)return json({error:'등록 세트는 5MB 이하'},413);
 const form=await new Request(req.url,{method:'POST',headers:req.headers,body}).formData(),pdf=form.get('pdf');
 if(!(pdf instanceof File)||pdf.size>4000000)return json({error:'PDF는 4MB 이하'},400);
 const bytes=new Uint8Array(await pdf.arrayBuffer());if(Buffer.from(bytes.slice(0,5)).toString()!=='%PDF-')return json({error:'PDF 형식 오류'},400);
 const id=crypto.randomUUID();const pages:Uint8Array[]=[];
 for(let n=1;n<=9;n++){const f=form.get('page'+n);if(!(f instanceof File)||f.size>650000)return json({error:'열람 이미지 9장이 필요합니다.'},400);const b=new Uint8Array(await f.arrayBuffer());if(b[0]!==255||b[1]!==216||b[2]!==255)return json({error:'JPG 형식 오류'},400);pages.push(b)}
 await store.set(id+'/original.pdf',bytes.buffer);
 for(let n=0;n<9;n++)await store.set(id+'/page'+(n+1)+'.jpg',pages[n].buffer);
 await store.setJSON('current',{id,pages:9,actor:user.id,at:new Date().toISOString()});return json({ok:true});
 }
 if(!approved)return json({error:'관리자 계정으로 로그인하세요.'},user?403:401);
 const manifest=await store.get('current',{type:'json'});if(!manifest)return json({error:'원본 등록 전'},404);
 if(p==='/drawings-api/original.pdf'&&req.method==='GET'){
 if(!admin)return json({error:'원본 다운로드·출력은 관리자 전용입니다.'},403);
 const bytes=await store.get(manifest.id+'/original.pdf',{type:'arrayBuffer'});return new Response(bytes,{headers:{...headers,'Content-Type':'application/pdf','Content-Disposition':'attachment; filename="thearirang-original.pdf"'}});
 }
 const match=/^\/drawings-api\/page\/([1-9])$/.exec(p);
 if(match&&req.method==='GET'){
 const bytes=await store.get(manifest.id+'/page'+match[1]+'.jpg',{type:'arrayBuffer'});if(!bytes)return json({error:'페이지 없음'},404);
 return new Response(bytes,{headers:{...headers,'Content-Type':'image/jpeg'}});
 }
 return json({error:'없음'},404);
}
export default async function handler(req:Request){try{
 let user=null;const jwt=req.headers.get('cookie')?.match(/(?:^|;\s*)nf_jwt=([^;]+)/)?.[1];
 const origin=Netlify.env.get('URL');if(jwt&&origin){const r=await fetch(origin+'/.netlify/identity/user',{headers:{Authorization:'Bearer '+decodeURIComponent(jwt)},signal:AbortSignal.timeout(8000)});if(r.ok)user=await r.json()}
 const options={name:'arirang-private-drawings',consistency:'strong' as const};
 const store=Netlify.env.get('CONTEXT')==='production'?getStore(options):getDeployStore(options);
 return await serve(req,store,user);
 }catch{return json({error:'요청을 처리하지 못했습니다.'},500)}}
export const config:Config={path:'/drawings-api/*'};
