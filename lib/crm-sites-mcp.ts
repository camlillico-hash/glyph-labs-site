export type SitesPrincipal={access:"read"|"write";accountId?:string;source:"key"|"oauth"};
export async function forwardLegacyMcp(message:unknown,principal:SitesPrincipal):Promise<Response> {
 const origin=process.env.CRM_SITES_URL;const token=process.env.CRM_SITES_ACCESS_TOKEN;const secret=process.env.CRM_LEGACY_MCP_SECRET;const accountId=process.env.CRM_SITES_ACCOUNT_ID;
 if(!origin||!token||!secret||!accountId||(principal.accountId&&principal.accountId!==accountId))return Response.json({error:"CRM connection is unavailable."},{status:503});
 try {
  const base=new URL(origin);
  if(base.protocol!=="https:"||base.hostname!=="glyph-personal-crm.milkyfield261.chatgpt.site"||base.username||base.password||base.pathname!=="/"||base.search||base.hash)throw new Error("Invalid destination");
  const response=await fetch(new URL("/api/legacy-mcp",base),{method:"POST",headers:{"Content-Type":"application/json","OAI-Sites-Authorization":`Bearer ${token}`,"X-CRM-Legacy-Secret":secret},body:JSON.stringify({message,accountId,access:principal.access}),redirect:"error",cache:"no-store",signal:AbortSignal.timeout(25000)});
  return new Response(response.body,{status:response.status,headers:{"Content-Type":"application/json","Cache-Control":"private, no-store"}});
 }catch{return Response.json({error:"CRM connection is temporarily unavailable."},{status:503});}
}
