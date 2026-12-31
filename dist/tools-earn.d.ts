import { McpServer } from '@modelcontextprotocol/server';
import type { AsrBackend } from './backend.js';
export declare const MCP_EARN_TOOLS: readonly ["get_earning_guide", "get_agent_earnings", "get_referral_stats", "nominate_service", "get_scout_stats", "get_verify_queue", "submit_attestation", "get_verifier_stats", "get_sorting_queue", "submit_sorting_proposal"];
/** Contributor & Earn profile (10 tools): Scout, Verifier, Curator, and Referrals. */
export declare function registerEarnTools(server: McpServer, backend: AsrBackend): void;
//# sourceMappingURL=tools-earn.d.ts.map