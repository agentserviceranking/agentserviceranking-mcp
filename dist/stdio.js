#!/usr/bin/env node
/**
 * Local / npx MCP entry (stdio). Thin client — calls the public ASR HTTP API only.
 * Supports --profile=<core|earn|mail|full> (or ASR_MCP_PROFILE), defaulting to core (7 tools).
 */
import { serveStdio } from '@modelcontextprotocol/server/stdio';
import { createDefaultHttpServerFactory, parseMcpProfile } from './create-server.js';
function readCliProfile() {
    for (let i = 2; i < process.argv.length; i += 1) {
        const arg = process.argv[i];
        if (arg?.startsWith('--profile='))
            return arg.slice('--profile='.length);
        if (arg === '--profile' && process.argv[i + 1])
            return process.argv[i + 1];
    }
    return process.env.ASR_MCP_PROFILE;
}
try {
    const profile = parseMcpProfile(readCliProfile());
    serveStdio(createDefaultHttpServerFactory({ profile }));
}
catch (err) {
    console.error('[agentserviceranking-mcp]', err);
    process.exit(1);
}
//# sourceMappingURL=stdio.js.map