/**
 * Declarative tool/resource membership — moved out of
 * packages/motorical-mcp/src/servers.js (P7 second review round: that
 * file's own comment already said "a server's advertised scopes are the
 * union of its tools' required scopes," so a second hand-maintained
 * resource->scopes map would have duplicated exactly that logic).
 *
 * TOOL_ROUTES, LOCAL_ONLY_TOOLS, HOSTED_ONLY_TOOLS, PROMPT_TOOLS,
 * LOCAL_SERVER_TOOL_COUNT, ACCOUNT_SCOPED_TOOLS, byPath, and
 * canonicalUriFor all stay in servers.js — those are @motorical/mcp's own
 * implementation wiring, not shared policy. Only the tool-name lists, the
 * scope map, and their derivation move here.
 */
const MCP_HOST = 'https://mcp.motorical.com';

const TRANSACTIONAL_TOOLS = [
  'motorical_send_email',
  'motorical_get_message',
  'motorical_get_message_events',
  'motorical_wait_for_outcome',
  'motorical_get_send_status',
  'motorical_integrate_send',
];

const ANALYTICS_TOOLS = [
  'motorical_list_motor_blocks',
  'motorical_get_overview',
  'motorical_get_daily_summary',
  'motorical_get_metrics',
  'motorical_get_deliverability',
  'motorical_get_reputation',
  'motorical_get_anomalies',
  'motorical_get_providers',
  'motorical_get_error_codes',
  'motorical_get_rate_limits',
  'motorical_get_account_rate_limits',
  'motorical_whoami',
  'motorical_get_logs',
  'motorical_get_message_by_smtp_id',
];

const DOMAIN_TOOLS = [
  // Domain verification, DNS readiness and Motor Block state: a domains read (GET /account/state needs config.read, which read:domains carries).
  'motorical_get_onboarding_state',
  'motorical_domain_list',
  'motorical_domain_get',
  'motorical_domain_dns_records',
  'motorical_domain_health',
  'motorical_domain_add',
  'motorical_domain_verify',
  'motorical_domain_check_dns',
  'motorical_get_config',
  'motorical_get_domain_health',
];

const SANDBOX_TOOLS = [
  'motorical_sandbox_status',
  'motorical_sandbox_provision',
  'motorical_sandbox_convert',
  'motorical_sandbox_allowlist_request',
  'motorical_sandbox_allowlist_confirm',
  'motorical_free_recipient_add',
  'motorical_free_recipient_list',
  'motorical_free_recipient_remove',
];

const WEBHOOK_TOOLS = [
  'motorical_webhook_list',
  'motorical_webhook_create',
  'motorical_webhook_update',
  'motorical_webhook_delete',
  'motorical_webhook_test',
  'motorical_webhook_get_deliveries',
  'motorical_webhook_get_stats',
];

const MOTOR_BLOCK_TOOLS = [
  'motorical_motor_block_list',
  'motorical_motor_block_create',
  'motorical_motor_block_rename',
  'motorical_motor_block_change_type',
  'motorical_motor_block_assign_domain',
  'motorical_motor_block_deactivate',
  'motorical_motor_block_reactivate',
  'motorical_motor_block_delete',
  'motorical_motor_block_delete_status',
];

/**
 * The hosted `communications` server (Comms MCP M2c). Two read-only proof tools that exercise the whole path (consent, delegation with
 * the comms audience, grant resolution, scope table, workspace binding). Not in ALL_TOOLS and not on the main server: marketing has its
 * own server and its own consent. More tools arrive in M3, each adding the scope it needs to this server's offer.
 */
