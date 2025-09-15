import { test, expect } from "@playwright/test";
import { LandingPage } from "./pages/LandingPage";
import { DemoPage } from "./pages/DemoPage";
import { TestUtils } from "./utils/TestUtils";

test.describe("Korika Chat Performance Tests", () => {
  test.beforeEach(async ({ page }) => {
    await TestUtils.setViewport(
      page,
      TestUtils.VIEWPORTS.DESKTOP.width,
      TestUtils.VIEWPORTS.DESKTOP.height
    );
  });

  test("should measure page load performance", async ({ page }) => {
    const landingPage = new LandingPage(page);

    // Start performance measurement
    const startTime = performance.now();

    await landingPage.goto();
    await landingPage.verifyPageLoad();

    const endTime = performance.now();
    const loadTime = endTime - startTime;

    console.log(`Landing page load time: ${loadTime.toFixed(2)}ms`);
    expect(loadTime).toBeLessThan(5000); // Should load within 5 seconds
  });

  test("should measure demo page performance", async ({ page, context }) => {
    const landingPage = new LandingPage(page);
    await landingPage.goto();

    const startTime = performance.now();

    const newPage = await TestUtils.handleNewPage(context, async () => {
      await landingPage.clickDemoButton();
    });

    const demoPage = new DemoPage(newPage);
    await demoPage.waitForLoad();
    await demoPage.verifyChatInterface();

    const endTime = performance.now();
    const loadTime = endTime - startTime;

    console.log(`Demo page load time: ${loadTime.toFixed(2)}ms`);
    expect(loadTime).toBeLessThan(8000); // Should load within 8 seconds

    await demoPage.close();
  });

  test("should handle multiple concurrent users", async ({ browser }) => {
    const contexts = await Promise.all([
      browser.newContext(),
      browser.newContext(),
      browser.newContext(),
    ]);

    const pages = await Promise.all(
      contexts.map((context) => context.newPage())
    );

    const landingPages = pages.map((page) => new LandingPage(page));

    // Simulate concurrent users
    const startTime = performance.now();

    await Promise.all(
      landingPages.map(async (landingPage, index) => {
        await landingPage.goto();
        await landingPage.verifyPageLoad();
        console.log(`User ${index + 1} completed loading`);
      })
    );

    const endTime = performance.now();
    const totalTime = endTime - startTime;

    console.log(`All 3 concurrent users loaded in: ${totalTime.toFixed(2)}ms`);
    expect(totalTime).toBeLessThan(15000); // All should load within 15 seconds

    // Cleanup
    await Promise.all(contexts.map((context) => context.close()));
  });

  test("should monitor network requests", async ({ page }) => {
    const requests: any[] = [];
    const responses: any[] = [];

    // Monitor network activity
    page.on("request", (request) => {
      requests.push({
        url: request.url(),
        method: request.method(),
        resourceType: request.resourceType(),
      });
    });

    page.on("response", (response) => {
      responses.push({
        url: response.url(),
        status: response.status(),
        statusText: response.statusText(),
      });
    });

    const landingPage = new LandingPage(page);
    await landingPage.goto();
    await landingPage.verifyPageLoad();

    console.log(`Total requests: ${requests.length}`);
    console.log(`Total responses: ${responses.length}`);

    // Verify no failed requests
    const failedRequests = responses.filter((r) => r.status >= 400);
    expect(failedRequests.length).toBe(0);

    // Verify reasonable number of requests
    expect(requests.length).toBeLessThan(50); // Should not make excessive requests
  });

  test("should measure resource loading times", async ({ page }) => {
    const resourceTimings: any[] = [];
    const requestStartTimes = new Map<string, number>();

    page.on("request", (request) => {
      requestStartTimes.set(request.url(), Date.now());
    });

    page.on("response", (response) => {
      const startTime = requestStartTimes.get(response.url());
      if (startTime) {
        const endTime = Date.now();
        const duration = endTime - startTime;

        resourceTimings.push({
          url: response.url(),
          status: response.status(),
          duration: duration,
        });
      }
    });

    const landingPage = new LandingPage(page);
    await landingPage.goto();
    await landingPage.verifyPageLoad();

    // Check for slow resources
    const slowResources = resourceTimings.filter((r) => r.duration > 3000);

    console.log(`Slow resources (>3s): ${slowResources.length}`);
    slowResources.forEach((resource) => {
      console.log(`Slow resource: ${resource.url} - ${resource.duration}ms`);
    });

    // Generally, there shouldn't be too many slow resources
    expect(slowResources.length).toBeLessThan(3);
  });
});
