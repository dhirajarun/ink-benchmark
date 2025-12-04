import ws from "k6/ws";
import { bearerToken , generateToken, apiSecret} from "./helpers/k6/auth.js";
import { documents } from "./helpers/k6/documents.js";
import {BASE_WS_URL, BASE_WEB_URL} from "./helpers/k6/constants.js"
import { browser } from 'k6/browser';
import { sleep , check} from "k6";


const waitTimeInMinute = 1
const waitTimeInSeconds = waitTimeInMinute * 60
export const options = {
  scenarios: {
    transcription: {
      executor: "constant-vus",
      exec: "transcription",
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    reader: {
      executor: "constant-vus",
      exec: "readonly",
      options: {
        browser: {
          type: 'chromium',
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    realtimer: {
      executor: "constant-vus",
      exec: "realtimer",
      options: {
        browser: {
          type: 'chromium',
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    }
  },
};

let documentName = "test-document-i"

export function setup() {
  documents.create({ name: documentName });

  const editorToken = generateToken({
    sub: "testuser",
    allowedDocumentNames: [documentName],
  });
  const readonlyToken = generateToken({
    sub:"readonlyUser",
    readonlyDocumentNames: [documentName]
  })

  console.log("token", editorToken);
  console.log("")
  console.log("documentName", documentName)
  console.log("")
  console.log("editor URL", `${BASE_WEB_URL}/documents/${documentName}?token=${editorToken}`)
  console.log("")
  console.log("readonly URL",  `${BASE_WEB_URL}/documents/${documentName}?token=${readonlyToken}`)
}

export function teardown() {
  console.log("running teardown", documentName);
  documents.delete({ name: documentName });
}

export function transcription() {
  const transcription_endpoint = `${BASE_WS_URL}/documents/${documentName}/transcribe/stream?sampleRate=1600&token=${apiSecret()}`

  console.log("transcription_endpoint", transcription_endpoint)

  const res = ws.connect(
    transcription_endpoint,
    {},
    (socket) => {
      socket.on("open", () => {
        console.log("Transcription started");
      });
      socket.on('close', () => console.log('Transcription stopped'));
    },
  );

  check(res, { 'status is 101': (r) => r && r.status === 101 });

  sleep(60)
}

export async function reader() {
 const page = await browser.newPage();

  const token = generateToken({
    sub: "readonly-user",
    readonlyDocumentNames: [documentName]
  })

  try {
    await page.goto(`${BASE_WEB_URL}/documents/${documentName}?token=${token}`);
    sleep(5) // waitForSelector does not work 

    const frame = page.mainFrame()

    await frame.getByTitle(/Scroll to bottom/i).click()
    await frame.getByTitle(/Autoscroll/i).click()
  } finally {
    console.log("waitTimeInseconds", waitTimeInSeconds)
    sleep(waitTimeInSeconds)
    await page.close();
  }
}

export async function realtimer() {
 const page = await browser.newPage();

  const token = generateToken({
    sub: "editable-user",
    allowedDocumentNames: [documentName]
  })

  try {
    await page.goto(`${BASE_WEB_URL}/documents/${documentName}?token=${token}`);
    sleep(5)

    const editor = page.locator('[data-testid="ink-editor"]')

    await editor.click()
    await editor.type("Hello World from grafana k6", {delay: 2})
  } finally {
    sleep(60)
    await page.close();
  }
}
