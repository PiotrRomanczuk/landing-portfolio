import type { Locator } from "@playwright/test";

/** Rows in which the words of two parts touch. Measured by the words: a box can be narrower than what stands in it. */
export const touching = (rows: Locator) =>
  rows.evaluateAll((all) =>
    all.flatMap((row) => {
      const words = [...row.children].map((part) => {
        const range = document.createRange();
        range.selectNodeContents(part);
        return range.getBoundingClientRect();
      });
      const isCrowded = words.some((one, at) =>
        words.slice(at + 1).some((next) => one.right + 5 > next.left && next.right + 5 > one.left && one.bottom > next.top && next.bottom > one.top),
      );
      return isCrowded ? [row.textContent] : [];
    }),
  );
