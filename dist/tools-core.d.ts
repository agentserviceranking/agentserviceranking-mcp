import { McpServer } from '@modelcontextprotocol/server';
import type { AsrBackend } from './backend.js';
export declare const MCP_MAIL_TOOLS: readonly ["mail_create_inbox", "mail_list_messages", "mail_send_email"];
export declare const MCP_CORE_TOOLS: readonly ["route_task", "get_service", "quote_execution", "execute_service", "mail_create_inbox", "mail_list_messages", "mail_send_email"];
export declare function asText(data: unknown): {
    content: Array<{
        type: 'text';
        text: string;
    }>;
};
export declare function registerAgentMailTools(server: McpServer, backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>): void;
/** Slim Core profile (7 tools): route, inspect, quote/execute, and Agent Mail. */
export declare function registerCoreTools(server: McpServer, backend: AsrBackend): void;
//# sourceMappingURL=tools-core.d.ts.map