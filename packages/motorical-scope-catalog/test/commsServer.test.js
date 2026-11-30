// The hosted `communications` server in the catalogue (Comms MCP M2c). Its scopes are, as for every server, exactly the union of its
// tools' scopes: write/send/manage scopes are offered only when tools that need them exist (M3).
const { test } = require('node:test');
const assert = require('node:assert/strict');
const {
  SERVER_TOOLS, TOOL_SCOPES, RESOURCE_SCOPES, scopesForTools, COMMS_CANONICAL_URI, COMMS_SCOPES, RESOURCE_SERVER_DEFAULTS, listGrantableScopes,
} = require('../src');

const WRITE_CONTENT = ['comms_create_template', 'comms_create_template_from_starter', 'comms_update_template', 'comms_apply_template_fixes', 'comms_duplicate_template', 'comms_set_brand_kit'];
const WRITE_AUDIENCE = ['comms_create_list', 'comms_update_list', 'comms_import_contacts', 'comms_remove_from_list', 'comms_derive_list', 'comms_unsubscribe_contact', 'comms_add_suppression', 'comms_undo_import', 'comms_set_list_archived', 'comms_add_suppressions'];
const MANAGE_AUDIENCE = ['comms_delete_list', 'comms_delete_contact', 'comms_delete_template', 'comms_delete_campaign', 'comms_cleanup_orphan_contacts', 'comms_resubscribe_contact'];
const READ_CONTACTS = ['comms_list_list_contacts', 'comms_find_contact', 'comms_search_audience', 'comms_audience_summary', 'comms_suppression_info', 'comms_list_imports', 'comms_get_dashboard_link'];
const CAMPAIGN_TOOLS = ['comms_create_campaign', 'comms_update_campaign', 'comms_duplicate_campaign', 'comms_preflight_campaign', 'comms_send_test', 'comms_send_template_test', 'comms_set_campaign_recipient_values'];
const SEND_TOOLS = ['comms_schedule_campaign', 'comms_cancel_campaign'];
const MANAGE_WORKSPACE = ['comms_create_workspace', 'comms_update_workspace', 'comms_update_workspace_settings', 'comms_add_sending_identity'];
const MANAGE_WEBHOOKS = ['comms_update_webhook', 'comms_delete_webhook', 'comms_test_webhook'];

test('the communications server has the proof tools, the 17 read tools (M3-1), the 8 write tools (M3-2), the 16 contact tools (M3-3 + list manipulation), the 5 campaign-draft tools (M3-4), the 2 send tools (M3-5), the 5 reporting reads (M3-6), the 9 management tools (M3-7) and whoami', () => {
  const t = SERVER_TOOLS.communications;
  assert.equal(t.length, 73);
  for (const n of SEND_TOOLS) assert.ok(t.includes(n), n);
  for (const n of CAMPAIGN_TOOLS) assert.ok(t.includes(n), n);
  for (const n of READ_CONTACTS) assert.ok(t.includes(n), n);
  assert.deepEqual(t.slice(0, 2), ['comms_get_readiness', 'comms_get_map']);
  assert.equal(t[t.length - 1], 'motorical_whoami');
  assert.equal(new Set(t).size, t.length, 'no duplicates');
  for (const n of [...WRITE_CONTENT, ...WRITE_AUDIENCE]) assert.ok(t.includes(n), n);
});

test('content tools need write:comms.content, list-card tools need write:comms.audience, everything else read:comms', () => {
  for (const n of WRITE_CONTENT) assert.deepEqual(TOOL_SCOPES[n], ['write:comms.content'], n);
  for (const n of WRITE_AUDIENCE) assert.deepEqual(TOOL_SCOPES[n], ['write:comms.audience'], n);
  for (const n of SERVER_TOOLS.communications.filter((x) => x.startsWith('comms_') && ![...WRITE_CONTENT, ...WRITE_AUDIENCE, ...CAMPAIGN_TOOLS, ...SEND_TOOLS, ...MANAGE_WORKSPACE, ...MANAGE_WEBHOOKS, ...MANAGE_AUDIENCE].includes(x))) assert.deepEqual(TOOL_SCOPES[n], ['read:comms'], n);
});

test('scheduling and cancelling need send:comms.campaign and nothing else', () => {
  for (const n of SEND_TOOLS) assert.deepEqual(TOOL_SCOPES[n], ['send:comms.campaign'], n);
});

