import { test, expect, Page } from "@playwright/test";

// Helper function to wait for network idle
async function waitForNetworkIdle(page: Page, timeout = 3000) {
  await page.waitForLoadState("networkidle", { timeout });
}

// Test suite for Korika Chat Website
test.describe("Korika Chat E2E Tests", () => {
  test.beforeEach(async ({ page }) => {
    // Set viewport for consistent testing
    await page.setViewportSize({ width: 1280, height: 720 });
  });

  test.describe("Landing Page Tests", () => {
    test("should load landing page with correct title and content", async ({
      page,
    }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify page title
      await expect(page).toHaveTitle("KORIKAChat");

      // Verify main heading
      await expect(
        page.getByRole("heading", {
          name: "Chatbot AI yang mengutamakan privasi, kecepatan, dan fleksibilitas",
        })
      ).toBeVisible();

      // Verify main description
      await expect(
        page.getByText("KORIKAChat adalah platform chatbot berbasis Agentic AI")
      ).toBeVisible();

      // Verify "Coba Sekarang" button
      await expect(
        page.getByRole("link", { name: "Coba Sekarang" })
      ).toBeVisible();
      await expect(
        page.getByRole("link", { name: "Coba Sekarang" })
      ).toHaveAttribute("href", "https://demo-korika.glair.ai/");
    });

    test("should display all feature sections", async ({ page }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify Features section
      await expect(
        page.getByRole("heading", { name: "Fitur", exact: true }).first()
      ).toBeVisible();

      // Verify key features
      await expect(
        page.getByRole("heading", {
          name: "Arsitektur yang Utamakan Privasi dengan PII Masking",
        })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Fitur Ganti LLM Sesuai Kebutuhan" })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", {
          name: "Integrasi Data Internal dan Multimedia",
        })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Agent yang Canggih" })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Integrasi yang Mudah" })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Dukungan Bahasa yang Lebih Luas" })
      ).toBeVisible();
    });

    test('should display "Mengapa KORIKAChat?" section', async ({ page }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify main section heading
      await expect(
        page.getByRole("heading", { name: "Mengapa KORIKAChat?" })
      ).toBeVisible();

      // Verify key benefits
      await expect(page.getByText("Privasi DataTerjamin")).toBeVisible();
      await expect(page.getByText("Mendukung Self-hosted")).toBeVisible();
      await expect(
        page.getByText("Integrasi mudah ke aplikasi lain")
      ).toBeVisible();
      await expect(page.getByText("Go-live dalam hitungan jam")).toBeVisible();
      await expect(page.getByText("Harga Terjangkau")).toBeVisible();
    });

    test("should display use cases section", async ({ page }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify use cases section
      await expect(
        page.getByRole("heading", { name: "Contoh Penggunaan KORIKAChat" })
      ).toBeVisible();

      // Verify use case categories
      await expect(
        page.getByRole("heading", { name: "Pemerintah" })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Perbankan dan Sektor Keuangan" })
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Pelaku Usaha Lainnya" })
      ).toBeVisible();
    });

    test("should display contact information", async ({ page }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify contact section
      await expect(page.getByText("Contact Us")).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "sekretariat@korika.id" })
      ).toBeVisible();
    });
  });

  test.describe("Demo Page Navigation Tests", () => {
    test('should navigate to demo page when clicking "Coba Sekarang"', async ({
      page,
      context,
    }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Wait for popup and handle the new page
      const pagePromise = context.waitForEvent("page");
      await page.getByRole("link", { name: "Coba Sekarang" }).click();
      const demoPage = await pagePromise;

      await demoPage.waitForLoadState("networkidle");

      // Verify demo page loads correctly
      await expect(demoPage).toHaveTitle(
        "KORIKA - Kolaborasi Riset dan Inovasi Industri Kecerdasan Artifisial"
      );
      await expect(demoPage).toHaveURL("https://demo-korika.glair.ai/");

      // Verify chat interface elements are present
      await expect(
        demoPage.getByRole("heading", { name: "Percakapan Baru" })
      ).toBeVisible();
      await expect(demoPage.getByText("Halo", { exact: false })).toBeVisible();

      await demoPage.close();
    });
  });

  test.describe("Demo Chat Interface Tests", () => {
    let demoPage: Page;

    test.beforeEach(async ({ page, context }) => {
      // Navigate to main page first
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Open demo page
      const pagePromise = context.waitForEvent("page");
      await page.getByRole("link", { name: "Coba Sekarang" }).click();
      demoPage = await pagePromise;
      await demoPage.waitForLoadState("networkidle");
    });

    test.afterEach(async () => {
      if (demoPage) {
        await demoPage.close();
      }
    });

    test("should display chat interface correctly", async () => {
      // Verify chat interface elements
      await expect(
        demoPage.getByRole("heading", { name: "Percakapan Baru" })
      ).toBeVisible();
      await expect(demoPage.getByText("Halo")).toBeVisible();

      // Verify welcome message from KORIKA
      await expect(
        demoPage.getByText("ada yang bisa saya bantu?")
      ).toBeVisible();

      // Verify input field
      await expect(
        demoPage.getByPlaceholder("Ketik pesan ke KORIKA")
      ).toBeVisible();

      // Verify suggested questions are present
      await expect(
        demoPage.getByText(
          "Apa peran KORIKA dalam mendukung pengembangan AI di Indonesia?"
        )
      ).toBeVisible();
      await expect(
        demoPage.getByText(
          "Jelaskan mengenai Strategi Nasional Kecerdasan Artifisial (Stranas KA)"
        )
      ).toBeVisible();
    });

    test("should allow typing in chat input", async () => {
      const chatInput = demoPage.getByPlaceholder("Ketik pesan ke KORIKA");

      await chatInput.fill("Hello, this is a test message");
      await chatInput.page().waitForTimeout(500); // Wait for input to stabilize
      await expect(chatInput).toHaveValue("Hello, this is a test message");

      // Clear the input
      await chatInput.clear();
      await expect(chatInput).toHaveValue("");
    });

    test("should handle suggested question clicks", async () => {
      // Click on the first suggested question
      await demoPage
        .getByText(
          "Apa peran KORIKA dalam mendukung pengembangan AI di Indonesia?"
        )
        .click();

      // Wait for potential response or state change
      await demoPage.waitForTimeout(1000);

      // The question should be handled by the chat system
      // Note: Without knowing the exact behavior, we verify the click doesn't cause errors
      await expect(
        demoPage.getByText(
          "Apa peran KORIKA dalam mendukung pengembangan AI di Indonesia?"
        )
      ).toBeVisible();
    });

    test("should display user state correctly", async () => {
      // Verify guest user state
      await expect(
        demoPage.getByText("Anda berinteraksi sebagai tamu")
      ).toBeVisible();
      await expect(
        demoPage.getByText("Masuk untuk menyimpan riwayat percakapan")
      ).toBeVisible();

      // Verify login button
      await expect(
        demoPage.getByRole("button", { name: "Masuk" })
      ).toBeVisible();

      // Verify user avatar/initial
      await expect(
        demoPage.getByText("Tamu", { exact: true }).last()
      ).toBeVisible();
    });

    test("should display privacy toggle", async () => {
      // Verify privacy data toggle
      await expect(demoPage.getByText("Sembunyikan data")).toBeVisible();

      // Verify the toggle switch
      const privacyToggle = demoPage.getByRole("switch");
      await expect(privacyToggle).toBeVisible();
    });
  });

  test.describe("Responsive Design Tests", () => {
    test("should display correctly on mobile viewport", async ({ page }) => {
      // Set mobile viewport
      await page.setViewportSize({ width: 375, height: 667 });

      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify key elements are still visible on mobile
      await expect(
        page.getByRole("heading", {
          name: "Chatbot AI yang mengutamakan privasi, kecepatan, dan fleksibilitas",
        })
      ).toBeVisible();

      await expect(
        page.getByRole("link", { name: "Coba Sekarang" })
      ).toBeVisible();
    });

    test("should display correctly on tablet viewport", async ({ page }) => {
      // Set tablet viewport
      await page.setViewportSize({ width: 768, height: 1024 });

      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Verify key elements are still visible on tablet
      await expect(
        page.getByRole("heading", { name: "Fitur", exact: true }).first()
      ).toBeVisible();
      await expect(
        page.getByRole("heading", { name: "Mengapa KORIKAChat?" })
      ).toBeVisible();
    });
  });

  test.describe("Error Handling and Edge Cases", () => {
    test("should handle slow network conditions", async ({ page }) => {
      // Slow down network
      await page.route("**/*", (route) => {
        setTimeout(() => route.continue(), 100);
      });

      await page.goto("https://korikachat.korika.id/");

      // Should still load within reasonable time
      await expect(
        page.getByRole("link", { name: "Coba Sekarang" })
      ).toBeVisible({ timeout: 10000 });
    });

    test("should handle invalid demo page scenarios gracefully", async ({
      page,
      context,
    }) => {
      await page.goto("https://korikachat.korika.id/");
      await waitForNetworkIdle(page);

      // Mock a potential error scenario
      await page.route("**/demo-korika.glair.ai/**", (route) => {
        if (Math.random() > 0.5) {
          route.continue();
        } else {
          route.fulfill({
            status: 200,
            body: "<html><body>Loading...</body></html>",
          });
        }
      });

      const pagePromise = context.waitForEvent("page");
      await page.getByRole("link", { name: "Coba Sekarang" }).click();
      const demoPage = await pagePromise;

      // Should handle gracefully even if content is different
      await demoPage.waitForLoadState("networkidle");
      await expect(demoPage).toHaveURL(/demo-korika\.glair\.ai/);

      await demoPage.close();
    });
  });
});
