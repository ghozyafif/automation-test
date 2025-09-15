import { Page, Locator, expect } from "@playwright/test";

export class LandingPage {
  readonly page: Page;
  readonly mainHeading: Locator;
  readonly mainDescription: Locator;
  readonly demoButton: Locator;
  readonly featuresSection: Locator;
  readonly whyKorikaSection: Locator;
  readonly useCasesSection: Locator;
  readonly contactSection: Locator;

  constructor(page: Page) {
    this.page = page;
    this.mainHeading = page.getByRole("heading", {
      name: "Chatbot AI yang mengutamakan privasi, kecepatan, dan fleksibilitas",
    });
    this.mainDescription = page.getByText(
      "KORIKAChat adalah platform chatbot berbasis Agentic AI"
    );
    this.demoButton = page.getByRole("link", { name: "Coba Sekarang" });
    this.featuresSection = page
      .getByRole("heading", { name: "Fitur", exact: true })
      .first();
    this.whyKorikaSection = page.getByRole("heading", {
      name: "Mengapa KORIKAChat?",
    });
    this.useCasesSection = page.getByRole("heading", {
      name: "Contoh Penggunaan KORIKAChat",
    });
    this.contactSection = page.getByText("Contact Us");
  }

  async goto() {
    await this.page.goto("https://korikachat.korika.id/");
    await this.page.waitForLoadState("networkidle");
  }

  async clickDemoButton() {
    await this.demoButton.click();
  }

  async verifyPageLoad() {
    await expect(this.page).toHaveTitle("KORIKAChat");
    await expect(this.mainHeading).toBeVisible();
    await expect(this.mainDescription).toBeVisible();
    await expect(this.demoButton).toBeVisible();
  }

  async verifyFeaturesSection() {
    await expect(this.featuresSection).toBeVisible();

    // Verify key features
    const features = [
      "Arsitektur yang Utamakan Privasi dengan PII Masking",
      "Fitur Ganti LLM Sesuai Kebutuhan",
      "Integrasi Data Internal dan Multimedia",
      "Agent yang Canggih",
      "Integrasi yang Mudah",
      "Dukungan Bahasa yang Lebih Luas",
    ];

    for (const feature of features) {
      await expect(
        this.page.getByRole("heading", { name: feature })
      ).toBeVisible();
    }
  }

  async verifyWhyKorikaSection() {
    await expect(this.whyKorikaSection).toBeVisible();

    const benefits = [
      "Privasi DataTerjamin",
      "Mendukung Self-hosted",
      "Integrasi mudah ke aplikasi lain",
      "Go-live dalam hitungan jam",
      "Harga Terjangkau",
    ];

    for (const benefit of benefits) {
      await expect(this.page.getByText(benefit)).toBeVisible();
    }
  }

  async verifyUseCasesSection() {
    await expect(this.useCasesSection).toBeVisible();

    const useCases = [
      "Pemerintah",
      "Perbankan dan Sektor Keuangan",
      "Pelaku Usaha Lainnya",
    ];

    for (const useCase of useCases) {
      await expect(
        this.page.getByRole("heading", { name: useCase })
      ).toBeVisible();
    }
  }

  async verifyContactSection() {
    await expect(this.contactSection).toBeVisible();
    await expect(
      this.page.getByRole("heading", { name: "sekretariat@korika.id" })
    ).toBeVisible();
  }
}
