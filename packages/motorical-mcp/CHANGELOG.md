# Changelog — @motorical/mcp

All notable changes to this project are documented here. Version numbers follow [Semantic Versioning](https://semver.org/).

## [1.31.0] — 2026-11-30

### Added

- `comms_set_campaign_recipient_values` and `comms_get_campaign_recipient_values` on the `communications` server (73 tools): give each person on a campaign draft their own `{{offer_code}}` and see who still lacks one. Counts only; a code is never shown back. No new permission. Needs the Comms Block change that adds `PUT/GET /campaigns/:id/recipient-values` deployed first.
- Requires `@motorical/scope-catalog` 0.20.0.

## [1.30.0] — 2026-11-28

### Added

- `motorical_get_daily_summary` takes `zeroFill: true` to return every day of the window, days with no sends as zero counts and `null` rates. Without it the answer is unchanged.
- Tool errors carry the API's `requestId` as their own field (it was only inside `details`). Quote it to support.

## [1.29.1] — 2026-11-28

### Fixed

- The server instructions told every agent that a successful send returns `202 Accepted`. It returns HTTP `200` with `acceptanceStatus: "queued"`; the text now says so (the warning that acceptance is not delivery is unchanged). The `motorical_wait_for_outcome` description no longer mentions 202 either. Text only: no tool, input or output changed.

## [1.29.0] — 2026-11-26

### Changed

- Twin tools now say what they are for in the first sentence and name each other: `motorical_list_motor_blocks` / `motorical_motor_block_list`, `motorical_domain_health` / `motorical_get_domain_health`, `motorical_get_rate_limits` / `motorical_get_account_rate_limits`, and `motorical_get_metrics` points to the daily summary and overview. No tool was renamed or removed.
- `motorical_list_motor_blocks` now also returns each block's `type` and `active` flag (additive; `id` and `name` are unchanged).
- Passing a Motor Block id to `motorical_domain_health`, or a domain id to `motorical_get_domain_health`, now fails with a hint naming the right tool. It never reroutes the call.
- The local server no longer lists `motorical_sandbox_allowlist_request` and `motorical_sandbox_allowlist_confirm` unless `MOTORICAL_JWT` is set (they need a dashboard session and always failed without one; `motorical_free_recipient_add` is the tool that works). With a JWT, all 55 tools are listed as before; without one, 53.

## [1.28.2] — 2026-11-25

### Changed

- Adds `mcpName` to `package.json` so the package can be listed in the official MCP Registry. No code or behavior change.

## [1.28.1] — 2026-11-25

### Changed

- Licensed under the MIT License (was "UNLICENSED"). A `LICENSE` file now ships in the package. No code or behavior change.

## [1.28.0] — 2026-11-05

### Added

- Every tool failure carries a stable `code`, a plain message with no route in it, and a recovery `hint`. When several Motor Blocks are granted and none was chosen, the error lists them as `candidates` (`id` and `name`). Codes that come from the server keep their exact spelling (`insufficient_scope`, `subscription_required`, `authorization_revoked`).
- `motorical_send_email` dry runs return `limits` (burst, hourly and daily: used, limit, remaining, reset) and `warnings` (stable codes such as `NO_TEXT_PART`, `SUBJECT_LONG`, `OVER_LIMIT`, `NEAR_LIMIT`, `THROTTLED`).
- `motorical_get_config` returns `effectiveLimits`: the lower of the configured limits and any throttle.
- `motorical_domain_health` and `motorical_get_domain_health` report `cacheAgeSeconds` and `nextAction` on a stale read, and say that `dmarc.policy` is not reported.

### Changed

- When the grant covers exactly one Motor Block and `motorBlockId` is omitted, that block is used. Before, the request path contained `undefined`.
- Tool descriptions are about 30% shorter: scope text is ids only (see `motorical_whoami` for what a scope allows), HTTP routes are removed, and `motorical_send_email` keeps its field detail in the `cc` and `attachments` field descriptions.
- Delivery rate is counted over finalized recipients only, so messages still in flight no longer lower it.
- Descriptions of the Motor Block listing tools, `motorical_send_email` (sandbox-only advice) and `comms_get_readiness` (plans fallback) say more plainly what each is for.

### Compatibility

- The error object gains `code`. A client that matched error text should match `code` instead.

## [1.27.0] — 2026-11-04

### Added

- `comms_send_template_test`: send one test copy of a template to the account owner, without needing a campaign (needs the marketing Motor Block it would send from; dry run first).
- `comms_delete_template` and `comms_delete_campaign` (permission `manage:comms.audience`, dry run first). A template used by a campaign is refused; a scheduled or sending campaign must be cancelled first; a deleted campaign goes to the recycle bin.
- `comms_delete_contact` dry run now says what would be lost (lists, campaign events that lose their link, consent records).

### Changed

- The starter footer no longer claims "you subscribed": it uses the reason you give, the brand kit footer text, or a neutral line, and warns when it fell back to the neutral line (`footer_reason_default`).
- `comms_send_test` says where the links in a test copy point (placeholders to motorical.com).
- `comms_get_campaign_report` returns open figures as null, with a note, when open tracking is off.

## [1.26.1] — 2026-11-04

### Fixed

- Audience filters: a bare `date_to` or `last_activity_to` (such as 2026-11-04) now includes that whole day. A one-day range used to return nobody. Search, summary and a filtered list report `as_of` (when the count was read) and `interpreted` (the date range in plain words).

## [1.26.0] — 2026-11-04

### Added

- `comms_search_audience` and `comms_audience_summary`: search and count every contact in the workspace (domain, status, campaign, import batch, dates, on no list, not on these lists), addresses masked.
- `comms_suppression_info`: is one address on the account-wide suppression list, why and since when.
- `comms_derive_list` accepts `operation: "filter"` with the same filter. `comms_find_contact` also returns which lists the person is on.

### Changed

- An import result reports warnings (a value that looks like a spreadsheet formula is dropped), name conflicts (names masked) and the reason a suppressed row was skipped.
- List cards no longer show the legacy `contact_count` and `suppressed_count` next to `member_count` and `suppressed_active_count`.

## [1.25.0] — 2026-11-05

### Added

- A default workspace for the connection. When the person has several workspaces, the approval screen asks which one is the default; the Communications tools then use it when no workspace is named (and say "Working in"). Actions that cannot be undone or that reach people (delete a list or contact, clean up, undo an import, opt someone back in, schedule, cancel, delete a webhook) still need the workspace named: with several workspaces they ask instead of using the saved default. With one workspace nothing changes and nothing is asked.

## [1.24.0] — 2026-11-04

### Added

- Full list manipulation in the hosted `communications` server: archive and restore a list, list and undo imports (imports now report a `batchId`), add up to 200 suppressions at once, delete a list
  (a dry run shows both answers to "also delete the people on no other list?"; the real call needs the person's answer), clean up people on no list, delete a contact, opt a contact back in,
  and `comms_get_dashboard_link` for what stays in the dashboard (large files, export). Deleting needs the new `manage:comms.audience` permission, is dry-run by default, and never erases people
  who unsubscribed, bounced or are suppressed. `comms_list_lists` gains `archived`. Needs `@motorical/scope-catalog` 0.17.0.

## [1.23.1] — 2026-11-04

### Changed

- Upgraded `zod` to 4 (clears the high-severity memory-exhaustion advisory GHSA-mrhx-c7xc-m3w5). `openOutputSchema` was ported to the zod 4 API; the advertised tool surface is unchanged. Stricter than before: `uuid` inputs must be RFC 4122 UUIDs (the platform only issues v4).

## [1.23.0] — 2026-11-04

### Added

- **The front door.** `main` (`https://mcp.motorical.com/v1/motorical/mcp`, unchanged URL and audience) also serves the Communications tools. Per-tool routing is as before: backend tools mint a
  backend delegation, `comms_*` tools a Comms Block delegation with its own audience; the inbound token is never forwarded. Its first consent adds only `read:comms`.
- `main` lists every tool. A tool the connection lacks permission for stays listed, marked `[Needs permission: <scope>. ...]` (generated from `TOOL_SCOPES`), and calling it answers 403 naming the
  scope, where to add it and what to do afterwards. The narrow servers keep hiding such tools.
- Communications results name the workspace they used (`workingIn`: "Working in: ...").
- Tests that fail on any tool without a title and a read-only or destructive hint.

### Changed

- Requires `@motorical/scope-catalog` 0.16.0.
- `motorical_whoami` describes the new `account.billing` block (price, renewal, cancellation, usage against the plan cap, payment status; never invoices or card details).

## [1.22.0] — 2026-10-22

### Changed

- `motorical_get_onboarding_state` needs the `read:domains` scope and is on the domains server (and `main`), no longer on the analytics server.
  The route behind it needs `config.read`, which `read:analytics` does not carry, so a connection holding only `read:analytics` was shown the
  tool and got `403 missing_scope`. The tool is for connections that can read domains; one that cannot no longer sees it.
- Requires `@motorical/scope-catalog` 0.7.0.

## [1.21.0] — 2026-10-22

### Changed

- `motorical_whoami` can be called by any OAuth connection, whatever scopes it holds, and every authenticated hosted server now lists it
  (it needs no scope). Before, it was listed under `read:analytics` while the API route behind it needed `config.read`, so a
  connection holding only `read:analytics` saw the tool and got `403 missing_scope`, and a connection with only another scope never
  saw it. The tool stays visible after the sandbox phase ends. Over the local server with an API key the route still needs `config.read`.
- Requires `@motorical/scope-catalog` 0.6.0.

## [1.20.0] — 2026-10-22

### Changed

- The tools that return a "score" now say which one it is. `motorical_get_reputation` (and the `reputation` block of `motorical_get_overview`) returns the
  **delivery reputation score** and labels it: `kind` (`delivery_reputation_score`), `basis` (what it is computed from and over how many days),
  `formula` and `notTheSameAs`. It is not the dashboard Health score (a different formula over the timeframe chosen in the dashboard), not the
  internal score behind automatic throttling, and not domain health (SPF, DKIM, DMARC), so the numbers differ by design. The numeric `score`,
  `windowDays`, `totals` and `rates` are unchanged.
- `motorical_get_domain_health` says it is a set-up status, not a score, and is separate from the reputation score.

## [1.19.0] — 2026-10-22

### Changed

- `motorical_get_error_codes` now explains each code specifically instead of "check provider rate limits": every row carries `cause` (the platform
  bounce bucket), `retryable`, `suggestedAction` (`none`, `retry`, `remove`, `investigate`), `codeForm` (`basic`, `enhanced`, `bucket`) and `lookup`
  (`{ smtpCode }` for `motorical_get_logs`, to list the messages behind the row). The hint names the real cause for the codes that occur: greylisting
  for `451`/`4.7.1`, a temporary DNS failure for `4.4.3`, Microsoft throttling for `4.7.500`, an address that does not exist for `5.1.1`, the several
  meanings of `5.7.1` and `5.4.1`, SPF/DKIM/DMARC for `5.7.23`/`5.7.26`, and so on. Enhanced codes such as `5.7.1` used to be cut to `5.7` and fell
  through to the generic "Permanent failure".
- The counts now come from the same rows `motorical_get_logs` searches (recipient outcomes), so a count equals the number of rows
  `smtpCode=<code>` returns. Before, the tool counted per message in a table that only held the crude `400` and `500` buckets, so enhanced
  codes never appeared. The old fields (`code`, `count`, `sampleStatus`, `category`, `label`, `hint`) are unchanged.

## [1.18.0] — 2026-10-22

### Added

- `motorical_get_logs` accepts `smtpCode`: an exact code (`550`, `5.7.1`), a class (`5xx`, `4xx`), an enhanced group (`5.7.x`) or a
  comma-separated list of up to ten. The stored code is what the receiving server reported, in either the basic or the enhanced form,
  so the old exact `code:` term missed most bounces (`code:550` found nothing when the bounce was stored as `5.7.1`) and an agent could
  not ask for "all policy blocks" or "all permanent failures". The `code:` term in `query` now takes the same forms. An invalid value is
  a 400 `invalid_smtp_code` that says what is accepted, instead of an empty result.
- The `query` description now lists every term the search understands: `recipient:`, `domain:`, `code:`, `id:`.

## [1.17.0] — 2026-10-22

### Added

- `motorical_send_email` accepts `headers`: an object of extra email headers, at most 20, names are letters, digits and hyphens, no line
  breaks in values. Use it to thread a reply (`In-Reply-To` and `References`), to add `List-Unsubscribe` (and `List-Unsubscribe-Post`) or
  your own `X-` headers. The API always accepted them; the tool silently dropped the field because it was not in its schema, so an agent
  could not thread a reply. The platform keeps its deny list (From, Sender, Return-Path, To, Cc, Bcc, Subject, Date, Message-ID, Content-*,
  the DKIM and authentication headers, X-Motorical-*): those answer 400 `DISALLOWED_HEADERS` and send nothing. No new tool, no new scope.

## [1.16.0] — 2026-10-22

### Added

- `motorical_send_email` accepts `attachments` for SMALL files: a list of `{ filename, content (base64), contentType?, contentId?, disposition? }`,
  at most 5 files and about 500 KB in total, because the bytes travel through the conversation. An inline image takes a `contentId` and
  `disposition: "inline"`. The shape is checked before any request; the plan (count, size, total, types), the malware and content scan
  decide in the gateway exactly as over SMTP, and the refusals (`attachment_too_large`, `attachments_total_too_large`,
  `too_many_attachments`, `attachment_type_not_allowed`, `content_policy_rejected`) name the plan and the limit. A `dryRun` returns
  `data.attachments` (filename and decoded size) and `data.attachmentBytes`; it runs the plan check but not the scan.
  Rolling out per Motor Block like `cc`/`bcc`: where not enabled the backend answers 422 `feature_not_enabled` and sends nothing.
  No new tool and no new scope. Larger files still go over SMTP.

## [1.15.0] — 2026-10-21

### Added

- `motorical_send_email` accepts `cc`, `bcc` (a string or a list each) and `replyTo`, and returns them in `data` together with `data.skipped`
  (recipients not sent to; today a suppressed address). `to`, `cc` and `bcc` together take at most 50 recipients. The backend rolls the fields
  out per Motor Block: where they are not enabled yet it answers 422 `feature_not_enabled` and sends nothing, and the tool description says so.
  No new tool and no new scope: the existing send permission covers them.

## [1.12.2] — 2026-10-14

### Fixed

- Permissions added in the dashboard now reach the agent at its next tool listing, not an hour later. A live ChatGPT run showed the gap:
  after the person pressed Allow, the client reused its unexpired access token (and its cached list), so no new tools appeared even in a new
  chat. `tools/list` now also compares the token with the grant row; when the grant holds more, it answers 401 `invalid_token`, the client
  refreshes (the refresh reads the grant row) and the new list includes the new tools. A failed or equal comparison never blocks the list.
- The onboarding hints, instructions and docs say the tools appear the next time the list is loaded (new chat or refresh the connector).

## [1.12.1] — 2026-10-14

### Changed

- The main server's instructions, the onboarding state's `next_level.more_permissions` and the hosted docs now tell an agent how a person adds
  webhooks or Motor Block management to the connection it already has: Settings, API, Connected AI Agents (live in the dashboard), or the link
  `https://motorical.com/settings/api-access?add=webhooks` / `?add=motor-blocks`. The agent's tools appear after its access refreshes, with no
  reconnect; the dedicated server stays the alternative.

## [1.12.0] — 2026-10-14

### Changed

- The tool list now shows only what the connection can use. `tools/list` is filtered by the access token's granted scopes (implied scopes
  counted, so `manage:domains` still covers `read:domains`), on both transports; the native list is marked `cacheScope: private`.
  A sandbox grant no longer sees webhook or Motor Block tools, so an agent is not offered tools it cannot call. Calling a hidden tool
  still answers 403 `insufficient_scope`, and a full grant still sees everything. The per-tool "Insufficient scope" note added in 1.11.7
  is gone (those tools are no longer listed to grants without the scope); the main server's instructions say so instead.
- Silent recovery after a permission is added in the dashboard. When a call fails for a scope the token lacks, the server asks the
  backend for the grant's current scopes (`GET /api/public/v1/account/grant`); if the grant now covers the tool it answers 401
  `invalid_token` instead of 403, which every client handles by refreshing its token (the refresh reads the grant row). A failed or
  negative lookup never changes the 403.
- `motorical_get_onboarding_state` (backend): while in the sandbox it returns `next_level` (plan, domain, convert with `who` and `done`,
  plus where to connect the dedicated servers) and `sandboxMotorBlockId`.

## [1.11.7] — 2026-10-14

### Changed

- Honest recovery for clients that cannot step up. A live ChatGPT/Codex run showed its client turns the 403 `insufficient_scope` into an
  opaque "Insufficient scope" transport error and never asks for the missing permission, so the 1.11.5 promise ("ask for their own scope the
  first time they are used") was false for it. Every tool outside the first sign-in (webhooks, Motor Block management) now says in its
  description, which every client shows the model: do not retry; tell the person to also connect the dedicated server (named, with its URL)
  or to reconnect and approve the extra permission. The main server's instructions and the hosted docs say the same.
- `motorical_send_email`: the sender description now names the Motorical-owned sandbox domain as allowed (it said only "a domain you own").
- `motorical_get_onboarding_state`: the `no_domain` blocker's `detail` points at `choose`/`options` and says the sandbox is the right start
  for someone with no domain who is only trying things (`next_action` itself is unchanged).

## [1.11.6] — 2026-10-14

### Changed

- The main hosted server now advertises only its five trial scopes in its protected-resource metadata (`scopes_supported`). A live
  ChatGPT/Codex sign-in showed that client ignores the 401 challenge's `scope` and requests everything listed, so 1.11.5's narrow
  challenge alone still produced a nine-scope consent. Webhook and Motor Block tools are unchanged and still reachable: the first call
  answers 403 `insufficient_scope` and the client asks for just that scope. The narrow servers still list their own scopes.

## [1.11.5] — 2026-10-14

### Changed

- Shorter first consent. The main hosted server's 401 challenge now names a trial scope set (`send:transactional`, `read:analytics`,
  `manage:domains`, `manage:sandbox`, `manage:recipients`), so a new person approves five permissions instead of nine. Webhook and
  Motor Block tools are unchanged; the first call to one answers 403 `insufficient_scope` and the client asks for just that scope
  (the step-up from 1.11.3). `scopes_supported` is unchanged, and the narrow servers are unaffected. Existing grants keep what they have.

## [1.11.4] — 2026-10-14

### Changed

- One way to connect, said the same everywhere. `ai.md`, `ai-mcp.md`, `ai-mcp-hosted.md`, `agents.md`, `llms.txt`, this README and the
  journeys now give the same hosted-MCP steps (`claude mcp add --transport http motorical <url>` in a terminal, then `/mcp` and
  Authenticate in the session; a custom connector in Claude Desktop or Claude.ai) and the same "pick your route" table by intent. They no
  longer say to authenticate a second time: consent resumes by itself after sign-up and MFA (MFA is required and cannot be skipped).
  The docs gate fails a page that omits the canonical connect command or brings back the old wording.
- `motorical_send_email`: a real send's message no longer starts with a check mark. It says "Accepted for delivery, not delivered
  yet", and the response carries `messageId` next to `nextAction.args.taskId`, with the description saying which tool takes which. The
  description no longer says OAuth tokens cannot be used: over the hosted server the grant authorizes the send and no key is needed.
- `motorical_sandbox_status` reports `outboundLocked: null` (and no `allowlistOnly`) before any sandbox exists, instead of a `true`
  that read as "you are locked".
- The sandbox-provision message says a real send to your own address needs no plan; subscribe only to reach other recipients.
- Every server's instructions, and `motorical_web_handoff`, tell the agent to give the person links as short markdown links with a
  plain label, never a bare long URL.

## [1.11.3] — 2026-10-13

### Changed

- The agent hub, `motorical_signup_handoff` and the `signup` server instructions now say who the `signup` server is for:
  apps that implement an OAuth client (hosts, embedded agent apps), which can supply the client id, registered redirect
  URI, PKCE challenge and resource it needs. A person using Claude Code, Claude Desktop or another chat client with no
  account connects the main `motorical` server and authenticates: the browser opens the sign-in page, they create the
  account there, set up MFA (required for the API and OAuth connection), then authenticate again to reach consent. The
  hub marks which route is for which persona, and `ai.md`, `ai-mcp.md`, `ai-mcp-hosted.md`, `llms-full.txt` and the
  sandbox onboarding journey follow.
- The `manage:sandbox` scope text (via `@motorical/scope-catalog` 0.3.1) now says plainly that allowlisting by 6-digit
  code is dashboard-only and not available over OAuth, and points at `manage:recipients`.
- Dependency security fixes from `npm audit fix` (semver-compatible, `package.json` ranges unchanged apart from the
  catalogue pin): `proxy-addr`, `@modelcontextprotocol/sdk`, `fast-uri`, `hono`, `ip-address`, `qs` and friends.
  `npm audit --audit-level=high` reports 0.

### Added

- The hosted (native) path now advertises `resources` on every server and serves the public docs resources
  (`motorical://docs/llms.txt`, `llms-full.txt`, `openapi.json`, `agents-hub`, `agents-playbook`) on every server,
  matching the legacy path and the hub pointer every server's instructions carry. The account-state resources and
  templates stay analytics-only. `llms-full.txt` is new as a resource on both paths.
- Insufficient-scope step-up: a `tools/call` refused only because the token lacks the tool's scope now answers HTTP 403
  with `WWW-Authenticate: Bearer error="insufficient_scope", scope="...", resource_metadata="..."`, so a client can
  request the missing scope instead of reusing a grant that predates it. The JSON-RPC body keeps the explanation.
- `motorical_get_onboarding_state` for an account whose only domain is a Motorical-owned sandbox domain: stage
  `sandbox` (ready to send per account capacity), no false domain blocker, and an additive `later_steps` list (add a
  domain, subscribe) for converting later.

### Fixed

- A sandbox-domain-only account no longer reads `domain_pending_verification` with a blocker to add a domain.
- The `signup` server was routed to by the hub for chat agents that cannot supply its OAuth client values.
- `resources/read` of `motorical://docs/agents-hub` (told to every agent by the server instructions) failed with
  -32602 on every hosted server except analytics.

## [1.11.2] — 2026-10-13

### Changed

- `motorical_free_recipient_add` now returns the address and its status (`data.recipient`), and its description says a
  person must still click the emailed link.
- `motorical_send_email` explains that real sandbox sends go only to the effective allowlist, how to unlock a
  recipient, and that `motorical_wait_for_outcome` takes the `taskId` from `nextAction`, which is not the message id.
- `motorical_sandbox_status` adds `allowlistOnly` and says `outboundLocked: true` means allowlist-only, not send-nothing.
- `motorical_free_recipient_list` adds `limitsNote` (the caps are the Free-plan caps for non-sandbox Motor Blocks).
- Docs state which host serves the HTTP Send API, the Public API and the dashboard/auth API, and the `dryRun`
  defaults of `POST /v1/send` and `motorical_send_email`.
- The sandbox onboarding journey explains how to read delivery status with a minted read token.
- `motorical_web_handoff` notes that the link is short-lived and what to do when it has expired.

## [1.11.1] — 2026-10-13

### Changed

- Sandbox recipient refusals now name the `manage:recipients` scope and the re-approval step (remove and re-add the
  connection when `missing_scope` is returned).
- `motorical_sandbox_allowlist_request` and `motorical_sandbox_allowlist_confirm` now lead with their OAuth
  limitation and point at `motorical_free_recipient_add`.
- A `dryRun` on a sandbox block now reports `sandboxPreview` (recipients a real send would refuse).
- `motorical_send_email` explains which `from` address to use.
- `motorical_get_onboarding_state` adds `hints` and `sendFrom` for a sandbox account.
- `motorical_sandbox_status` adds `allowlistNote`.

## [1.11.0] — 2026-10-13

### Added

- Three Free-recipient tools: `motorical_free_recipient_add`, `motorical_free_recipient_list` and
  `motorical_free_recipient_remove`. Hosted (OAuth) server only, behind the new scope `manage:recipients`.
  Adding a recipient is request-only: the recipient confirms by clicking the link in the emailed message. An
  authorization granted before this scope existed must be re-approved to include it.

### Changed

- Tool descriptions and server instructions now describe both onboarding paths and the points where a human
  must act.
- Sending to a sandbox recipient that is not permitted is now refused with `sandbox_outbound_locked` or
  `sandbox_recipient_denied` instead of being redirected.
- `motorical_get_onboarding_state` now returns `path`, `options`, `choose` and `humanRequired`.
- Clearer errors when a grant covers no Motor Block.
- Depends on `@motorical/scope-catalog` `^0.3.0`.

## [1.10.2] — 2026-09-25

### Changed

- No code change. First release published through the hardened two-job workflow in `motorical-packages`
  (verify job with no publish credential; the publish job holds the OIDC token, installs no dependencies and
  publishes the exact tarball verify built). Released as its own version so the token exchange and provenance
  signing from a tarball path are exercised at a version that is not yet on npm.

## [1.10.1] — 2026-09-25

### Fixed

- Every tool's advertised `outputSchema` is now OPEN at every level (`additionalProperties` allowed), on both
  the native (2026-07-28) and legacy (2025-11-25) paths. Until now the SDK's `objectFromShape` advertised the
  TOP-LEVEL object of every output schema as closed (`additionalProperties:false`); 1.9.3 opened only the
  nested `data` objects of the Motor Block tools. A strict client validates the advertised JSON Schema, so any
  field the backend adds later (a new `nextAction`, `recipientSummary`, …) would have made a SUCCESSFUL call
  look like an error, and an agent might then retry and duplicate the action. Declared fields keep their types,
  required-ness, nullability and descriptions; only unknown fields are newly allowed. One choke point
  (`src/openOutputSchema.js`) applies it to every schema-bearing tool, so a new tool is safe by construction.

### Added

- `test/strictClientOutputSchemas.test.js`: a generic gate over every server's `tools/list` proving (per tool)
  no closed object in the advertised schema, its recorded real-response sample validates under Ajv (a strict
  client), the same sample with an unknown field injected at every object level still validates, and the
  legacy and native paths advertise identical schemas.

## [1.10.0] — 2026-09-24

### Added

- Every scoped server now has its own instructions, not just four of eight: `main`, `transactional`,
  `motorBlocks`, and `signup` used to fall through to the two-sentence generic fallback (the
  agent-ready-docs-and-positioning design's own audit named this gap). Every server's instructions now
  also point at the new `motorical://docs/agents-hub` resource for the full route chooser and rulebook.
- Two new resources, registered the same unconditional-on-every-server way as the existing
  `motorical://docs/llms.txt`/`openapi.json`: `motorical://docs/agents-hub` (the Agent Hub, text/markdown)
  and `motorical://docs/agents-playbook` (its machine twin, application/json) — both fetched live from
  docs.motorical.com, not duplicated in this package.
- `GET /` on the hosted server now answers with a landing page (every server, its transport URL, scopes,
  tool count) instead of 404 — generated per request from this process's own running registry, so it
  cannot go stale relative to what `/v1/:slug/mcp` actually serves.
- `GET /v1/:slug` (no `/mcp` suffix — deliberately a different path from the transport endpoint, whose own
  GET keeps its existing 405) now answers with a per-server card: scopes, full tool list, and whether the
  server needs auth.

## [1.9.4] — 2026-09-24

### Fixed

- Confirmation-gated tools (`change_type`, `assign_domain`, `deactivate`, `delete`, `webhook_delete`, `domain_verify`, `sandbox_convert`) still could not complete on a Claude client after 1.9.3. 1.9.3 gated its fallback on the client not declaring `elicitation`; the hosted server log then showed the Claude client declares `elicitation` and `roots` yet still cannot complete a native `input_required` reply (its `elicitation` is the older server-initiated form, so no declared capability reliably means "can answer `input_required`"). **`confirm: true` is now honored for every client**, the trust level every pre-2026 client already had; the backend still enforces its own preconditions (for example a block must be deactivated before it can be deleted). Without `confirm: true` the bound `input_required` form is unchanged, and the same reply now also carries a plain-text `confirmation_required` explanation (with `isError`), so a client that cannot answer the form shows the model instructions instead of a cryptic "did not return structured content" error. Supersedes 1.9.3's capability gate. Test: `mrtrClientFallback.test.js`.

## [1.9.3] — 2026-09-24

### Fixed

- A **successful** `motorical_motor_block_create` reached a strict client as "Structured content does not match the tool's output schema: data must NOT have additional properties", even though the block had been created. The advertised output schemas for the nine Motor Block tools were closed objects that omitted fields the backend really returns (`limits`, `credentialsNote`, `nextAction` on create; `nextAction` on deactivate and delete; `report`, `errorMessage`, `updatedAt` and others on deletion status). A strict client validates the advertised JSON Schema; the server's own zod validation ignores unknown keys, so no server-side test caught it. The schemas now declare the real fields and are open, so a new field can no longer turn a successful call into a client error. Found by the first real Motor Block lifecycle run through a Claude client; new test `motorBlockRealResponses.test.js` validates realistic backend bodies against each tool's advertised schema.
- Confirmation-gated tools (`change_type`, `assign_domain`, `deactivate`, `delete`, `webhook_delete`, `domain_verify`, `sandbox_convert`) could **never complete** on a client that does not implement the 2026-07-28 confirmation form: the native path ignored `confirm: true` and always replied `input_required`, which such a client reports as "did not return structured content". A client that declares its capabilities without `elicitation` now gets the plain route: without `confirm: true` the call returns a normal, actionable refusal (`confirmation_required`, "ask the user, then call again with confirm: true"); with it the action runs. A client that declares `elicitation`, or sends no capabilities, keeps the bound confirmation form, and a pre-filled `confirm: true` cannot bypass it. New test `mrtrClientFallback.test.js`.

### Changed

- The hosted server now logs the declared client capability **keys** (never values) whenever it answers `input_required` or falls back, to learn what real clients send.

## [1.9.2] — 2026-09-24

### Changed

- `motorical_web_handoff`'s description no longer says "CLI→browser": `@motorical/cli` is retired. The README no longer mentions the CLI's `--from-name` flag. No behavior change.

## [1.9.1] — 2026-09-24

### Fixed

- Hosted (protocol revision 2026-07-28) `tools/call` refusals — an input-validation failure such as a too-short `name` or a non-UUID `jobId`, and an output-validation failure — were returned without `resultType` and rejected by strict clients as "missing required resultType", so an agent never saw why its call was refused. They now carry `resultType: "complete"` with `isError: true`. Present since 1.2.x on every tool; found by the first real agent run against the Motor Blocks server. The legacy (2025-11-25) response is unchanged.

### Changed

- `motorical_motor_block_create` now says where a `domainId` comes from (`motorical_domain_list` on the Domains server, and how to add and verify one when the account has none).

## [1.9.0] — 2026-09-24

### Added

- Added nine production Motor Block lifecycle tools: list, create, rename, change type, assign domain, deactivate, reactivate, permanently delete, and deletion-status polling.
- Added the least-privilege `motorical_motor_blocks` hosted server and `manage:motor-blocks` scope.
- Added argument-bound MRTR confirmation for type changes, domain assignment, deactivation, permanent deletion, and sandbox conversion.

### Changed

- Explicit Motor Block ids are authorized from the backend's live grant state instead of the access token's frozen block list. Newly created blocks therefore work immediately without a token refresh.
- Sandbox conversion accepts a production name and type and clearly reports the SMTP username transition. Local stdio updates only implicit cached block/username/default-From metadata; hosted OAuth still exposes no credential secret.
- Ordinary rename is display-only. It never changes the SMTP username or other credential material.

### Security

- Permanent deletion is asynchronous, explicitly distinguishes history deletion, and requires confirmation bound to the exact arguments shown to the user.
- Hosted create responses and idempotency replays remain credential-redacted.

## [1.8.0] — 2026-09-23

### Added

- **Every tool with a required OAuth scope now states it in its own description.** Previously, an agent could only learn "this tool needs `manage:sandbox`" by calling it and parsing a 403. Descriptions are generated from the new shared `@motorical/scope-catalog` package, not hand-typed, so a future tool can't ship without this text.
- **`motorical_sandbox_allowlist_request`/`motorical_sandbox_allowlist_confirm`'s descriptions now also state they need a dashboard session, not just the scope.** Holding `manage:sandbox` alone does not make these two callable over OAuth/Delegation — unlike the other three sandbox tools (status/provision/convert), which do work over OAuth.

### Fixed

- **`instructions.js`'s sandbox guidance was stale.** It told agents "Sandbox tools need a dashboard session and are unavailable over OAuth" — true before 2026-09-08, when three of the five sandbox tools were unblocked over Delegation, and never updated since. Now states accurately which tools work over OAuth and which don't.

### Changed

- **Internal refactor: scope/tool metadata now lives in `@motorical/scope-catalog`.** `servers.js`'s `TOOL_SCOPES`, per-server tool lists, and `MCP_HOST`, plus `resourceAuth.js`'s "manage implies read" map, are now sourced from that shared package instead of declared locally — no behavior change from this refactor alone; it's what makes the previous two entries possible without a second hand-maintained copy of the same data.

## [1.7.0] — 2026-09-22

### Changed

- **Sandbox credentials are no longer returned over hosted OAuth.** `motorical_sandbox_provision`, when called under an OAuth/Delegation grant, never returns the raw `mk_live_` key or SMTP password — the response now carries `credentialsAvailable: false` plus a `credentialsNote` instead. The new Motor Block is still added to the calling grant's authorization, but a token minted before provisioning does not observe that until it is refreshed (`motorBlockIds` claims are frozen at mint time) — a send against the new block may briefly fail with "Motor block is not covered by this authorization" until then. Credentials for a converted, production Motor Block are reachable only via a dashboard link, never inline. **Local stdio (`@motorical/mcp`, dashboard-JWT auth) is unaffected** — it still returns credentials directly on provision, since it runs as the customer's own process on their own infrastructure.

- **`motorical_sandbox_convert` gains a `credentialsLocation` field over OAuth.** When called under an OAuth/Delegation grant, the response now includes `credentialsLocation`, a dashboard URL where the converted Motor Block's credential can be viewed or regenerated. This endpoint has never returned a raw credential value on any path, over OAuth or locally — only this pointer to where a human can retrieve one.

- **New `activeAuthMethod` field on `motorical_get_config` and `motorical_sandbox_convert`.** Both now report the target Motor Block's configured authentication method — `"Password"`, `"API Key"`, `"OAuth 2.0"`, or `"mTLS"` — read-only; changing it remains dashboard-only and is not exposed over MCP.

## [1.6.0] — 2026-09-07

### Added

- **New unauthenticated resource server: `signup`**, at `https://mcp.motorical.com/v1/signup/mcp`. It is the one MCP server that takes no bearer token at all — it exists so an agent whose human has no Motorical account yet has somewhere to start. It is deliberately *not* registered as an OAuth resource server, so no token can be minted for it and none is needed. It exposes exactly one tool.

- **New tool: `motorical_signup_handoff`** (on the `signup` server only; not on the core authenticated servers). Bridges a human with no account onto the calling OAuth client.
  - First call takes the agent's OAuth parameters: `clientId` (its CIMD `https://` client_id), `redirectUri` (one of that client's registered redirect URIs), `resource` (the RFC 8707 canonical URI of the server it ultimately wants a token for), `codeChallenge`, and `codeChallengeMethod` (always `'S256'`). `scope` and `state` are optional. It returns `{ status: 'awaiting_browser', url, continuationToken }` — a one-time URL for the human to open, which runs signup and then the normal OAuth consent screen for that client in the same browser visit.
  - Later calls pass `continuationToken` on its own to check progress. Still `{ status: 'awaiting_browser', ... }` until the account is verified *and* has a password set, then `{ status: 'ready' }`. An unknown or expired `continuationToken` is an error (HTTP 404), not a perpetual `awaiting_browser`.
  - **No credential of any kind is ever returned by this tool.** It hands back a URL and an opaque continuation token; the human's browser does the rest.
  - Annotated `idempotentHint: false`: a call with no `continuationToken` mints a fresh handoff record every time, so a host must not auto-retry it.

- **PII honesty fields on masked outputs** — `pii_masked` (boolean) and `pii_unmask_path` (string, `null` when nothing is masked) are now declared in the output schemas of `motorical_get_message`, `motorical_get_message_events`, and `motorical_wait_for_outcome`. They are forwarded verbatim from the Public API. Previously a recipient address came back as `a***@x.com` with nothing saying whether it had been masked or what to do about it. `motorical_send_email` is unchanged — it does not return recipient PII.

- **Unmasking is not available over OAuth. At all.** This is a channel limitation, not a scope you can ask for: the `logs.pii` public scope is unreachable from every MCP grant scope (it is stripped in the token mint and is absent from the grantable-scope list), so no amount of consent, re-authorization, or scope escalation produces an OAuth or MCP token that can unmask. `pii_unmask_path` says so in those words for an OAuth caller, and names the dashboard or a local `@motorical/mcp` install running on a dashboard session as the only paths that can. For the other public-token families it says something different and equally specific — pass `includePII=true` if the token already holds `logs.pii`, or use a token that includes that scope if it does not.

### Changed

- **Sandbox tools now work over OAuth delegation.** `motorical_sandbox_status`, `motorical_sandbox_provision`, and `motorical_sandbox_convert` are callable from an OAuth grant holding `manage:sandbox`, against new account-scoped Public API routes. They previously refused every OAuth call with "not available over an OAuth authorization" while still advertising the scope — the capability was declared but inert. `motorical_sandbox_allowlist_request` and `motorical_sandbox_allowlist_confirm` remain dashboard-session-only.

- **Breaking: `manage:sandbox` maps to a different Public API scope.** It previously mapped to `config.read` — a read-only scope standing in for a set of write operations — and now maps to `sandbox.manage`. Two consequences for anyone already holding a `manage:sandbox` grant: sandbox operations that used to fail now execute for real (they create a live sandbox domain, DKIM keypair, DNS records, and Motor Block), and a grant that held `manage:sandbox` *alone* no longer carries `config.read` with it. Review your grants if you hold this scope.

- **`motorical_get_onboarding_state` names a fix at the sandbox stage instead of nothing.** An account whose only Motor Block is a sandbox used to get `next_action: null` with no blocker. It now reports a `not_production_yet` blocker — "Sandbox works; production sending needs the sandbox converted onto a verified domain, which requires an active paid plan" — whose fix names `motorical_sandbox_convert` with the verified domain's id. The blocker deliberately does not claim the account lacks a subscription: this code path never checks for one (the authoritative check lives in the convert operation itself), and an already-paying account that simply has not converted yet reaches it too.

### Internal

- Sandbox delegation reuses the existing audience-bound token verification and the `Delegation` assertion path; no new credential requirements.

- `pii_masked` is derived from the same `includePII` boolean that gates the response, so the flag cannot disagree with what was actually masked. `pii_unmask_path` is computed per caller from that caller's own scopes and token family rather than being a single constant string.

## [1.5.0] — 2026-08-30

### Changed

- Breaking: `motorical_webhook_delete` and `motorical_domain_verify` now require explicit confirmation (`confirmRealAction: true`) before executing. This prevents accidental deletions and verification rewrites. The confirmation is gated by MRTR (mutual request transport review) to ensure the user intends the action.

### Added

- Structured 429 (rate-limit) responses on `motorical_send_email` — when rate-limited, the tool returns `{status: 'rate_limited', retryAfter: number}` (seconds), not just an error message.

- `motorical_get_onboarding_state` — inspect account setup progress and required next steps for new Motorical customers.

- Read-only scopes: `read:webhooks`, `read:domains` — implied expansion of `read:email` to include webhook and domain inspection without write privileges.

## [1.4.0] — 2026-08-20

### Added

- Idempotency keys on write operations: `motorical_domain_add`, `motorical_webhook_create`, `motorical_webhook_update` all accept optional `idempotencyKey` to safely retry without duplicating resources.

### Changed

- Scope consolidation: `read:email` now implies `read:webhooks` and `read:domains`, reducing permission complexity for auditing and monitoring use cases.

## [1.3.0] — 2026-08-10

### Changed

- Native MCP 1.30.0+ support — bumped SDK floor to `@modelcontextprotocol/sdk@^1.30.0` for stable deep imports and verified Sigstore provenance on published packages.

### Internal

- Switched to `@modelcontextprotocol/sdk`'s native `toJsonSchemaCompat` converter; removed hand-rolled schema converter.

## [1.2.1] — 2026-07-28

### Added

- OAuth 2.1 login flow for local CLI: `motorical-mcp login` opens a browser, user approves scopes on Motorical's consent screen, grant is stored locally at `~/.motorical/mcp-credentials.json` (owner-only, 0600). Refresh tokens rotate on every use; access tokens refresh silently.

- Credentials file now takes precedence over environment variables when both are available.

- Per-agent audience binding and RFC 9207 issuer checking on OAuth callbacks.

## [1.2.0] — 2026-07-15

### Added

- Streamable HTTP transport entrypoint (`src/serve.js`) for hosting the MCP server over HTTP with RFC 9728 metadata support.

- Audience-bound token verification for OAuth tokens — tokens are bound to a specific agent/service to prevent token reuse across different callers.

- Step-up scope challenges on protected operations.

## [1.1.3] — 2026-07-02

### Fixed

- Sandbox tools `sandbox_provision` and `sandbox_convert` now steer toward correct subsequent operations and clearly distinguish provisioning from conversion stages.

- `motorical_sandbox_status` now correctly reads and reports sandbox state across transitions.

## [1.1.2] — 2026-07-01

### Fixed

- `motorical_domain_list` scope correction — reverted from `manage:domains` to `read:domains` (was overprivileged).

- `motorical_sandbox_status` output schema fixes — now correctly reports sandbox stage, blocker, and progress.

## [1.1.1] — 2026-06-29

### Fixed

- Repository and bugs URLs corrected to the canonical `motorical-smtp/motorical-backend` repo (was pointing to stale locations).

- Dry-run publish validation: end-to-end test of `npm publish --dry-run` now passes (internal CI validation).

## [1.1.0] — 2026-06-15

### Added

- JWT fallback bearer minting — when `MOTORICAL_AK_API_KEY` is provided, the client can auto-mint a bearer token for read-only operations without separate token provisioning.

- Aggregated precondition errors — invalid scopes, missing environment variables, and authentication failures now report all issues together, not one at a time.

### Changed

- Initial public release after internal protocol stabilization.
