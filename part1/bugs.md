# Trupeer Exploratory Testing — Bug Report

## Environment

- OS: Windows 11
- Browser: Chrome
- Application: Trupeer Web App
- Account: Free account
- Date tested: 15 August 2026

---

## BUG-001 — Empty AI rewrite prompt can be submitted

**Severity:** Medium

### Steps to Reproduce

1. Open an existing video in the Trupeer editor.
2. Open the **Rewrite with AI** panel.
3. Leave the prompt field completely empty (`0/300` characters).
4. Click **Rewrite script**.
5. Wait for the AI operation to complete.

### Expected Behaviour

The application should prevent submission of an empty prompt and display a validation message indicating that a prompt is required.

### Actual Behaviour

The empty prompt is accepted and the AI rewrite operation is submitted. The application proceeds to the rewrite/change-review state despite the prompt containing no text.

The same behaviour was also observed in the Document editor's **Rewrite with AI** flow.

### Severity Rationale

**Medium** — The application accepts an invalid input and performs an unnecessary AI operation, potentially consuming user resources/time. It does not appear to cause data loss or prevent the user from continuing.

### Evidence

See:
- `screenshots/bug1-empty-ai.png`

---

## BUG-002 — Backspace in Zoom level control deletes the entire Zoom effect

**Severity:** High

### Steps to Reproduce

1. Open an existing video in the Trupeer editor.
2. Open **Zooms**.
3. Select an existing Zoom effect on the timeline.
4. Click inside the Zoom level value control.
5. Press **Backspace** once.

### Expected Behaviour

The Backspace key should either modify the focused control safely or have no destructive effect. The existing Zoom effect should remain on the timeline.

### Actual Behaviour

Pressing Backspace while the Zoom level control is focused causes the entire Zoom effect to be deleted from the timeline.

### Severity Rationale

**High** — A normal keyboard action unexpectedly performs a destructive editor operation. This can cause users to lose an existing edit and the deletion occurs without an apparent confirmation.

### Evidence

- `screenshots/bug2-zoom-before.png`
- `screenshots/bug2-zoom-after.png`

---

## BUG-003 — Visual changes are not reflected on the first reopen

**Severity:** Medium

### Steps to Reproduce

1. Open an existing video in the Trupeer editor.
2. Navigate to **Visuals**.
3. Select a different visual.
4. Wait for the change to finish applying.
5. Wait an additional 10 seconds.
6. Navigate away from the editor.
7. Reopen the same video.
8. Observe the visual.
9. Navigate away and reopen the video again.

### Expected Behaviour

After the visual change has been applied, reopening the video should immediately display the newly selected visual.

### Actual Behaviour

On the first reopen, the previous visual is displayed even after waiting for the change to complete before navigating away.

After navigating away and reopening the video a second time, the newly selected visual is displayed.

### Severity Rationale

**Medium** — The saved state eventually appears, but the first reopen presents stale information to the user. This can make users believe that their change was not saved and can lead to duplicate or conflicting edits.

### Evidence

- `screenshots/bug3-visual-before.png`
- `screenshots/bug3-visual-after.png`