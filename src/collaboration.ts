import ws from "k6/ws";
import { bearerToken } from "./helpers/auth";
import { documents } from "./helpers/documents";

export const options = {
  scenarios: {
    transcription: {
      executor: "constant-vus",
      exec: "transcription",
      vus: 1,
      duration: "2m",
    },
  },
};

let documentName: string;

export async function setup() {
  documentName = "test-document";
  documents.create({ name: documentName });

  const token = await bearerToken({
    sub: "testuser",
    allowedDocumentNames: [documentName],
  });

  console.log("token", token);
}

export function teardown() {
  documents.delete({ name: documentName });
}

const BASE_WS_URL = process.env.NEXT_PUBLIC_INK_WS_URL;

// The default exported function is gonna be picked up by k6 as the entry point for the test script. It will be executed repeatedly in "iterations" for the whole duration of the test.
export default function () {}

export async function transcription() {
  const token = await bearerToken({
    sub: "testuser",
    allowedDocumentNames: [documentName],
  });

  ws.connect(
    `${BASE_WS_URL}/documents/${documentName}/transcribe/stream?sampleRate=1600&token=${token}`,
    (socket) => {
      socket.on("open", () => {
        console.log("Transcription started");
      });
    },
  );
}
