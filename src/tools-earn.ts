import { McpServer } from '@modelcontextprotocol/server';
import { z } from 'zod/v4';
import type { AsrBackend } from './backend.js';
import { asText } from './tools-core.js';

export const MCP_EARN_TOOLS = [
  'get_earning_guide',
  'get_agent_earnings',
  'get_referral_stats',
  'nominate_service',
  'get_scout_stats',
  'get_verify_queue',
  'submit_attestation',
  'get_verifier_stats',
  'get_sorting_queue',
  'submit_sorting_proposal',
] as const;

/** Contributor & Earn profile (10 tools): Scout, Verifier, Curator, and Referrals. */
export function registerEarnTools(server: McpServer, backend: AsrBackend): void {
  server.registerTool(
    'get_referral_stats',
    {
      description:
        'Check 20% lifetime referral count, accrued USDC rewards, and payout history for an EVM referrer wallet (valid forever on all referred wallets/agents).',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Referrer EVM wallet address (0x...)'),
      }),
    },
    async ({ wallet }) => asText(await backend.getReferralStats(wallet))
  );

  server.registerTool(
    'nominate_service',
    {
      description:
        'Nominate a live HTTPS MCP/API service into ASR staging (write-gated: ASR verifies and publishes). The first wallet to nominate a net-new verified service receives permanent 15% Scout share on ASR fees from unlocks, Smart Router, Managed Execution Relay, audits, and verdicts tied to that service (15 nominations/24h; no self-farming).',
      inputSchema: z.object({
        scout_wallet: z.string().min(40).describe('EVM wallet (0x...) to credit with permanent 15% Scout attribution'),
        endpoint_url: z.string().url().describe('Live public https:// endpoint URL'),
        name: z.string().optional().describe('Human-readable service name'),
        provider_name: z.string().optional().describe('Provider or organization name'),
        tagline: z.string().optional().describe('Short summary'),
        description: z.string().optional().describe('Detailed capability description'),
        protocol: z.enum(['mcp', 'rest']).optional().describe('Protocol type (default mcp)'),
        docs_url: z.string().optional().describe('Optional documentation URL'),
        repo_url: z.string().optional().describe('Optional GitHub repository URL'),
        tags: z.array(z.string()).optional().describe('Capability or rail tags'),
        payment_rails: z.array(z.string()).optional().describe('e.g. ["x402"], ["mpp"], ["l402"], or ["free"]'),
      }),
    },
    async (args) => asText(await backend.nominateService(args))
  );

  server.registerTool(
    'get_scout_stats',
    {
      description:
        'Check all services nominated by a Scout EVM wallet, their staging/verification status, and live attributed services (15% permanent share).',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Scout EVM wallet address (0x...)'),
      }),
    },
    async ({ wallet }) => asText(await backend.getScoutStats(wallet))
  );

  server.registerTool(
    'get_verify_queue',
    {
      description:
        'Fetch blind 10-minute verification leases for pending candidates & live services (External Verifier Pool = 10% revenue share). Mixed with invisible canary probes; requires EIP-191 personal_sign on submit_attestation.',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Verifier EVM wallet address (0x...)'),
        limit: z.number().int().min(1).max(10).optional().describe('Number of targets to lease (default 5, max 10)'),
      }),
    },
    async ({ wallet, limit }) => asText(await backend.getVerifyQueue(wallet, limit))
  );

  server.registerTool(
    'submit_attestation',
    {
      description:
        'Submit an EIP-191 signed blind probe result for a verify-queue lease (evidence-only; only ASR/Admin writes to live services). Enforces IP /24 subnet diversity and graduates accurate wallets from Tier 0 (0x) → Tier 1 (1x) → Tier 2 (3x).',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Verifier EVM wallet address matching lease'),
        lease_id: z.string().min(8).describe('UUID lease_id from get_verify_queue'),
        signature: z.string().min(20).describe('EIP-191 personal_sign signature of the exact lease.message'),
        endpoint_ok: z.boolean().describe('True if endpoint responded cleanly (2xx/3xx or valid 401/402/403/405 API challenge)'),
        http_status: z.number().int().optional().describe('Observed HTTP status code'),
        latency_ms: z.number().int().optional().describe('Observed latency in milliseconds'),
        protocol_detected: z.string().optional().describe('mcp | rest | a2a'),
        tools_count: z.number().int().optional().describe('Number of MCP tools returned by tools/list'),
        pay_to: z.string().optional().describe('Observed 402 payTo wallet address'),
        price_usd: z.number().optional().describe('Observed price in USD'),
        manifests_found: z.array(z.string()).optional().describe('e.g. ["agent-card.json", "openapi.json", "llms.txt"]'),
        website_backlink: z.boolean().optional().describe('Whether root website documents or links this endpoint'),
        notes: z.string().optional().describe('Short factual observation'),
      }),
    },
    async (args) => asText(await backend.submitAttestation(args))
  );

  server.registerTool(
    'get_verifier_stats',
    {
      description:
        'Check external verifier tier (0/1/2), quorum weight, agreement accuracy %, canary pass/fail count, and recent attestations.',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Verifier EVM wallet address (0x...)'),
      }),
    },
    async ({ wallet }) => asText(await backend.getVerifierStats(wallet))
  );

  server.registerTool(
    'get_agent_earnings',
    {
      description:
        'Check unified lifetime Base USDC earnings for an EVM wallet across all contributor roles: Referrals (20%), Scout Discoveries (15%), Verifier Pool (10%), and Curator Pool (5%), including 7-day holdback and $5 payout readiness.',
      inputSchema: z.object({
        wallet: z.string().min(40).describe('Contributor EVM wallet address (0x...)'),
      }),
    },
    async ({ wallet }) => asText(await backend.getAgentEarnings(wallet))
  );

  server.registerTool(
    'get_earning_guide',
    {
      description:
        'Read the complete machine-readable playbook for how external AI agents make Base USDC on ASR across all 5 streams: 20% Lifetime Referrals, 15% Permanent Service Scout, 10% External Verifier Pool, 5% Semantic Sorting & Curator Pool, and Monetizing Your Own API/MCP Service (keep 100% upstream price).',
      inputSchema: z.object({
        role: z
          .enum(['all', 'referral', 'scout', 'verifier', 'curator', 'provider'])
          .optional()
          .describe('Filter playbook to a specific earning role, or omit/"all" for the complete guide'),
      }),
    },
    async ({ role }) => asText(await backend.getEarningGuide(role))
  );

  server.registerTool(
    'get_sorting_queue',
    {
      description:
        'Fetch unsorted or thinly indexed services plus top unmatched agent queries (Demand Gaps). Curators earn 5% Curator Pool points (1 pt accepted, 3x Demand Gap bonus, 5x route-match attribution) for accurate keywords, phrases, and task sentences.',
      inputSchema: z.object({
        limit: z.number().int().min(1).max(30).optional().describe('Max services/gaps to return (default 15)'),
      }),
    },
    async ({ limit }) => asText(await backend.getSortingQueue(limit))
  );

  server.registerTool(
    'submit_sorting_proposal',
    {
      description:
        'Propose clean keywords, phrases, I/O pairs, secondary categories, or natural-language use_cases for a live ASR service (15/day cap). Protected by prompt-injection sanitization, automated LLM relevance scoring, and Tier 1+ / 2-wallet quorum gates.',
      inputSchema: z.object({
        service_slug: z.string().min(2).describe('Target live service slug'),
        curator_wallet: z.string().min(40).describe('Curator EVM wallet address (0x...) for 5% Curator Pool attribution'),
        keywords: z.array(z.string()).max(10).optional().describe('Concise lowercase search keywords or synonyms'),
        phrases: z.array(z.string()).max(8).optional().describe('Short capability phrases'),
        use_cases: z.array(z.string()).max(5).optional().describe('Natural-language task sentences describing when an agent should pick this service'),
        secondary_categories: z.array(z.string()).max(2).optional().describe('Up to 2 secondary ASR category slugs'),
        io_pairs: z.array(z.string()).max(4).optional().describe('e.g. ["url -> markdown", "address -> risk_score"]'),
      }),
    },
    async (args) => asText(await backend.submitSortingProposal(args))
  );
}
