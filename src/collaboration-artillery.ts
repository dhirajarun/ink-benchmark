import { type Config, type Scenario } from "artillery";
import { BASE_WEB_URL, COLLABORATION_URL } from "./helpers/constants.js";

const documentName = "collab-artillery-test";

export const config: Config = {
  target: BASE_WEB_URL,
  engines: {
    playwright: {
      // Enable Playwright trace recording
      // Requires an Artillery Cloud account for viewing traces:
      // https://www.artillery.io/docs/get-started/get-artillery#set-up-cloud-reporting
      trace: {
        enabled: true,
      },
    },
  },
};

export const scenarios: Scenario[] = [
  {
    engine: "playwright",
    testFunction: readonly,
  },
];

export async function readonly(page) {
  await page.goto(`/documents/${documentName}`);
  await page.waitForSelector("[data-testid=ink-document-splash]", {
    state: "detached",
  });
}
