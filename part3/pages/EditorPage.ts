import { Page, expect } from '@playwright/test';

export class EditorPage {
  constructor(private page: Page) { }

  async expectEditorLoaded() {
    await expect(
      this.page.getByRole('tab', { name: 'Script' })
    ).toBeVisible({
      timeout: 15000,
    });
  }

  async modifyScript(prompt: string) {
    await this.page
      .getByRole('button')
      .filter({ hasText: /^$/ })
      .nth(2)
      .click();

    await this.page
      .getByRole('textbox', { name: 'e.g. Make it more' })
      .fill(prompt);

    await this.page
      .getByRole('button', { name: 'Rewrite script' })
      .click();

    await expect(
      this.page.getByRole('button', { name: 'Keep changes' })
    ).toBeVisible({
      timeout: 30000,
    });
  }

  async keepChanges() {
    await this.page
      .getByRole('button', { name: 'Keep changes' })
      .click();
  }

  async openRewriteAgain() {
    const rewriteButton = this.page
      .getByRole('button')
      .filter({ hasText: /^$/ })
      .nth(2);

    await expect(rewriteButton).toBeVisible({
      timeout: 10000,
    });

    await rewriteButton.click();
  }

  async submitEmptyRewrite() {
    // Do not enter a prompt.
    await this.page
      .getByRole('button', { name: 'Rewrite script' })
      .click();

    // Trupeer currently accepts an empty prompt.
    await expect(
      this.page.getByRole('button', { name: 'Keep changes' })
    ).toBeVisible({
      timeout: 30000,
    });
  }
  async getScript(): Promise<string> {
    const script = this.page.getByRole('paragraph').first();

    await expect(script).toBeVisible({
      timeout: 15000,
    });

    return await script.innerText();
  }

  async rewriteScript(prompt: string): Promise<string> {
    // Open Modify Script with AI
    await this.page
      .getByRole('button')
      .filter({ hasText: /^$/ })
      .nth(2)
      .click();

    // Enter prompt
    await this.page
      .getByRole('textbox', { name: 'e.g. Make it more' })
      .fill(prompt);

    // Submit
    await this.page
      .getByRole('button', { name: 'Rewrite script' })
      .click();

    // Wait for AI result
    await expect(
      this.page.getByRole('button', { name: 'Keep changes' })
    ).toBeVisible({
      timeout: 30000,
    });

    // Capture the generated script
    const modifiedScript = await this.page
      .getByRole('paragraph')
      .first()
      .innerText();

    return modifiedScript;
  }
  async addZoom() {
    await this.page
      .getByRole('tab', { name: 'Zooms' })
      .click();

    const zoom = this.page
      .locator('div')
      .filter({ hasText: /^Zoom$/ })
      .nth(1);

    await expect(zoom).toBeVisible();
    await zoom.click();

    const slider = this.page.getByRole('slider').first();

    await expect(slider).toBeVisible();

    await slider.fill('155');

    // Verify the zoom level was actually changed
    await expect(slider).toHaveValue('155');

    // Verify that the zoom effect was applied
    await expect(
      this.page.getByRole('button', { name: 'Delete zoom' })
    ).toBeVisible();

    await expect(
      this.page.locator('div').filter({ hasText: /^Zoom$/ }).nth(1)
    ).toBeVisible();
  }
}