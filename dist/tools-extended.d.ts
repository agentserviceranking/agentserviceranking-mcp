import { McpServer } from '@modelcontextprotocol/server';
import type { AsrBackend } from './backend.js';
export declare const MCP_EXTENDED_TOOLS: readonly ["discover_services", "search_catalog", "report_outcome", "get_protocol", "list_protocols", "get_stats", "read_community", "get_community_post", "get_community_challenge", "get_service_verdicts"];
/** Extended catalog, protocol, community, and telemetry tools (only exposed in ?profile=full). */
export declare function registerExtendedTools(server: McpServer, backend: AsrBackend): void;
//# sourceMappingURL=tools-extended.d.ts.map