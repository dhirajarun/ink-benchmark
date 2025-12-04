import { cors } from "hono/cors";
import { assemblyAIMockRouter } from "./assembly-ai-mock.js";
import { mockApp  } from "./mock-app.js";

export { injectMockWebSocket } from "./mock-app.js"

mockApp.use(
  "/*",
  cors({
    origin: ["*"],
    allowMethods: ["GET", "POST", "PUT", "DELETE", "PATCH", "OPTIONS"],
    allowHeaders: ["*"],
    exposeHeaders: ["*"],
    maxAge: 600,
    credentials: true,
  }),
);

mockApp.get("/health", (c) => {
  return c.json({message: "ok"}, 200)
  return c.json({ message: "ok" }, 200);
})
mockApp.use((c, next) => {
  console.log("called the url", c.req.url)
  return next()
})

mockApp.route("/assembly-ai", assemblyAIMockRouter);

mockApp.notFound((c) => {
  return c.text("Mock endpoint not found", 404);
});

export default mockApp;
