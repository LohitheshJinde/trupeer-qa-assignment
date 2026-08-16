import { Page, expect } from '@playwright/test';

export class DashboardPage {
  constructor(private page: Page) { }

  async expectDashboard() {
    await expect(
      this.page.getByRole('heading', {
        name: /Welcome back/i
      })
    ).toBeVisible({ timeout: 15000 });
  }

  async closeOnboardingPopup() {

    await this.page.getByRole('button', { name: 'Close' }).click();
  }


  async openExistingVideo() {
    const video = this.page.getByText(
      /Trupeer\.ai Video Recording/i
    );

    await expect(video).toBeVisible({ timeout: 15000 });
    await video.click();
  }

  async reopenVideo() {
    await this.page.goto('https://app.trupeer.ai/');

    await this.expectDashboard();

    await this.openExistingVideo();
  }
}