import { Page } from "@playwright/test";

export class TestUtils {
  /**
   * Wait for network to be idle with custom timeout
   */
  static async waitForNetworkIdle(page: Page, timeout = 3000): Promise<void> {
    await page.waitForLoadState("networkidle", { timeout });
  }

  /**
   * Set viewport for consistent testing across different screen sizes
   */
  static async setViewport(
    page: Page,
    width: number,
    height: number
  ): Promise<void> {
    await page.setViewportSize({ width, height });
  }

  /**
   * Common viewport configurations
   */
  static readonly VIEWPORTS = {
    DESKTOP: { width: 1280, height: 720 },
    TABLET: { width: 768, height: 1024 },
    MOBILE: { width: 375, height: 667 },
    LARGE_DESKTOP: { width: 1920, height: 1080 },
  };

  /**
   * Wait for element to be stable (useful for dynamic content)
   */
  static async waitForElementStable(
    page: Page,
    selector: string,
    timeout = 5000
  ): Promise<void> {
    const element = page.locator(selector);
    await element.waitFor({ state: "visible", timeout });
    await page.waitForTimeout(500); // Small delay for stability
  }

  /**
   * Take screenshot with timestamp
   */
  static async takeTimestampedScreenshot(
    page: Page,
    name: string
  ): Promise<void> {
    const timestamp = new Date().toISOString().replace(/[:.]/g, "-");
    await page.screenshot({
      path: `screenshots/${name}-${timestamp}.png`,
      fullPage: true,
    });
  }

  /**
   * Mock slow network conditions
   */
  static async mockSlowNetwork(page: Page, delay = 100): Promise<void> {
    await page.route("**/*", (route) => {
      setTimeout(() => route.continue(), delay);
    });
  }

  /**
   * Handle popup/new tab scenarios
   */
  static async handleNewPage(
    context: any,
    triggerAction: () => Promise<void>
  ): Promise<Page> {
    const pagePromise = context.waitForEvent("page");
    await triggerAction();
    const newPage = await pagePromise;
    await newPage.waitForLoadState("networkidle");
    return newPage;
  }

  /**
   * Retry function for flaky operations
   */
  static async retry<T>(
    operation: () => Promise<T>,
    maxRetries = 3,
    delay = 1000
  ): Promise<T> {
    let lastError: Error;

    for (let i = 0; i < maxRetries; i++) {
      try {
        return await operation();
      } catch (error) {
        lastError = error as Error;
        if (i < maxRetries - 1) {
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    throw lastError!;
  }

  /**
   * Wait for text to appear with retry logic
   */
  static async waitForText(
    page: Page,
    text: string,
    timeout = 10000
  ): Promise<void> {
    await page.waitForFunction(
      (searchText) => document.body.textContent?.includes(searchText),
      text,
      { timeout }
    );
  }

  /**
   * Check if element exists without throwing error
   */
  static async elementExists(page: Page, selector: string): Promise<boolean> {
    try {
      await page.locator(selector).waitFor({ state: "visible", timeout: 1000 });
      return true;
    } catch {
      return false;
    }
  }

  /**
   * Scroll to element and ensure visibility
   */
  static async scrollToElement(page: Page, selector: string): Promise<void> {
    const element = page.locator(selector);
    await element.scrollIntoViewIfNeeded();
    await element.waitFor({ state: "visible" });
  }
}
