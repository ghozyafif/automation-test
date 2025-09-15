import { Page, Locator, expect } from "@playwright/test";

export class DemoPage {
  readonly page: Page;
  readonly newConversationHeading: Locator;
  readonly welcomeMessage: Locator;
  readonly chatInput: Locator;
  readonly sendButton: Locator;
  readonly loginButton: Locator;
  readonly guestLabel: Locator;
  readonly privacyToggle: Locator;
  readonly suggestedQuestions: Locator[];

  constructor(page: Page) {
    this.page = page;
    this.newConversationHeading = page.getByRole("heading", {
      name: "Percakapan Baru",
    });
    this.welcomeMessage = page.getByText("Halo");
    this.chatInput = page.getByPlaceholder("Ketik pesan ke KORIKA");
    this.sendButton = page.getByRole("button", { name: "Kirim" });
    this.loginButton = page.getByRole("button", { name: "Masuk" });
    this.guestLabel = page.getByText("Tamu", { exact: true }).last();
    this.privacyToggle = page.getByRole("switch");

    // Suggested questions
    this.suggestedQuestions = [
      page.getByText(
        "Apa peran KORIKA dalam mendukung pengembangan AI di Indonesia?"
      ),
    ];
  }

  async waitForLoad() {
    await this.page.waitForLoadState("networkidle");
    await expect(this.page).toHaveTitle(
      "KORIKA - Kolaborasi Riset dan Inovasi Industri Kecerdasan Artifisial"
    );
    await expect(this.page).toHaveURL("https://demo-korika.glair.ai/");
  }

  async verifyChatInterface() {
    await expect(this.newConversationHeading).toBeVisible();
    await expect(this.welcomeMessage).toBeVisible();
    await expect(
      this.page.getByText("ada yang bisa saya bantu?")
    ).toBeVisible();
    await expect(this.chatInput).toBeVisible();
  }

  async verifyUserState() {
    await expect(
      this.page.getByText("Anda berinteraksi sebagai tamu")
    ).toBeVisible();
    await expect(
      this.page.getByText("Masuk untuk menyimpan riwayat percakapan")
    ).toBeVisible();
    await expect(this.loginButton).toBeVisible();
    await expect(this.guestLabel).toBeVisible();
  }

  async verifySuggestedQuestions() {
    for (const question of this.suggestedQuestions) {
      await expect(question).toBeVisible();
    }
  }

  async verifyInteractiveElements() {
    await expect(this.chatInput).toBeVisible();
    await expect(this.privacyToggle).toBeVisible();
    await expect(this.page.getByText("Sembunyikan data")).toBeVisible();
  }

  async typeMessage(message: string) {
    await this.chatInput.fill(message);
    await this.page.waitForTimeout(500); // Wait for input to stabilize
    await expect(this.chatInput).toHaveValue(message);
  }

  async clearMessage() {
    await this.chatInput.clear();
    await expect(this.chatInput).toHaveValue("");
  }

  async clickSuggestedQuestion(index: number = 0) {
    if (index < this.suggestedQuestions.length) {
      await this.suggestedQuestions[index].click();
      await this.page.waitForTimeout(1000); // Wait for potential response
    }
  }

  async togglePrivacy() {
    await this.privacyToggle.click();
  }

  async close() {
    await this.page.close();
  }
}
