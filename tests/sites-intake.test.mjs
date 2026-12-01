import test from 'node:test';
import assert from 'node:assert/strict';
import {forwardStrengthTest} from '../lib/crm-sites-intake.ts';
const names=['CRM_SITES_URL','CRM_SITES_ACCESS_TOKEN','CRM_ASSESSMENT_SECRET'];
function configure(){process.env.CRM_SITES_CUTOVER='1';process.env.CRM_SITES_URL='https://glyph-personal-crm.milkyfield261.chatgpt.site';process.env.CRM_SITES_ACCESS_TOKEN='fixture-platform-token';process.env.CRM_ASSESSMENT_SECRET='fixture-intake-secret';}
test('unconfigured website continues using its existing assessment flow',async()=>{
 for(const name of names)delete process.env[name];assert.equal(await forwardStrengthTest(new Request('https://website.test',{method:'POST'}),'/lead'),null);
});
test('incomplete configuration fails without writing to the old database',async()=>{
 process.env.CRM_SITES_CUTOVER='1';process.env.CRM_SITES_URL='https://glyph-personal-crm.milkyfield261.chatgpt.site';
 const result=await forwardStrengthTest(new Request('https://website.test',{method:'POST'}),'/lead');assert.equal(result.status,503);
});
test('bridge forwards once, retains PDF downloads and keeps credentials on the configured Site',async()=>{
 configure();const original=globalThis.fetch;let count=0;
 globalThis.fetch=async(url,options)=>{count++;assert.equal(new URL(url).origin,process.env.CRM_SITES_URL);assert.equal(options.redirect,'error');assert.equal(options.headers['X-CRM-Assessment-Secret'],'fixture-intake-secret');return new Response('pdf',{headers:{'content-type':'application/pdf','content-disposition':'attachment; filename="results.pdf"'}});};
 try {const result=await forwardStrengthTest(new Request('https://website.test'),'/submissions/test-id/pdf');assert.equal(count,1);assert.equal(result.headers.get('content-type'),'application/pdf');assert.equal(await result.text(),'pdf');} finally {globalThis.fetch=original;}
});
test('network failures do not retry or fall back to Supabase',async()=>{
 configure();const original=globalThis.fetch;let count=0;globalThis.fetch=async()=>{count++;throw new Error('offline');};
 try {const result=await forwardStrengthTest(new Request('https://website.test',{method:'POST',body:'{}'}),'/submit');assert.equal(result.status,503);assert.equal(count,1);}finally{globalThis.fetch=original;}
});
test('unexpected destination cannot receive credentials',async()=>{
 configure();process.env.CRM_SITES_URL='https://different.example';const result=await forwardStrengthTest(new Request('https://website.test'),'/lead');assert.equal(result.status,503);
});
