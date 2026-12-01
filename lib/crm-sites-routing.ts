export function crmSitesRedirect(pathname:string,search:string) {
 const target=new URL(pathname,"https://glyph-personal-crm.milkyfield261.chatgpt.site");
 target.search=search;
 for(const key of [...target.searchParams.keys()]) {
  if(key.startsWith("_vercel")||key.startsWith("__vercel")||key==="x-vercel-protection-bypass"||key==="x-vercel-set-bypass-cookie")target.searchParams.delete(key);
 }
 return target;
}