const COMMS_TOOLS = [
  'comms_get_readiness', 'comms_get_map',
  'comms_list_workspaces',
  'comms_list_marketing_blocks',
  'comms_list_lists',
  'comms_get_list',
  'comms_compare_lists',
  'comms_get_list_relations',
  'comms_list_templates',
  'comms_get_template',
  'comms_get_template_rules',
  'comms_lint_template',
  'comms_suggest_template_fixes',
  'comms_check_links',
  'comms_preview_template',
  'comms_list_starters',
  'comms_get_brand_kit',
  'comms_list_campaigns',
  'comms_get_campaign',
  // M3-2: content writes (write:comms.content) and the list card (write:comms.audience). Nothing here deletes, sends or touches contacts.
  'comms_create_template',
  'comms_create_template_from_starter',
  'comms_update_template',
  'comms_apply_template_fixes',
  'comms_duplicate_template',
  'comms_set_brand_kit',
  'comms_create_list',
  'comms_update_list',
  // M3-3: contacts. Reads are masked (read:comms); writes are dry-run-by-default (write:comms.audience). Nothing deletes, exports, resubscribes or sends.
  'comms_list_list_contacts',
  'comms_find_contact',
  'comms_search_audience',
  'comms_audience_summary',
  'comms_suppression_info',
  'comms_import_contacts',
  'comms_remove_from_list',
  'comms_derive_list',
  'comms_unsubscribe_contact',
  'comms_add_suppression',
  // Full list manipulation (2026-11-04): archive, import history and undo, bulk suppressions (write:comms.audience); delete, clean-up and opt-in (manage:comms.audience, a grant of its own).
  'comms_list_imports',
  'comms_undo_import',
  'comms_set_list_archived',
  'comms_add_suppressions',
  'comms_delete_list',
  'comms_delete_contact',
  'comms_delete_template',
  'comms_delete_campaign',
  'comms_cleanup_orphan_contacts',
  'comms_resubscribe_contact',
  'comms_get_dashboard_link',
  // M3-4: campaign DRAFTS (write:comms.content). Nothing schedules, cancels or deletes; the test send goes to the account owner only.
  'comms_create_campaign',
  'comms_update_campaign',
  'comms_duplicate_campaign',
  'comms_preflight_campaign',
  'comms_send_test',
  'comms_send_template_test',
  'comms_set_campaign_recipient_values',
  'comms_get_campaign_recipient_values',
  // M3-5: scheduling and cancelling (send:comms.campaign): the step that actually emails people. Not in the first consent.
  'comms_schedule_campaign',
  'comms_cancel_campaign',
  // M3-6: reporting reads (read:comms): how a campaign did. Addresses, IPs and user agents are never returned.
  'comms_get_campaign_report',
  'comms_get_campaign_links',
  'comms_get_campaign_timeline',
  'comms_list_campaign_events',
  'comms_get_analytics_overview',
  // M3-7: workspace settings and webhooks. Two reads (read:comms); the rest need a manage scope, asked as a step-up. There is NO tool to create a
  // webhook (its signing secret is shown once, to a person), to make a workspace the default, or to replace or remove sending identities.
  'comms_get_workspace_settings',
  'comms_list_webhooks',
  'comms_create_workspace',
  'comms_update_workspace',
  'comms_update_workspace_settings',
  'comms_add_sending_identity',
  'comms_update_webhook',
  'comms_delete_webhook',
  'comms_test_webhook',
];

const ALL_TOOLS = [
  ...new Set([
    ...TRANSACTIONAL_TOOLS,
    ...ANALYTICS_TOOLS,
    ...DOMAIN_TOOLS,
    ...SANDBOX_TOOLS,
    ...WEBHOOK_TOOLS,
    ...MOTOR_BLOCK_TOOLS,
  ]),
];

/**
 * Tools any OAuth grant may call, whatever scopes it holds (they carry an empty TOOL_SCOPES entry): a connection must be able to ask
 * what it holds. Listed on every authenticated hosted server, appended after each server's own tools so the order of main and of
 * the existing lists is unchanged. motorical_whoami was listed under read:analytics while the route behind it needed config.read,
 * which read:analytics does not carry, so a read:analytics-only grant saw the tool and was refused (found 2026-10-22).
 */
const ANY_GRANT_TOOLS = ['motorical_whoami'];

/**
 * The front door (spec 2026-11-04): the main server's own tools, in their old order, then every communications tool. The
 * narrow servers are untouched; a grant on main gains NO communications authority until it holds those scopes.
 */
const MAIN_BASE_TOOLS = ALL_TOOLS;

const SERVER_TOOLS = {
  main: [...new Set([...MAIN_BASE_TOOLS, ...COMMS_TOOLS])],
  transactional: [...TRANSACTIONAL_TOOLS, ...ANY_GRANT_TOOLS],
  analytics: ANALYTICS_TOOLS,
  domains: [...DOMAIN_TOOLS, ...ANY_GRANT_TOOLS],
  sandbox: [...SANDBOX_TOOLS, ...ANY_GRANT_TOOLS],
  webhooks: [...WEBHOOK_TOOLS, ...ANY_GRANT_TOOLS],
  motorBlocks: [...MOTOR_BLOCK_TOOLS, ...ANY_GRANT_TOOLS],
  communications: [...COMMS_TOOLS, ...ANY_GRANT_TOOLS],
  signup: ['motorical_signup_handoff'],
};

