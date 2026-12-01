import { NextResponse } from "next/server";
import { getConfiguredCrmMcpAccountId, getCrmMcpApiKey, isCrmMcpConfigured, resolveCrmMcpAccountId } from "@/lib/crm-mcp-auth";
import { storageMode } from "@/lib/crm-store";

export async function GET() {
  if (process.env.CRM_SITES_CUTOVER === "1") return NextResponse.json({configured:true,storage:"sites",accountId:process.env.CRM_SITES_ACCOUNT_ID},{headers:{"Cache-Control":"private, no-store"}});
  const configuredAccountId = getConfiguredCrmMcpAccountId();
  const resolvedAccountId = await resolveCrmMcpAccountId(configuredAccountId || undefined).catch(() => "");

  return NextResponse.json({
    ok: true,
    mcpConfigured: isCrmMcpConfigured(),
    hasApiKey: Boolean(getCrmMcpApiKey()),
    configuredAccountId: configuredAccountId || null,
    resolvedAccountId: resolvedAccountId || null,
    storageMode: storageMode(),
  });
}
