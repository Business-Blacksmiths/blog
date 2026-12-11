const { test, expect } = require('@playwright/test');

test('home lists posts and a post opens', async ({ page }) => {
  await page.goto('/blog/');
  const post = page.locator('.post-link').first();
  await expect(post).toBeVisible();
  await post.click();
  await expect(page.locator('article h1')).toBeVisible();
});

test('every post: images load and internal links resolve', async ({ page, request }) => {
  await page.goto('/blog/');
  const posts = await page.locator('.post-link').evaluateAll(as => as.map(a => a.href));
  expect(posts.length).toBeGreaterThan(0);
  for (const url of posts) {
    await page.goto(url);
    for (const img of await page.locator('article img').all()) {
      expect(await img.evaluate(i => i.complete && i.naturalWidth > 0), await img.getAttribute('src')).toBe(true);
    }
    const links = await page.locator('article a[href]').evaluateAll(as =>
      as.map(a => a.href).filter(h => h.startsWith(location.origin)));
    for (const link of links) expect((await request.get(link)).ok(), link).toBe(true);
  }
});

test('no sideways scrolling on a phone', async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 800 });
  await page.goto('/blog/');
  const urls = ['/blog/', ...await page.locator('.post-link').evaluateAll(as => as.map(a => a.href))];
  for (const url of urls) {
    await page.goto(url);
    const [scroll, client] = await page.evaluate(() => [document.documentElement.scrollWidth, document.documentElement.clientWidth]);
    expect(scroll, url).toBeLessThanOrEqual(client);
  }
});
