/** Website-to-private-CRM bridge. Disabled until all three runtime values exist. */
export async function forwardStrengthTest(req: Request, path: string): Promise<Response | null> {
  if (process.env.CRM_SITES_CUTOVER !== "1") return null;
  const origin = process.env.CRM_SITES_URL;
  const platformToken = process.env.CRM_SITES_ACCESS_TOKEN;
  const intakeSecret = process.env.CRM_ASSESSMENT_SECRET;
  if (!origin && !platformToken && !intakeSecret) return null;
  if (!origin || !platformToken || !intakeSecret) {
    return Response.json({error:"The assessment connection is temporarily unavailable. Please try again shortly."},{status:503});
  }
  const base = new URL(origin);
  if (base.protocol !== "https:" || base.hostname !== "glyph-personal-crm.milkyfield261.chatgpt.site" || base.username || base.password || base.search || base.hash || base.pathname !== "/") {
    return Response.json({error:"The assessment connection is temporarily unavailable."},{status:503});
  }
  if (!/^\/(lead|submit|submissions\/[^/]+\/pdf)$/.test(path)) throw new Error("Invalid assessment route");
  try {
    const response = await fetch(new URL(`/api/assessment-intake${path}`,base), {
      method:req.method,
      headers:{
        "Content-Type":req.headers.get("content-type") || "application/json",
        "OAI-Sites-Authorization":`Bearer ${platformToken}`,
        "X-CRM-Assessment-Secret":intakeSecret,
        "X-Forwarded-For":req.headers.get("x-forwarded-for") || "unknown",
      },
      body:["GET","HEAD"].includes(req.method) ? undefined : await req.text(),
      redirect:"error",
      signal:AbortSignal.timeout(25000),
      cache:"no-store",
    });
    const headers = new Headers({"Cache-Control":"private, no-store"});
    for (const key of ["content-type","content-disposition"]) {
      const value=response.headers.get(key);if(value) headers.set(key,value);
    }
    // Never retry a write or fall back to a second database after an uncertain response.
    return new Response(response.body,{status:response.status,headers});
  } catch {
    return Response.json({error:"We couldn't confirm your submission. Please try again shortly."},{status:503});
  }
}
