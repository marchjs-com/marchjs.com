// A free moment of the page, in a module of its own: preview-host.tsx (on every page with an IDE example) and the
// layouts wait for it without importing march-ide.tsx (that would bring the whole topic list to those pages).
/** Resolves when the browser has a free moment (at the latest after `ms`): heavy work waits for the page's own
 * transition and paints instead of blocking them. */
export const idle = (ms = 500): Promise<void> => new Promise((r) => {
  const g = globalThis as typeof globalThis & { requestIdleCallback?: (f: () => void, o?: { timeout: number }) => number };
  if (g.requestIdleCallback) g.requestIdleCallback(() => r(), { timeout: ms }); else setTimeout(r, 50);
});
