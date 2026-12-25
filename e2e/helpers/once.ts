import { test } from "@playwright/test";

/** For answers that do not depend on the window, and for tests that set their own: asked in the desktop project only. */
export function onDesktopOnly() {
  test.skip(test.info().project.name !== "desktop", "the same on every screen, checked in the desktop project");
}
