import { test } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';
import { EditorPage } from '../pages/EditorPage';

test('complete video editing workflow', async ({ page }) => {
  const loginPage = new LoginPage(page);
  const dashboardPage = new DashboardPage(page);
  const editorPage = new EditorPage(page);

  // 1. Login
  await loginPage.goto();

  await loginPage.login(
    process.env.TRUPEER_EMAIL!,
    process.env.TRUPEER_PASSWORD!
  );

  // 2. Dashboard
  await dashboardPage.expectDashboard();
  await dashboardPage.closeOnboardingPopup();

  // 3. Open existing video
  await dashboardPage.openExistingVideo();

  // 4. Verify editor
  await editorPage.expectEditorLoaded();

  // 5. Modify script with AI
  await editorPage.modifyScript('Make it more concise');

  // 6. Keep the AI-generated changes
  await editorPage.keepChanges();

  // 7. Negative scenario:
  // Submit an empty AI rewrite prompt.
  // Trupeer currently accepts the empty prompt.
  await editorPage.openRewriteAgain();
  await editorPage.submitEmptyRewrite();

  // 8. Editor interaction: add a zoom
  await editorPage.addZoom();
});