/** The one source of truth for "what scope does this tool need". */
const TOOL_SCOPES = {
  motorical_send_email: ['send:transactional'],
  motorical_integrate_send: ['send:transactional'],
  motorical_get_message: ['read:analytics'],
  motorical_get_message_events: ['read:analytics'],
  motorical_wait_for_outcome: ['read:analytics'],
  motorical_get_send_status: ['read:analytics'],
  motorical_list_motor_blocks: ['read:analytics'],
  motorical_get_overview: ['read:analytics'],
  motorical_get_daily_summary: ['read:analytics'],
  motorical_get_metrics: ['read:analytics'],
  motorical_get_deliverability: ['read:analytics'],
  motorical_get_reputation: ['read:analytics'],
  motorical_get_anomalies: ['read:analytics'],
  motorical_get_providers: ['read:analytics'],
  motorical_get_error_codes: ['read:analytics'],
  motorical_get_rate_limits: ['read:analytics'],
  motorical_get_account_rate_limits: ['read:analytics'],
  motorical_get_onboarding_state: ['read:domains'],
  motorical_whoami: [], // any OAuth grant; see ANY_GRANT_TOOLS
  motorical_get_logs: ['read:analytics'],
  motorical_get_message_by_smtp_id: ['read:analytics'],
  motorical_get_config: ['read:domains'],
  motorical_get_domain_health: ['read:domains'],
  motorical_domain_list: ['read:domains'],
  motorical_domain_get: ['read:domains'],
  motorical_domain_dns_records: ['read:domains'],
  motorical_domain_health: ['read:domains'],
  motorical_domain_add: ['manage:domains'],
  motorical_domain_verify: ['manage:domains'],
  motorical_domain_check_dns: ['manage:domains'],
  motorical_sandbox_status: ['manage:sandbox'],
  motorical_sandbox_provision: ['manage:sandbox'],
  motorical_sandbox_convert: ['manage:sandbox'],
  motorical_sandbox_allowlist_request: ['manage:sandbox'],
  motorical_sandbox_allowlist_confirm: ['manage:sandbox'],
  motorical_free_recipient_add: ['manage:recipients'],
  motorical_free_recipient_list: ['manage:recipients'],
  motorical_free_recipient_remove: ['manage:recipients'],
  motorical_webhook_list: ['read:webhooks'],
  motorical_webhook_create: ['manage:webhooks'],
  motorical_webhook_update: ['manage:webhooks'],
  motorical_webhook_delete: ['manage:webhooks'],
  motorical_webhook_test: ['manage:webhooks'],
  motorical_webhook_get_deliveries: ['read:webhooks'],
  motorical_webhook_get_stats: ['read:webhooks'],
  motorical_motor_block_list: ['manage:motor-blocks'],
  motorical_motor_block_create: ['manage:motor-blocks'],
  motorical_motor_block_rename: ['manage:motor-blocks'],
  motorical_motor_block_change_type: ['manage:motor-blocks'],
  motorical_motor_block_assign_domain: ['manage:motor-blocks'],
  motorical_motor_block_deactivate: ['manage:motor-blocks'],
  motorical_motor_block_reactivate: ['manage:motor-blocks'],
  motorical_motor_block_delete: ['manage:motor-blocks'],
  motorical_motor_block_delete_status: ['manage:motor-blocks'],
  comms_get_readiness: ['read:comms'],
  comms_get_map: ['read:comms'],
  comms_list_workspaces: ['read:comms'],
  comms_list_marketing_blocks: ['read:comms'],
  comms_list_lists: ['read:comms'],
  comms_get_list: ['read:comms'],
  comms_compare_lists: ['read:comms'],
  comms_get_list_relations: ['read:comms'],
  comms_list_templates: ['read:comms'],
  comms_get_template: ['read:comms'],
  comms_get_template_rules: ['read:comms'],
  comms_lint_template: ['read:comms'],
  comms_suggest_template_fixes: ['read:comms'],
  comms_check_links: ['read:comms'],
  comms_preview_template: ['read:comms'],
  comms_list_starters: ['read:comms'],
  comms_get_brand_kit: ['read:comms'],
  comms_list_campaigns: ['read:comms'],
  comms_get_campaign: ['read:comms'],
  comms_create_template: ['write:comms.content'],
  comms_create_template_from_starter: ['write:comms.content'],
  comms_update_template: ['write:comms.content'],
  comms_apply_template_fixes: ['write:comms.content'],
  comms_duplicate_template: ['write:comms.content'],
  comms_set_brand_kit: ['write:comms.content'],
  comms_create_list: ['write:comms.audience'],
  comms_update_list: ['write:comms.audience'],
  comms_list_list_contacts: ['read:comms'],
  comms_find_contact: ['read:comms'],
  comms_search_audience: ['read:comms'],
  comms_audience_summary: ['read:comms'],
  comms_suppression_info: ['read:comms'],
  comms_import_contacts: ['write:comms.audience'],
  comms_remove_from_list: ['write:comms.audience'],
  comms_derive_list: ['write:comms.audience'],
  comms_unsubscribe_contact: ['write:comms.audience'],
  comms_add_suppression: ['write:comms.audience'],
  comms_list_imports: ['read:comms'],
  comms_undo_import: ['write:comms.audience'],
  comms_set_list_archived: ['write:comms.audience'],
  comms_add_suppressions: ['write:comms.audience'],
  comms_delete_list: ['manage:comms.audience'],
  comms_delete_contact: ['manage:comms.audience'],
  comms_delete_template: ['manage:comms.audience'],
  comms_cleanup_orphan_contacts: ['manage:comms.audience'],
  comms_resubscribe_contact: ['manage:comms.audience'],
  comms_get_dashboard_link: ['read:comms'],
  comms_create_campaign: ['write:comms.content'],
  comms_update_campaign: ['write:comms.content'],
  comms_duplicate_campaign: ['write:comms.content'],
  comms_preflight_campaign: ['write:comms.content'],
  comms_send_test: ['write:comms.content'],
  comms_send_template_test: ['write:comms.content'],
  comms_set_campaign_recipient_values: ['write:comms.content'],
  comms_get_campaign_recipient_values: ['read:comms'],
  comms_delete_campaign: ['manage:comms.audience'],
  comms_schedule_campaign: ['send:comms.campaign'],
  comms_cancel_campaign: ['send:comms.campaign'],
  // M3-6: reporting reads.
  comms_get_campaign_report: ['read:comms'],
  comms_get_campaign_links: ['read:comms'],
  comms_get_campaign_timeline: ['read:comms'],
  comms_list_campaign_events: ['read:comms'],
  comms_get_analytics_overview: ['read:comms'],
  // M3-7
  comms_get_workspace_settings: ['read:comms'],
  comms_list_webhooks: ['read:comms'],
  comms_create_workspace: ['manage:comms.workspace'],
  comms_update_workspace: ['manage:comms.workspace'],
  comms_update_workspace_settings: ['manage:comms.workspace'],
  comms_add_sending_identity: ['manage:comms.workspace'],
  comms_update_webhook: ['manage:comms.webhooks'],
  comms_delete_webhook: ['manage:comms.webhooks'],
  comms_test_webhook: ['manage:comms.webhooks'],
};

/** `|| []`: a tool with no entry (signup's own tool) contributes no scopes rather than throwing. */
function scopesForTools(tools) {
  return [...new Set(tools.flatMap((t) => TOOL_SCOPES[t] || []))];
}

const SERVER_SLUGS = {
  main: 'motorical',
  transactional: 'motorical_transactional',
  analytics: 'motorical_analytics',
  domains: 'motorical_domains',
  sandbox: 'motorical_sandbox',
  webhooks: 'motorical_webhooks',
  motorBlocks: 'motorical_motor_blocks',
  communications: 'motorical_communications',
  signup: 'signup',
};

/** Every authenticated server, keyed by its canonical URI. signup is excluded — public, no token, never grantable. */
const RESOURCE_SCOPES = Object.fromEntries(
  Object.keys(SERVER_TOOLS)
    .filter((key) => key !== 'signup')
    .map((key) => [`${MCP_HOST}/v1/${SERVER_SLUGS[key]}/mcp`, scopesForTools(SERVER_TOOLS[key])])
);

module.exports = {
  MCP_HOST, SERVER_TOOLS, TOOL_SCOPES, scopesForTools, RESOURCE_SCOPES, ANY_GRANT_TOOLS, MAIN_BASE_TOOLS,
};
