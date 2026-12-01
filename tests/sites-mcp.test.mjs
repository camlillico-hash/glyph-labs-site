import test from 'node:test';
import assert from 'node:assert/strict';
import {forwardLegacyMcp} from '../lib/crm-sites-mcp.ts';
function configure(){process.env.CRM_SITES_URL='https://glyph-personal-crm.milkyfield261.chatgpt.site';process.env.CRM_SITES_ACCESS_TOKEN='fixture-platform';process.env.CRM_LEGACY_MCP_SECRET='fixture-secret';process.env.CRM_SITES_ACCOUNT_ID='account-1';}
test('gateway retains read-only principal and original JSON-RPC message',async()=>{
 configure();const saved=globalThis.fetch;const message={jsonrpc:'2.0',id:7,method:'tools/call',params:{name:'get_pipeline_health'}};
 globalThis.fetch=async(url,options)=>{const body=JSON.parse(options.body);assert.equal(new URL(url).pathname,'/api/legacy-mcp');assert.equal(body.access,'read');assert.deepEqual(body.message,message);assert.equal(body.accountId,'account-1');assert.equal(options.redirect,'error');return Response.json({jsonrpc:'2.0',id:7,result:{ok:true}});};
 try {const r=await forwardLegacyMcp(message,{access:'read',accountId:'account-1',source:'key'});assert.equal(r.status,200);assert.equal((await r.json()).id,7);}finally{globalThis.fetch=saved;}
});
test('gateway rejects another account before contacting Sites',async()=>{
 configure();const saved=globalThis.fetch;globalThis.fetch=async()=>{throw new Error('must not be called');};
 try{assert.equal((await forwardLegacyMcp({}, {access:'write',accountId:'account-2',source:'oauth'})).status,503);}finally{globalThis.fetch=saved;}
});
test('gateway never retries an uncertain write',async()=>{
 configure();const saved=globalThis.fetch;let calls=0;globalThis.fetch=async()=>{calls++;throw new Error('offline');};
 try{assert.equal((await forwardLegacyMcp({}, {access:'write',accountId:'account-1',source:'key'})).status,503);assert.equal(calls,1);}finally{globalThis.fetch=saved;}
});
