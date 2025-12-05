import { sleep } from "k6";
import { browser } from "k6/browser";
import { generateToken } from "../helpers/k6/auth.js";
import { BASE_WEB_URL } from "../helpers/k6/constants.js";

export async function screenTranscriber(context) {
  const {
    documentName,
    waitTimeInSeconds,
    enable = "transcript", // "transcript" | "timestamp" | "both"
    maxSerial = 2,
    cycleTime = 300,
    recordingUrl, // URL to open in tab for recording
  } = context;

  // Create a browser context first
  const browserContext = await browser.newContext();
  const page = await browserContext.newPage();
  let recordingPage = null;

  const token = generateToken({
    sub: "Screen Transcriber",
    allowedDocumentNames: [documentName],
  });

  try {
    // 1. Navigate to transcribe-screen page with auth token
    await page.goto(`${BASE_WEB_URL}/transcribe-screen?token=${token}`);
    sleep(3);

    // 2. Enter document name
    const docNameInput = page.locator(
      'input[placeholder="Enter document name"]',
    );
    await docNameInput.fill(documentName);
    sleep(1);

    // 3. Open recording URL in a separate tab if provided
    if (recordingUrl && (enable === "transcript" || enable === "both")) {
      recordingPage = await browserContext.newPage();
      await recordingPage.goto(recordingUrl);
      sleep(2);
      // Switch back to main page
      await page.bringToFront();
      sleep(1);
    }

    // 4. Configure based on enable parameter
    if (enable === "timestamp" || enable === "both") {
      // Enable timestamp checkbox
      const timestampCheckbox = page.getByRole("checkbox", {
        name: "Enable Timestamp",
      });
      await timestampCheckbox.check();
      sleep(1);

      // Configure timestamp settings
      const maxSerialInput = page.getByRole("spinbutton", {
        name: "Max Serial",
      });
      await maxSerialInput.fill(String(maxSerial));
      sleep(0.5);

      const cycleTimeInput = page.getByRole("spinbutton", {
        name: "Cycle Time (seconds)",
      });
      await cycleTimeInput.fill(String(cycleTime));
      sleep(0.5);
    }

    // 5. Start the appropriate feature
    if (enable === "timestamp") {
      // Start timestamp only
      const startTimestampBtn = page.getByRole("button", {
        name: "Start Timestamp",
      });
      await startTimestampBtn.click();
      sleep(2);
    } else {
      // Start screen recording (for "transcript" or "both")
      const startRecordingBtn = page.getByRole("button", {
        name: "Start Screen Recording",
      });
      await startRecordingBtn.click();
      sleep(2);

      // Handle tab selection dialog
      // When browser prompts to choose a tab, we need to select the recording tab
      // Wait for the browser's native tab picker to appear and handle it
      // Note: k6 browser should automatically handle this if recordingPage is open
      // Additional sleep to ensure recording starts properly
      sleep(3);
    }

    // 6. Wait for specified duration with periodic checks
    const startTime = Date.now();
    const durationMs = waitTimeInSeconds * 1000;

    while (Date.now() - startTime < durationMs) {
      sleep(5); // Check every 5 seconds

      // Optional: Could add status monitoring here
      // Check for error messages, recording status, etc.
    }

    // 7. Stop the feature
    if (enable === "timestamp") {
      // Stop timestamp if there's a separate stop button
      // Note: This assumes a "Stop Timestamp" button exists
      // May need to adjust based on actual UI behavior
      const stopTimestampBtn = page.locator(
        'button:has-text("Stop Timestamp")',
      );
      if (await stopTimestampBtn.isVisible()) {
        await stopTimestampBtn.click();
        sleep(3);
      }
    } else {
      // Stop recording (for "transcript" or "both")
      const stopRecordingBtn = page.getByRole("button", {
        name: "Stop Recording",
      });
      await stopRecordingBtn.click();
      sleep(3);
    }
  } catch (error) {
    console.error(
      `Screen transcriber error for document "${documentName}":`,
      error,
    );
    throw error;
  } finally {
    // Clean up pages and context
    if (recordingPage) {
      await recordingPage.close();
    }
    await page.close();
    await browserContext.close();
  }
}
