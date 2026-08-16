import { Page, expect } from '@playwright/test';

export class LoginPage {
  constructor(private page: Page) { }

  async goto() {
    await this.page.goto(
      'https://app.trupeer.ai/'
    );
  }

  async login(email: string, password: string) {
    // Signup page
    await expect(
      this.page.getByText('Got an account already? Login')
    ).toBeVisible();

    // Go from signup page to login page
    await this.page
      .getByText('Got an account already? Login')
      .click();

    // Click Login on the login page
    await this.page
      .getByRole('button', { name: 'Login' })
      .click();

    // Verify login form is displayed
    await expect(
      this.page.getByRole('heading', { name: 'Welcome back' })
    ).toBeVisible();

    await this.page
      .getByRole('textbox', { name: 'Email' })
      .fill(email);

    await this.page
      .getByRole('textbox', { name: 'Password' })
      .fill(password);

    await this.page
      .getByRole('button', {
        name: 'Continue',
        exact: true,
      })
      .click();
  }
}