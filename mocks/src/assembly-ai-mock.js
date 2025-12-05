import { createReadStream } from "node:fs";
import { dirname, join } from "node:path";
import * as readline from "node:readline";
import { fileURLToPath } from "node:url";
import { Hono } from "hono";
import { v4 as uuid } from "uuid";
import { upgradeMockWebSocket } from "./mock-app.js";

const __filename = fileURLToPath(import.meta.url);
const __dirname = dirname(__filename);

export const assemblyAIMockRouter = new Hono();

const assemblyConnections = new Map();

assemblyAIMockRouter.get("/v3/ws/connections", async (c) => {
  const connections = [];

  for (const [id, connection] of assemblyConnections) {
    connections.push({
      id,
      params: connection.params,
    });
  }

  return c.json(connections);
});

assemblyAIMockRouter.patch("/v3/ws", async (c) => {
  const data = await c.req.text();
  const id = c.req.query("id");
  if (!id) {
    return c.json(
      { success: false, message: "No id provided" },
      {
        status: 400,
      },
    );
  }

  const client = assemblyConnections.get(id);
  if (!client?.send) {
    return c.json(
      { success: false, message: "No connection found" },
      {
        status: 400,
      },
    );
  }

  client.send(data);
  return c.json({ success: true });
});

assemblyAIMockRouter.get(
  "/v3/ws/:fName",
  upgradeMockWebSocket((c) => {
    console.log("mocking called top");
    const fName = c.req.param("fName");
    const eventFile = join(__dirname, "./assembly-tf", fName);

    console.log("mocking called", fName, eventFile);

    let running = true;
    return {
      async onOpen(_, ws) {
        if (!fName) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: "fName not provided",
            }),
          );
          ws.close();
          return;
        }

        try {
          const stream = createReadStream(eventFile);
          const rl = readline.createInterface({
            input: stream,
            crlfDelay: Number.POSITIVE_INFINITY,
          });

          let hasBegin = false;
          while (running) {
            let currentLine = 0;
            for await (const line of rl) {
              currentLine++;
              if (currentLine === 1) {
                // skipping the header
                continue;
              }
              if (hasBegin && currentLine === 2) {
                // skipping the begin event
                continue;
              }

              const { duration, msg } = JSON.parse(line);

              await new Promise((resolve) => setTimeout(resolve, duration));
              ws.send(JSON.stringify(msg));
            }
            let hasBegin = true;
          }
        } catch (error) {
          ws.send(
            JSON.stringify({
              type: "error",
              message: error instanceof Error ? error.message : "Unknown error",
            }),
          );
          running = false;
          ws.close();
        }
      },
      onMessage() {},
      onClose() {
        running = false;
      },
      onError() {
        running = false;
      },
    };
  }),
);

assemblyAIMockRouter.get(
  "/v3/ws",
  upgradeMockWebSocket((c) => {
    const params = c.req.query();

    let id = "";
    return {
      async onOpen(_, ws) {
        id = uuid();

        assemblyConnections.set(id, {
          params,
          send: ws.send,
        });
      },
      onMessage() {},
      onClose() {
        assemblyConnections.delete(id);
      },
      onError() {
        assemblyConnections.delete(id);
      },
    };
  }),
);
