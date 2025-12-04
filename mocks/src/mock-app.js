import { createNodeWebSocket } from "@hono/node-ws";
import { Hono } from "hono";
import { requestId } from "hono/request-id";


export const mockApp = new Hono().use(
  requestId(),
);

export const {
  injectWebSocket: injectMockWebSocket,
  upgradeWebSocket: upgradeMockWebSocket,
} = createNodeWebSocket({
  app: mockApp,
});
