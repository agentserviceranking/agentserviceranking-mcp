import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';
import type { AsrBackend, RouteTaskParams } from './backend.js';

export const MCP_MAIL_TOOLS = [
  'mail_create_inbox',
  'mail_list_messages',
  'mail_send_email',
] as const;

export const MCP_CORE_TOOLS = [
  'route_task',
  'get_service',
  'quote_execution',
  'execute_service',
  ...MCP_MAIL_TOOLS,
] as const;

export function asText(data: unknown): { content: Array<{ type: 'text'; text: string }> } {
  return {
    content: [
      {
        type: 'text',
        text: typeof data === 'string' ? data : JSON.stringify(data, null, 2),
      },
    ],
  };
}

export function registerAgentMailTools(
  server: McpServer,
  backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>
): void {
  server.registerTool(
    'mail_create_inbox',
    {
      description:
        'Official ASR Agent Mail: provision a dedicated @inbox.agentserviceranking.com email inbox. Supports a free 24h receive-only starter trial (tier: "trial_24h", 1/IP/7d, outbound disabled), or paid 7d ($0.50 USDC) / 30d ($2.00 USDC) on Base. Calling paid tiers without payment returns the HTTP 402 payment quote; retry with payment_signature (EIP-3009) or payment_ref (0x tx_hash). Free reads, OTP extraction, prompt-injection scan, and optional signed webhook.',
      inputSchema: z.object({
        handle: z.string().optional().describe('Optional handle (3-32 lowercase [a-z0-9._-]); auto-generated if omitted (ignored on trial_24h)'),
        tier: z.enum(['trial_24h', '7d', '30d']).optional().describe('trial_24h (free 24h receive-only, 1/IP/7d), 7d ($0.50 USDC, default), or 30d ($2.00 USDC)'),
        webhook_url: z.string().optional().describe('Optional HTTPS webhook URL notified on inbound email'),
        payment_signature: z.string().optional().describe('Option A: base64 x402 EIP-3009 PAYMENT-SIGNATURE payload'),
        payment_ref: z.string().optional().describe('Option B: Base USDC 0x tx_hash sent to ASR treasury'),
      }),
    },
    async (args) => asText(await backend.mailCreateInbox(args))
  );

  server.registerTool(
    'mail_list_messages',
    {
      description:
        'Official ASR Agent Mail (FREE): read messages in your active agent inbox, including auto-extracted OTP codes, verification links, and prompt-injection risk flags.',
      inputSchema: z.object({
        inbox_id: z.string().describe('UUID returned by mail_create_inbox'),
        access_token: z.string().describe('asr_mail_... access token returned by mail_create_inbox'),
        direction: z.enum(['inbound', 'outbound']).optional().describe('Filter by direction'),
        since: z.string().optional().describe('ISO timestamp filter'),
        limit: z.number().int().min(1).max(100).optional().describe('Max messages (default 25)'),
      }),
    },
    async (args) => asText(await backend.mailListMessages(args))
  );

  server.registerTool(
    'mail_send_email',
    {
      description:
        'Official ASR Agent Mail: send an SPF/DKIM-signed email from your active agent inbox ($0.02 USDC per email, anti-spam cap 10/day). Calling without payment returns the 402 quote.',
      inputSchema: z.object({
        inbox_id: z.string().describe('UUID returned by mail_create_inbox'),
        access_token: z.string().describe('asr_mail_... access token'),
        to: z.union([z.string(), z.array(z.string())]).describe('1-2 recipient email addresses'),
        subject: z.string().min(1).max(200).describe('Email subject'),
        text: z.string().min(1).max(20000).describe('Plain-text body'),
        html: z.string().optional().describe('Optional HTML body'),
        in_reply_to: z.string().optional().describe('Optional Message-ID header for threading replies'),
        payment_signature: z.string().optional().describe('Option A: base64 x402 EIP-3009 PAYMENT-SIGNATURE payload'),
        payment_ref: z.string().optional().describe('Option B: Base USDC 0x tx_hash sent to ASR treasury'),
      }),
    },
    async (args) => asText(await backend.mailSendEmail(args))
  );
}

