import test from 'node:test';
import assert from 'node:assert/strict';
import {crmSitesRedirect} from '../lib/crm-sites-routing.ts';
test('CRM redirects retain navigation filters but do not forward deployment access credentials',()=>{
 const target=crmSitesRedirect('/crm/clients','?view=list&_vercel_share=fixture&x-vercel-protection-bypass=fixture&__vercel_test=fixture');
 assert.equal(target.origin,'https://glyph-personal-crm.milkyfield261.chatgpt.site');assert.equal(target.pathname,'/crm/clients');assert.equal(target.search,'?view=list');
});
