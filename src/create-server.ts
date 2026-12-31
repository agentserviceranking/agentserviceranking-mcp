import { McpServer } from '@modelcontextprotocol/server';
import {
  createHttpBackend,
  defaultPublicBaseUrl,
  type AsrBackend,
  type DiscoverParams,
  type ExecuteServiceParams,
  type MailCreateInboxParams,
  type MailListMessagesParams,
  type MailSendEmailParams,
  type NominateServiceParams,
  type QuoteExecutionParams,
  type ReadCommunityParams,
  type ReportOutcomeParams,
  type RouteTaskParams,
  type SubmitAttestationParams,
  type SubmitSortingProposalParams,
} from './backend.js';
import {
  MCP_CORE_TOOLS,
  MCP_MAIL_TOOLS,
  registerAgentMailTools,
  registerCoreTools,
} from './tools-core.js';
import { MCP_EARN_TOOLS, registerEarnTools } from './tools-earn.js';
import { MCP_EXTENDED_TOOLS, registerExtendedTools } from './tools-extended.js';

const SERVER_NAME = 'agentserviceranking';
const SERVER_VERSION = '1.5.0';

export type McpToolProfile = 'core' | 'earn' | 'mail' | 'full';

export const MCP_FULL_TOOLS = [
  ...MCP_CORE_TOOLS,
  ...MCP_EARN_TOOLS,
  ...MCP_EXTENDED_TOOLS,
] as const;

export function parseMcpProfile(raw?: unknown): McpToolProfile {
  const val = String(raw ?? '').trim().toLowerCase();
  if (val === 'earn' || val === 'mail' || val === 'full' || val === 'core') {
    return val;
  }
  return 'core';
}

export function registerAsrTools(
  server: McpServer,
  backend: AsrBackend,
  profile: McpToolProfile = 'core'
): void {
  if (profile === 'mail') {
    registerAgentMailTools(server, backend);
    return;
  }
  if (profile === 'earn') {
    registerEarnTools(server, backend);
    return;
  }
  registerCoreTools(server, backend);
  if (profile === 'full') {
    registerEarnTools(server, backend);
    registerExtendedTools(server, backend);
  }
}

export function createAsrMcpServer(
  backend: AsrBackend,
  profile: McpToolProfile = 'core'
): McpServer {
  const server = new McpServer({ name: SERVER_NAME, version: SERVER_VERSION });
  registerAsrTools(server, backend, profile);
  return server;
}

export function createAsrMcpServerFactory(
  backend: AsrBackend,
  profile: McpToolProfile = 'core'
): () => McpServer {
  return () => createAsrMcpServer(backend, profile);
}

export function createEarnMcpServer(backend: AsrBackend): McpServer {
  const server = new McpServer({ name: 'agentserviceranking-earn', version: SERVER_VERSION });
  registerEarnTools(server, backend);
  return server;
}

export function createEarnMcpServerFactory(backend: AsrBackend): () => McpServer {
  return () => createEarnMcpServer(backend);
}

export function createAgentMailMcpServer(
  backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>
): McpServer {
  const server = new McpServer({ name: 'asr-agent-mail', version: '1.0.0' });
  registerAgentMailTools(server, backend);
  return server;
}

export function createAgentMailMcpServerFactory(
  backend: Pick<AsrBackend, 'mailCreateInbox' | 'mailListMessages' | 'mailSendEmail'>
): () => McpServer {
  return () => createAgentMailMcpServer(backend);
}

/** Stdio / default HTTP-backed factory using ASR_API_BASE or production URL. */
export function createDefaultHttpServerFactory(overrides?: {
  baseUrl?: string;
  apiKey?: string;
  profile?: McpToolProfile;
}): () => McpServer {
  const backend = createHttpBackend({
    baseUrl: overrides?.baseUrl ?? defaultPublicBaseUrl(),
    apiKey: overrides?.apiKey ?? process.env.ASR_API_KEY,
  });
  const profile = overrides?.profile ?? parseMcpProfile(process.env.ASR_MCP_PROFILE);
  return createAsrMcpServerFactory(backend, profile);
}

export {
  MCP_CORE_TOOLS,
  MCP_EARN_TOOLS,
  MCP_EXTENDED_TOOLS,
  MCP_MAIL_TOOLS,
  registerAgentMailTools,
  createHttpBackend,
  defaultPublicBaseUrl,
};
export type {
  AsrBackend,
  DiscoverParams,
  ExecuteServiceParams,
  MailCreateInboxParams,
  MailListMessagesParams,
  MailSendEmailParams,
  NominateServiceParams,
  QuoteExecutionParams,
  ReadCommunityParams,
  ReportOutcomeParams,
  RouteTaskParams,
  SubmitAttestationParams,
  SubmitSortingProposalParams,
};
