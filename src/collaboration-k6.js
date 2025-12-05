import { check, sleep } from "k6";
import { browser } from "k6/browser";
import ws from "k6/ws";
import { corrector as correctorBot } from "./bots/corrector.js";
import { realtimeCorrector as realtimeCorrectorBot } from "./bots/realtime-corrector.js";
import { screenTranscriber as screenTranscriberBot } from "./bots/screen-transcriber.js";
import { speakerDiarizer as speakerDiarizerBot } from "./bots/speaker-diarizer.js";
import { apiSecret, generateToken } from "./helpers/k6/auth.js";
import { BASE_WEB_URL, BASE_WS_URL } from "./helpers/k6/constants.js";
import { documents } from "./helpers/k6/documents.js";

const waitTimeInMinute = 5;
const waitTimeInSeconds = waitTimeInMinute * 60;
export const options = {
  scenarios: {
    transcriber: {
      executor: "constant-vus",
      exec: "transcriber",
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    screenTranscriber: {
      executor: "constant-vus",
      exec: "screenTranscriber",
      options: {
        browser: {
          type: "chromium",
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    // reader: {
    //   executor: "constant-vus",
    //   exec: "reader",
    //   options: {
    //     browser: {
    //       type: "chromium",
    //     },
    //   },
    //   vus: 1,
    //   duration: `${waitTimeInMinute}m`,
    // },
    speakerDiarizer: {
      executor: "constant-vus",
      exec: "speakerDiarizer",
      options: {
        browser: {
          type: "chromium",
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    realtimeCorrector: {
      executor: "constant-vus",
      exec: "realtimeCorrector",
      options: {
        browser: {
          type: "chromium",
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
    corrector: {
      executor: "constant-vus",
      exec: "corrector",
      options: {
        browser: {
          type: "chromium",
        },
      },
      vus: 1,
      duration: `${waitTimeInMinute}m`,
    },
  },
};

const documentName = "test-document-i";
const deleteFirt = true;

export function setup() {
  if (deleteFirt) {
    documents.delete({ name: documentName });
  }

  sleep(2);

  documents.create({ name: documentName });

  const editorToken = generateToken({
    sub: "testuser",
    allowedDocumentNames: [documentName],
  });
  const readonlyToken = generateToken({
    sub: "readonlyUser",
    readonlyDocumentNames: [documentName],
  });

  console.log("token", editorToken);
  console.log("");
  console.log("documentName", documentName);
  console.log("");
  console.log(
    "editor URL",
    `${BASE_WEB_URL}/documents/${documentName}?token=${editorToken}`,
  );
  console.log("");
  console.log(
    "readonly URL",
    `${BASE_WEB_URL}/documents/${documentName}?token=${readonlyToken}`,
  );
}

export function teardown() {}

export function transcriber() {
  const transcription_endpoint = `${BASE_WS_URL}/documents/${documentName}/transcribe/stream?sampleRate=1600&token=${apiSecret()}`;

  console.log("transcription_endpoint", transcription_endpoint);

  const res = ws.connect(transcription_endpoint, {}, (socket) => {
    socket.on("open", () => {
      console.log("Transcription started");
    });
    socket.on("close", () => console.log("Transcription stopped"));
  });

  check(res, { "status is 101": (r) => r && r.status === 101 });

  sleep(waitTimeInSeconds + 1);
}

const speakers = ["SPEAKER_1", "SPEAKER_2", "SPEAKER_3", "SPEAKER_4"];

export async function reader() {
  const page = await browser.newPage();

  const token = generateToken({
    sub: "readonly-user",
    readonlyDocumentNames: [documentName],
  });

  try {
    await page.goto(`${BASE_WEB_URL}/documents/${documentName}?token=${token}`);
    sleep(5); // waitForSelector does not work

    const frame = page.mainFrame();

    await frame
      .getByTitle(/Increase Font Size/i)
      .click({ delay: 100, clickCount: 16 });
    await frame.getByTitle(/Scroll to bottom/i).click();
    await frame.getByTitle(/Autoscroll/i).click();
  } finally {
    console.log("waitTimeInseconds", waitTimeInSeconds);
    sleep(waitTimeInSeconds);
    await page.close();
  }
}

export async function speakerDiarizer() {
  await speakerDiarizerBot({
    documentName,
    waitTimeInSeconds,
    speakers,
  });
}

export async function screenTranscriber() {
  await screenTranscriberBot({
    documentName,
    waitTimeInSeconds,
    enable: "timestamp", // "transcript" | "timestamp" | "both"
    maxSerial: 2,
    cycleTime: 300,
  });
}

export async function realtimeCorrector() {
  await realtimeCorrectorBot({
    documentName,
    waitTimeInSeconds,
    nthFromLast: 3, // Start from 5th paragraph from end
    cycleDelay: 2, // Delay between operations in seconds
  });
}

export async function corrector() {
  await correctorBot({
    documentName,
    waitTimeInSeconds,
    cycleDelay: 2, // Delay between operations in seconds
  });
}