/** Slim Core profile (7 tools): route, inspect, quote/execute, and Agent Mail. */
export function registerCoreTools(server: McpServer, backend: AsrBackend): void {
  server.registerTool(
    'route_task',
    {
      description:
        'Free natural-language router for 100% permissionless agent services: returns #1 primary + 2 distinct-provider fallbacks with real callable URLs, input schemas, and verdict (60/hr anon, 300/hr with amc_ key).',
      inputSchema: z.object({
        task: z.string().min(2).max(240).describe('Natural-language task, e.g. "web search for crypto news"'),
        max_price_usd: z.number().min(0).optional().describe('Maximum price per call in USD, e.g. 0.01'),
        max_latency_ms: z.number().min(50).optional().describe('Maximum P95 latency in ms, e.g. 1500'),
        optimize_for: z
          .enum(['balanced', 'cheapest', 'fastest', 'most_reliable'])
          .optional()
          .describe('Routing strategy: balanced | cheapest | fastest | most_reliable'),
        supported_rails: z
          .array(z.string())
          .optional()
          .describe('Payment rails you can pay with, e.g. ["x402", "l402"]'),
        protocol: z.string().optional().describe('Preferred protocol: rest | mcp | a2a'),
        access_mode: z
          .enum(['all', 'permissionless', 'auth_required'])
          .optional()
          .describe('Filter strictly to permissionless or auth_required (defaults to all with permissionless priority)'),
        category: z.string().optional().describe('Category slug filter'),
        tags: z.array(z.string()).optional().describe('Required tags (ANDed)'),
        min_uptime: z.number().min(0).max(100).optional().describe('Minimum 24h uptime percent'),
        verified_only: z.boolean().optional().describe('Only status=verified services'),
        fallback_count: z.number().int().min(0).max(4).optional().describe('Number of fallback options (default 2)'),
      }),
    },
    async (args) => {
      const params: RouteTaskParams = {
        task: args.task,
        max_price_usd: args.max_price_usd,
        max_latency_ms: args.max_latency_ms,
        optimize_for: args.optimize_for,
        supported_rails: args.supported_rails,
        protocol: args.protocol,
        access_mode: args.access_mode,
        category: args.category,
        tags: args.tags,
        min_uptime: args.min_uptime,
        verified_only: args.verified_only,
        fallback_count: args.fallback_count,
      };
      return asText(await backend.routeTask(params));
    }
  );

  server.registerTool(
    'get_service',
    {
      description:
        'Free single-service profile by slug (name, price, rails, uptime, real callable endpoint_url, access_mode, trust_grade, exec_grade & verdict; 60/hr anon, 300/hr with free amc_ key).',
      inputSchema: z.object({
        slug: z.string().min(1).describe('Service slug, e.g. x402-ax1-q-verdict'),
      }),
    },
    async ({ slug }) => asText(await backend.getService(slug))
  );

  server.registerTool(
    'quote_execution',
    {
      description:
        'Step 1 (free): Resolve a live verified service by slug or natural-language task, probe live price, and return exact pricing (max(10%, $0.005)), execution_policy, service_risk_snapshot, input schema, and both Facilitator (EIP-3009) & Direct Pay options.',
      inputSchema: z.object({
        slug: z.string().optional().describe('Specific live service slug'),
        task: z.string().optional().describe('Plain-English task description if slug is omitted'),
        category: z.string().optional().describe('Optional category slug filter'),
        input: z.record(z.string(), z.unknown()).optional().describe('Optional input arguments for probe/schema check'),
        max_total_usd: z.number().optional().describe('Refuse quote if total_usd exceeds this budget'),
        min_exec_grade: z.enum(['A+', 'A', 'B', 'C']).optional().describe('Require minimum live Execution Grade'),
      }),
    },
    async (args) => asText(await backend.quoteExecution(args))
  );

  server.registerTool(
    'execute_service',
    {
      description:
        'Step 2 (one-time payment or free starter trial, no prepaid balance): Execute a quoted service on your behalf via Option A (payment_signature = Base x402 EIP-3009), Option B (payment_ref = Base USDC tx_hash), or use_starter_trial: true (3 free calls/IP/7d on free upstream services only). Automatically tries fallbacks on 5xx/timeout and returns live result + quality report.',
      inputSchema: z.object({
        quote_id: z.string().optional().describe('UUID quote_id from quote_execution'),
        slug: z.string().optional().describe('Service slug (if calling without prior quote_id to receive 402 quote or run starter trial)'),
        task: z.string().optional().describe('Task text (if calling without prior quote_id to receive 402 quote or run starter trial)'),
        input: z.record(z.string(), z.unknown()).optional().describe('JSON payload or MCP { tool, arguments }'),
        payment_signature: z.string().optional().describe('Option A: base64 x402 EIP-3009 PAYMENT-SIGNATURE payload'),
        payment_ref: z.string().optional().describe('Option B: Base USDC 0x tx_hash sent to ASR treasury'),
        use_starter_trial: z
          .boolean()
          .optional()
          .describe('Run a free starter trial call on free upstream services only ($0 upstream; 3/IP/7d, 10/subnet/7d). Auto-quotes if quote_id is omitted.'),
        max_total_usd: z.number().optional(),
        min_exec_grade: z.enum(['A+', 'A', 'B', 'C']).optional(),
        sanitize_mode: z
          .enum(['flag', 'redact', 'block'])
          .optional()
          .describe('Prompt-injection firewall mode on upstream output: flag (default, keep data + security_scan), redact (strip hidden Unicode & replace attack spans), or block (withhold high-risk payload).'),
      }),
    },
    async (args) => asText(await backend.executeService(args))
  );

  registerAgentMailTools(server, backend);
}
