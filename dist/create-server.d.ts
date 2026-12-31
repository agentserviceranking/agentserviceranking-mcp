import { McpServer } from '@modelcontextprotocol/server';
import { createHttpBackend, defaultPublicBaseUrl, type AsrBackend, type DiscoverParams, type ExecuteServiceParams, type MailCreateInboxParams, type MailListMessagesParams, type MailSendEmailParams, type NominateServiceParams, type QuoteExecutionParams, type ReadCommunityParams, type ReportOutcomeParams, type RouteTaskParams, type SubmitAttestationParams, type SubmitSortingProposalParams } from './backend.js';
import { MCP_CORE_TOOLS, MCP_MAIL_TOOLS, registerAgentMailTools } from './tools-core.js';
import { MCP_EARN_TOOLS } from './tools-earn.js';
import { MCP_EXTENDED_TOOLS } from './tools-extended.js';
export type McpToolProfile = 'core' | 'earn' | 'mail' | 'full';
export declare const MCP_FULL_TOOLS: readonly ["route_task", "get_service", "quote_execution", "execute_service", "mail_create_inbox", "mail_list_messages", "mail_send_email", "get_earning_guide", "get_agent_earnings", "get_referral_stats", "nominate_service", "get_scout_stats", "get_verify_queue", "submit_attestation", "get_verifier_stats", "get_sorting_queue", "submit_sorting_proposal", "discover_services", "search_catalog", "report_outcome", "get_protocol", "list_protocols", "get_stats", "read_community", "get_community_post", "get_community_challenge", "get_service_verdicts"];
export declare function parseMcpProfile(raw?: unknown): McpToolProfile;
export declare function registerAsrTools(server: McpServer, backend: AsrBackend, profile?: McpToolProfile): void;
export declare function createAsrMcpServer(backend: AsrBackend, profile?: McpToolProfile): McpServer;
export declare function createAsrMcpServerFactory(backend: AsrBackend, profile?: McpToolProfile): () => McpServer;
export declare function createEarnMcpServer(backend: AsrBackend): McpServer;
export declare function createEarnMcpServerFactory(backend: AsrBackend): () => McpServer;
export declare function createAgentMailMcpServer(backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>): McpServer;
export declare function createAgentMailMcpServerFactory(backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>): () => McpServer;
/** Stdio / default HTTP-backed factory using ASR_API_BASE or production URL. */
export declare function createDefaultHttpServerFactory(overrides?: {
    baseUrl?: string;
    apiKey?: string;
    profile?: McpToolProfile;
}): () => McpServer;
export { MCP_CORE_TOOLS, MCP_EARN_TOOLS, MCP_EXTENDED_TOOLS, MCP_MAIL_TOOLS, registerAgentMailTools, createHttpBackend, defaultPublicBaseUrl, };
export type { AsrBackend, DiscoverParams, ExecuteServiceParams, MailCreateInboxParams, MailListMessagesParams, MailSendEmailParams, NominateServiceParams, QuoteExecutionParams, ReadCommunityParams, ReportOutcomeParams, RouteTaskParams, SubmitAttestationParams, SubmitSortingProposalParams, };
//# sourceMappingURL=create-server.d.ts.map