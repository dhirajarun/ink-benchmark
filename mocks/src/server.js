/**
 * Mock Server Entry Point
 *
 * Runs a standalone Hono server that mocks external services for development and testing.
 * Currently supports:
 * - AssemblyAI WebSocket streaming at /v3/ws
 *
 * Usage:
 *   pnpm --filter @ink/api mock-server
 *
 * Environment Variables:
 *   MOCK_SERVER_PORT - Port to run the mock server on (default: 3003)
 *   ASSEMBLY_AI_STREAM_MOCKING - Path to the event log file for AssemblyAI mocking
 */
import { serve } from "@hono/node-server";
import mockApp, { injectMockWebSocket } from "./mock-route.js";

const MOCK_SERVER_PORT = process.env.MOCK_SERVER_PORT || 3752

export function startMockServer(port = MOCK_SERVER_PORT) {
  const server = serve(
    {
      fetch: mockApp.fetch,
      port,
    },
    () => {
      console.log(`Mock server running on http://localhost:${port}`);
    },
  );

  injectMockWebSocket(server);

  return server;
}

function cleanup() {
  console.log("Shutting down mock server...");
  process.exit(0);
}

startMockServer(MOCK_SERVER_PORT);

process.on("SIGTERM", cleanup);
process.on("SIGINT", cleanup);

export default mockApp;
