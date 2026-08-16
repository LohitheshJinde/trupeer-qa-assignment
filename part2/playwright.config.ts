import { defineConfig } from '@playwright/test';
import dotenv from 'dotenv';

dotenv.config();

export default defineConfig({
  testDir: './tests',

  use: {
    baseURL: 'https://app.trupeer.ai',
    headless: false,
    screenshot: 'only-on-failure',
    trace: 'retain-on-failure',
  },

  reporter: 'html',
});