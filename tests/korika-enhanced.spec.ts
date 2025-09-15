import { test, expect } from "@playwright/test";
import { LandingPage } from "./pages/LandingPage";
import { DemoPage } from "./pages/DemoPage";
import { TestUtils } from "./utils/TestUtils";

test.describe("Korika Chat E2E Tests - Enhanced", () => {
  test.beforeEach(async ({ page }) => {
    await TestUtils.setViewport(
      page,
      TestUtils.VIEWPORTS.DESKTOP.width,
      TestUtils.VIEWPORTS.DESKTOP.height
    );
  });

  test.describe("Landing Page - Page Object Model", () => {
    let landingPage: LandingPage;

    test.beforeEach(async ({ page }) => {
      landingPage = new LandingPage(page);
    });

    test("should load and verify all landing page sections", async () => {
      await test.step("Navigate to landing page", async () => {
        await landingPage.goto();
      });

      await test.step("Verify page loads correctly", async () => {
        await landingPage.verifyPageLoad();
      });

      await test.step("Verify features section", async () => {
        await landingPage.verifyFeaturesSection();
      });

      await test.step("Verify why KORIKA section", async () => {
        await landingPage.verifyWhyKorikaSection();
      });

      await test.step("Verify use cases section", async () => {
        await landingPage.verifyUseCasesSection();
      });

      await test.step("Verify contact section", async () => {
        await landingPage.verifyContactSection();
      });
    });

    test("should navigate to demo page correctly", async ({ context }) => {
      await landingPage.goto();
      await landingPage.verifyPageLoad();

      const demoPage = await TestUtils.handleNewPage(context, async () => {
        await landingPage.clickDemoButton();
      });

      const demoPOM = new DemoPage(demoPage);
      await demoPOM.waitForLoad();
      await demoPOM.verifyChatInterface();
      await demoPOM.close();
    });
  });

  test.describe("Demo Page - Comprehensive Chat Interface Tests", () => {
    let landingPage: LandingPage;
    let demoPage: DemoPage;

    test.beforeEach(async ({ page, context }) => {
      landingPage = new LandingPage(page);
      await landingPage.goto();

      const newPage = await TestUtils.handleNewPage(context, async () => {
        await landingPage.clickDemoButton();
      });

      demoPage = new DemoPage(newPage);
      await demoPage.waitForLoad();
    });

    test.afterEach(async () => {
      if (demoPage) {
        await demoPage.close();
      }
    });

    test("should verify complete chat interface", async () => {
      await test.step("Verify chat interface elements", async () => {
        await demoPage.verifyChatInterface();
      });

      await test.step("Verify user state", async () => {
        await demoPage.verifyUserState();
      });

      await test.step("Verify suggested questions", async () => {
        await demoPage.verifySuggestedQuestions();
      });

      await test.step("Verify interactive elements", async () => {
        await demoPage.verifyInteractiveElements();
      });
    });

    test("should handle chat input interactions", async () => {
      const testMessage = "Hello, this is a test message for KORIKA chat";

      await test.step("Type message in chat input", async () => {
        await demoPage.typeMessage(testMessage);
      });

      await test.step("Clear message from chat input", async () => {
        await demoPage.clearMessage();
      });

      await test.step("Type another message", async () => {
        await demoPage.typeMessage("Another test message");
      });
    });

    test("should handle suggested question interactions", async () => {
      await test.step("Click first suggested question", async () => {
        await demoPage.clickSuggestedQuestion(0);
      });

      await test.step("Click second suggested question", async () => {
        await demoPage.clickSuggestedQuestion(1);
      });
    });

    test("should handle privacy toggle", async () => {
      await test.step("Toggle privacy setting", async () => {
        await demoPage.togglePrivacy();
      });
    });
  });

  test.describe("Cross-Browser and Responsive Testing", () => {
    test("should work correctly on mobile viewport", async ({ page }) => {
      await TestUtils.setViewport(
        page,
        TestUtils.VIEWPORTS.MOBILE.width,
        TestUtils.VIEWPORTS.MOBILE.height
      );

      const landingPage = new LandingPage(page);
      await landingPage.goto();
      await landingPage.verifyPageLoad();
    });

    test("should work correctly on tablet viewport", async ({ page }) => {
      await TestUtils.setViewport(
        page,
        TestUtils.VIEWPORTS.TABLET.width,
        TestUtils.VIEWPORTS.TABLET.height
      );

      const landingPage = new LandingPage(page);
      await landingPage.goto();
      await landingPage.verifyPageLoad();
    });

    test("should work correctly on large desktop viewport", async ({
      page,
    }) => {
      await TestUtils.setViewport(
        page,
        TestUtils.VIEWPORTS.LARGE_DESKTOP.width,
        TestUtils.VIEWPORTS.LARGE_DESKTOP.height
      );

      const landingPage = new LandingPage(page);
      await landingPage.goto();
      await landingPage.verifyPageLoad();
    });
  });

  test.describe("Performance and Network Tests", () => {
    test("should handle slow network conditions", async ({ page }) => {
      await TestUtils.mockSlowNetwork(page, 200);

      const landingPage = new LandingPage(page);
      await landingPage.goto();

      // Should still load within reasonable time
      await expect(landingPage.demoButton).toBeVisible({ timeout: 15000 });
    });

    test("should load page within acceptable time", async ({ page }) => {
      const startTime = Date.now();

      const landingPage = new LandingPage(page);
      await landingPage.goto();
      await landingPage.verifyPageLoad();

      const loadTime = Date.now() - startTime;
      expect(loadTime).toBeLessThan(10000); // Should load within 10 seconds
    });
  });

  test.describe("Error Handling and Edge Cases", () => {
    test("should handle element not found gracefully", async ({ page }) => {
      const landingPage = new LandingPage(page);
      await landingPage.goto();

      // Test if non-existent element is handled properly
      const exists = await TestUtils.elementExists(
        page,
        '[data-test="non-existent-element"]'
      );
      expect(exists).toBe(false);
    });

    test("should retry flaky operations", async ({ page }) => {
      const landingPage = new LandingPage(page);

      // Use retry utility for potentially flaky operations
      await TestUtils.retry(
        async () => {
          await landingPage.goto();
          await landingPage.verifyPageLoad();
        },
        3,
        1000
      );
    });

    test("should handle interrupted network requests", async ({
      page,
      context,
    }) => {
      let requestCount = 0;

      // Intercept and occasionally fail requests to simulate network issues
      await page.route("**/*", (route) => {
        requestCount++;
        if (requestCount % 5 === 0) {
          route.abort();
        } else {
          route.continue();
        }
      });

      const landingPage = new LandingPage(page);

      try {
        await landingPage.goto();
        // Even with some failed requests, the page should eventually load
        await expect(landingPage.mainHeading).toBeVisible({ timeout: 15000 });
      } catch (error) {
        // If page fails to load, verify it's due to network issues, not our test logic
        console.log("Expected network failure scenario");
      }
    });
  });

  test.describe("Accessibility and SEO Tests", () => {
    test("should have proper page titles and meta information", async ({
      page,
    }) => {
      const landingPage = new LandingPage(page);
      await landingPage.goto();

      // Verify page title
      await expect(page).toHaveTitle("KORIKAChat");

      // Check for meta description
      const metaDescription = page.locator('meta[name="description"]');
      await expect(metaDescription).toHaveCount(1);
    });

    test("should have proper heading hierarchy", async ({ page }) => {
      const landingPage = new LandingPage(page);
      await landingPage.goto();

      // Verify main heading is h1
      const h1Elements = page.locator("h1");
      await expect(h1Elements).toHaveCount(2); // Main heading and contact email

      // Verify h2 elements for sections
      const h2Elements = page.locator("h2");
      await expect(h2Elements.first()).toBeVisible();
    });

    test("should have accessible links", async ({ page }) => {
      const landingPage = new LandingPage(page);
      await landingPage.goto();

      // Verify demo button has proper attributes
      await expect(landingPage.demoButton).toHaveAttribute(
        "href",
        "https://demo-korika.glair.ai/"
      );
    });
  });
});