test('workspace tools need manage:comms.workspace and webhook tools need manage:comms.webhooks, nothing else', () => {
  for (const n of MANAGE_WORKSPACE) assert.deepEqual(TOOL_SCOPES[n], ['manage:comms.workspace'], n);
  for (const n of MANAGE_WEBHOOKS) assert.deepEqual(TOOL_SCOPES[n], ['manage:comms.webhooks'], n);
  for (const n of MANAGE_AUDIENCE) assert.deepEqual(TOOL_SCOPES[n], ['manage:comms.audience'], n);
});

test('the campaign-draft tools all need write:comms.content', () => {
  for (const n of CAMPAIGN_TOOLS) assert.deepEqual(TOOL_SCOPES[n], ['write:comms.content'], n);
});

test('contact reads need read:comms only', () => {
  for (const n of READ_CONTACTS) assert.deepEqual(TOOL_SCOPES[n], ['read:comms'], n);
});

test('the server offers all six scopes, but only the first three are in the first consent (send and manage are step-ups)', () => {
  assert.deepEqual([...scopesForTools(SERVER_TOOLS.communications)].sort(), ['manage:comms.audience', 'manage:comms.webhooks', 'manage:comms.workspace', 'read:comms', 'send:comms.campaign', 'write:comms.audience', 'write:comms.content']);
});

test('no communications tool can delete (except a webhook, a list, a contact, a template and a campaign, each behind its own grant and a dry run), erase, export, resubscribe, restore or pause; send, schedule and cancel exist only as the three deliberate tools', () => {
  const t = SERVER_TOOLS.communications;
  assert.deepEqual(t.filter((n) => /(delete|erase|purge|export|resubscribe|restore|pause)/i.test(n)).sort(), ['comms_delete_campaign', 'comms_delete_contact', 'comms_delete_list', 'comms_delete_template', 'comms_delete_webhook', 'comms_resubscribe_contact']);
  assert.ok(!t.includes('comms_create_webhook'), 'a webhook secret is shown once, to a person');
  assert.deepEqual(t.filter((n) => /(send|schedule|cancel)/i.test(n)).sort(), ['comms_add_sending_identity', 'comms_cancel_campaign', 'comms_schedule_campaign', 'comms_send_template_test', 'comms_send_test']);
});


test('both tools need read:comms and nothing else', () => {
  assert.deepEqual(TOOL_SCOPES.comms_get_readiness, ['read:comms']);
  assert.deepEqual(TOOL_SCOPES.comms_get_map, ['read:comms']);
});

test('its canonical URI is the one the delegation and the grants use, and it offers only what its tools need', () => {
  assert.deepEqual([...RESOURCE_SCOPES[COMMS_CANONICAL_URI]].sort(), ['manage:comms.audience', 'manage:comms.webhooks', 'manage:comms.workspace', 'read:comms', 'send:comms.campaign', 'write:comms.audience', 'write:comms.content']);
  assert.equal(COMMS_CANONICAL_URI, 'https://mcp.motorical.com/v1/motorical_communications/mcp');
});

test('only the communications server and the main server (the front door, 2026-11-04) carry Communications tools or scopes', () => {
  for (const [key, tools] of Object.entries(SERVER_TOOLS)) { // whoami is deliberately shared
    if (key === 'communications' || key === 'main') continue;
    for (const t of tools) assert.ok(!t.startsWith('comms_'), `${key} lists ${t}`);
  }
  for (const [uri, scopes] of Object.entries(RESOURCE_SCOPES)) {
    if (uri === COMMS_CANONICAL_URI || uri === 'https://mcp.motorical.com/v1/motorical/mcp') continue;
    for (const s of scopes) assert.ok(!COMMS_SCOPES.includes(s), `${uri} offers ${s}`);
  }
});

test('workspace and webhook scopes are grantable and offered by the communications server (through their tools), but are not in the first consent', () => {
  const { COMMS_INITIAL_SCOPES } = require('../src');
  for (const s of COMMS_SCOPES.slice(4)) {
    assert.ok(listGrantableScopes().includes(s));
    assert.ok(RESOURCE_SCOPES[COMMS_CANONICAL_URI].includes(s));
    assert.ok(!COMMS_INITIAL_SCOPES.includes(s));
  }
});

test('a new communications resource row is created marketing-only and DISABLED: it must be switched on deliberately', () => {
  assert.deepEqual(RESOURCE_SERVER_DEFAULTS[COMMS_CANONICAL_URI], { blockTypes: ['marketing'], enabled: false });
});
