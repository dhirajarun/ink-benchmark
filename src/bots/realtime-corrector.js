import { sleep } from "k6";
import { browser } from "k6/browser";
import { generateToken } from "../helpers/k6/auth.js";
import { BASE_WEB_URL } from "../helpers/k6/constants.js";

export async function realtimeCorrector(context) {
  const {
    documentName,
    waitTimeInSeconds,
    nthFromLast = 3, // Start from the 5th paragraph from the end
    cycleDelay = 2, // Delay between operations in seconds
  } = context;

  const page = await browser.newPage();

  const token = generateToken({
    sub: "Realtime Corrector",
    allowedDocumentNames: [documentName],
  });

  // Helper: Get total number of paragraphs in the document
  async function getParagraphCount() {
    return await page.evaluate(() => {
      const paragraphs = document.querySelectorAll(
        '[data-testid="ink-editor"] p',
      );
      return paragraphs.length;
    });
  }

  // Helper: Navigate to a specific paragraph (1-indexed)
  async function navigateToParagraph(paragraphIndex) {
    await page.evaluate((index) => {
      const paragraphs = document.querySelectorAll(
        '[data-testid="ink-editor"] p',
      );
      if (paragraphs[index - 1]) {
        const range = document.createRange();
        const selection = window.getSelection();

        // Place cursor at the start of the paragraph
        range.setStart(paragraphs[index - 1], 0);
        range.collapse(true);

        selection.removeAllRanges();
        selection.addRange(range);

        // Scroll into view
        paragraphs[index - 1].scrollIntoView({
          behavior: "smooth",
          block: "center",
        });
      }
    }, paragraphIndex);
    sleep(0.2);
  }

  // Helper: Get current paragraph text and length
  async function getCurrentParagraphInfo() {
    return await page.evaluate(() => {
      const selection = window.getSelection();
      if (!selection || selection.rangeCount === 0)
        return { text: "", length: 0 };

      const node = selection.focusNode;
      if (!node) return { text: "", length: 0 };

      // Find the paragraph element containing the cursor
      let para = node.nodeType === 3 ? node.parentElement : node;

      while (para && para.tagName !== "P") {
        para = para.parentElement;
        if (para === document.body || !para) return { text: "", length: 0 };
      }

      const text = para?.textContent || "";
      return { text, length: text.length };
    });
  }

  // Helper: Delete a random character in the current paragraph
  async function deleteRandomCharacter() {
    const info = await getCurrentParagraphInfo();
    if (info.length === 0) return false;

    // Move to a random position in the paragraph
    const randomPos = Math.floor(Math.random() * info.length);

    // Move to start of paragraph first
    await page.keyboard.press("Home");
    sleep(0.05);

    // Move to random position using ArrowRight
    for (let i = 0; i < randomPos; i++) {
      await page.keyboard.press("ArrowRight");
    }
    sleep(0.05);

    // Delete character
    await page.keyboard.press("Delete");
    sleep(0.1);

    return true;
  }

  // Helper: Insert a random character at a random position in the current paragraph
  async function insertRandomCharacter() {
    const info = await getCurrentParagraphInfo();

    // Generate random position (allow inserting even in empty paragraph)
    const randomPos =
      info.length > 0 ? Math.floor(Math.random() * info.length) : 0;

    // Move to start of paragraph first
    await page.keyboard.press("Home");
    sleep(0.05);

    // Move to random position
    for (let i = 0; i < randomPos; i++) {
      await page.keyboard.press("ArrowRight");
    }
    sleep(0.05);

    // Insert random character (a-z)
    const randomChar = String.fromCharCode(97 + Math.floor(Math.random() * 26));
    await page.keyboard.type(randomChar);
    sleep(0.1);

    return true;
  }

  // Helper: Get random count between 1-8
  function getRandomOperationCount() {
    return Math.floor(Math.random() * 8) + 1;
  }

  // Helper: Process a single paragraph with deletions and insertions
  async function processParagraph() {
    // Generate random counts for this paragraph
    const deletionsCount = getRandomOperationCount();
    const insertionsCount = getRandomOperationCount();

    console.log(
      `  Deletions: ${deletionsCount}, Insertions: ${insertionsCount}`,
    );

    // Perform deletions
    for (let i = 0; i < deletionsCount; i++) {
      await deleteRandomCharacter();
      sleep(0.2);
    }

    // Perform insertions
    for (let i = 0; i < insertionsCount; i++) {
      await insertRandomCharacter();
      sleep(0.2);
    }
  }

  try {
    await page.goto(`${BASE_WEB_URL}/documents/${documentName}?token=${token}`);
    sleep(5);

    const editor = page.locator('[data-testid="ink-editor"]');
    await editor.click();
    sleep(1);

    const startTime = Date.now();
    const durationMs = waitTimeInSeconds * 1000;

    while (Date.now() - startTime < durationMs) {
      // Get current paragraph count
      const totalParagraphs = await getParagraphCount();

      if (totalParagraphs === 0) {
        console.log("No paragraphs found in document");
        sleep(cycleDelay);
        continue;
      }

      // Calculate starting paragraph (nth from last)
      const startParagraph = Math.max(1, totalParagraphs - nthFromLast + 1);

      // Process from startParagraph to the last paragraph
      for (let i = startParagraph; i <= totalParagraphs; i++) {
        // Check if time is up
        if (Date.now() - startTime >= durationMs) {
          break;
        }

        console.log(`Processing paragraph ${i} of ${totalParagraphs}`);

        // Navigate to the paragraph
        await navigateToParagraph(i);
        sleep(0.3);

        // Process the paragraph
        await processParagraph();

        // Delay before moving to next paragraph
        sleep(cycleDelay);
      }

      // Completed one cycle, wait before starting next cycle
      console.log("Completed one cycle, starting again...");
      sleep(cycleDelay);
    }

    console.log("RealtimeCorrector completed");
  } catch (error) {
    console.error(
      `Realtime corrector error for document "${documentName}":`,
      error,
    );
    throw error;
  } finally {
    await page.close();
  }
}
