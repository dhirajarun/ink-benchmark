import { sleep } from "k6";
import { browser } from "k6/browser";
import { generateToken } from "../helpers/k6/auth.js";
import { BASE_WEB_URL } from "../helpers/k6/constants.js";

export async function speakerDiarizer(context) {
  const { documentName, waitTimeInSeconds, speakers } = context;

  const page = await browser.newPage();

  const token = generateToken({
    sub: "Speaker Diarizer",
    allowedDocumentNames: [documentName],
  });

  // Speaker list for rotation
  let currentSpeaker = null;

  // Helper: Get random speaker (excluding current)
  function getRandomSpeaker(current) {
    const available = speakers.filter((s) => s !== current);
    return available[Math.floor(Math.random() * available.length)];
  }

  // Helper: Get random word threshold between 40-140
  function getRandomWordThreshold() {
    return Math.floor(Math.random() * (140 - 40 + 1)) + 40;
  }

  // Helper: Count words in text
  function countWords(text) {
    if (!text || text.trim().length === 0) return 0;
    return text.trim().split(/\s+/).length;
  }

  try {
    await page.goto(`${BASE_WEB_URL}/documents/${documentName}?token=${token}`);
    sleep(5);

    const editor = page.locator('[data-testid="ink-editor"]');
    await editor.click();

    let wordThreshold = getRandomWordThreshold();
    const startTime = Date.now();
    const durationMs = waitTimeInSeconds * 1000;

    while (Date.now() - startTime < durationMs) {
      // Navigate to end of document to stay with the transcription
      await page.keyboard.press("Control+End");

      // Get current paragraph text using JavaScript evaluation
      // This finds the paragraph element at the cursor position
      const paragraphText = await page.evaluate(() => {
        const selection = window.getSelection();
        if (!selection || selection.rangeCount === 0) return "";

        const node = selection.focusNode;
        if (!node) return "";

        // Find the paragraph element containing the cursor
        let para = node.nodeType === 3 ? node.parentElement : node;

        while (para && para.tagName !== "P") {
          para = para.parentElement;
          if (para === document.body || !para) return "";
        }

        return para?.textContent || "";
      });

      const wordCount = countWords(paragraphText);

      // Check if we need to break paragraph
      if (wordCount >= wordThreshold) {
        // Ensure we're at the end
        await page.keyboard.press("Control+End");
        sleep(0.1);

        // Create new paragraph by pressing Enter
        await page.keyboard.press("Enter");
        sleep(0.1);

        // Select new speaker (different from current)
        currentSpeaker = getRandomSpeaker(currentSpeaker);

        // Type speaker name in the new paragraph
        await page.keyboard.type(`${currentSpeaker}: `);
        sleep(0.1);

        // Generate new threshold for next break
        wordThreshold = getRandomWordThreshold();
      }

      sleep(2);
    }
  } finally {
    await page.close();
  }
}
