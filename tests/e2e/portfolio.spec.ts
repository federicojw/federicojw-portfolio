import { expect, test } from '@playwright/test';

test.describe('federicojw-portfolio E2E & Polish Verification', () => {
  test('renders all sections cleanly without console errors, dashes, or horizontal overflow', async ({
    page,
  }) => {
    const errors: string[] = [];
    page.on('pageerror', (err) => errors.push(err.message));
    page.on('console', (msg) => {
      if (msg.type() === 'error') errors.push(msg.text());
    });

    await page.goto('/');
    await page.waitForTimeout(2600);

    // Hero checks: updated role, Download Resume CTA, no BINUS/GPA/Jakarta
    const heroText = await page.locator('#home').innerText();
    expect(heroText).toContain('Federico');
    expect(heroText).toContain('Download Resume');
    expect(heroText).not.toMatch(/binus|gpa|master track|jakarta|open to internship|foundations/i);

    // Zero horizontal overflow
    const overflow = await page.evaluate(() => {
      return document.documentElement.scrollWidth - document.documentElement.clientWidth;
    });
    expect(overflow).toBeLessThanOrEqual(1);

    // About checks: consistent headline, expertise roles, GPA 3.32 & English level
    const aboutText = (await page.locator('#about').innerText()).replace(/\s+/g, ' ');
    expect(aboutText).toContain('Software & Fullstack Engineer');
    expect(aboutText).toContain('Software Engineering');
    expect(aboutText).toContain('Mobile Development');
    expect(aboutText).toContain('3.32');
    expect(aboutText).toContain('Professional Working Proficiency');
    expect(aboutText).not.toMatch(/off the keyboard|open to internship/i);

    // Experience checks: Work tab present & shows clean placeholder, dates use "-"
    await page.getByRole('tab', { name: 'Work', exact: true }).click();
    await expect(page.locator('#experience')).toContainText('Work experience coming soon');
    await page.getByRole('tab', { name: 'All', exact: true }).click();
    const expText = await page.locator('#experience').innerText();
    expect(expText).toContain('Jan 2026 - Dec 2026');
    expect(expText).toContain('37th Anniversary');

    // Skills checks: updated Fullstack & Mobile categories
    const skillsText = await page.locator('#skills').innerText();
    expect(skillsText).toContain('Frontend & Mobile');
    expect(skillsText).toContain('Flutter');
    expect(skillsText).toContain('FastAPI');

    // Education & Credentials checks: "2025 - Present", "2022 - 2025", shortened issuers
    const learningText = await page.locator('#learning').innerText();
    expect(learningText).toContain('2025 - Present');
    expect(learningText).toContain('2022 - 2025');
    expect(learningText).toContain('OSAK');
    expect(learningText).toContain('3.32');

    // Contact checks: updated heading, Email link, WhatsApp Business, Threads, Facebook, no Discord
    const contactText = await page.locator('#contact').innerText();
    expect(contactText).toContain("Let's build something together.");
    expect(contactText).toContain('Jakarta & Bali, Indonesia');
    expect(contactText).toContain('WhatsApp Business');
    expect(contactText).toContain('Threads');
    expect(contactText).toContain('Facebook');
    expect(contactText).not.toContain('Discord');
    expect(contactText).not.toContain('Copy email');
    expect(contactText).not.toContain('Open to internships & collaborations');
    expect(contactText).not.toContain('Delivered directly to');
    expect(contactText).not.toContain('Motion:');
    await expect(page.locator('#contact a[href^="mailto:"]')).toBeVisible();
    await expect(page.locator('#contact-name')).toBeVisible();
    await expect(page.locator('#contact-email')).toBeVisible();
    await expect(page.locator('#contact-subject')).toBeVisible();
    await expect(page.locator('#contact-message')).toBeVisible();
    const textareaResize = await page
      .locator('#contact-message')
      .evaluate((el) => getComputedStyle(el).resize);
    expect(textareaResize).toBe('none');

    // Global zero-dash/hyphen guard on visible prose (date ranges like "2025 - Present" are explicitly allowed)
    const visibleProse = await page.evaluate(() => {
      const ids = ['home', 'work', 'about', 'experience', 'skills', 'learning'];
      return ids
        .map((id) => document.getElementById(id)?.innerText ?? '')
        .join('\n')
        .replace(/\b(?:[A-Z][a-z]{2}\s)?\d{4}\s-\s(?:[A-Z][a-z]{2}\s)?(?:\d{4}|Present)\b/g, '');
    });
    expect(visibleProse).not.toMatch(/[-–—]/);

    expect(errors).toEqual([]);
  });

  test('projects carousel survives 10x spam clicks and navigates to project detail', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForTimeout(2600);

    const nextBtn = page.getByRole('button', { name: 'Next project', exact: true });
    await expect(nextBtn).toBeVisible();

    for (let i = 0; i < 10; i++) {
      await nextBtn.click();
    }

    await page.getByRole('link', { name: 'View project details', exact: true }).click();
    await page.waitForURL(/\/projects\//, { timeout: 10000 });
    await page.waitForTimeout(1400);

    await expect(page.getByRole('link', { name: /Back to Projects/i })).toBeVisible();
    await expect(
      page.locator('header nav a[aria-current="location"]'),
    ).toContainText('Projects');

    // Verify Back to Projects lands directly on #work (NOT y=0 Home!)
    await page.getByRole('link', { name: /Back to Projects/i }).click();
    await expect(page).toHaveURL(/\/#work$/);
    await page.waitForTimeout(1400);
    const scrollAfterBack = await page.evaluate(() => window.scrollY);
    expect(scrollAfterBack).toBeGreaterThan(250);
  });

  test('persists light theme across reload with high-contrast dark text', async ({ page }) => {
    await page.goto('/');
    await page.waitForTimeout(2600);

    const toggle = page.getByRole('button', { name: /Switch to light mode/i });
    await toggle.click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    await page.waitForTimeout(650);

    const h1Color = await page
      .locator('#home h1')
      .evaluate((el) => getComputedStyle(el).color);
    const rgbMatch = h1Color.match(/\d+/g)?.map(Number) ?? [255, 255, 255];
    // Every curated light palette uses high-contrast deep dark ink
    expect(rgbMatch[0]).toBeLessThan(85);
    expect(rgbMatch[1]).toBeLessThan(85);
    expect(rgbMatch[2]).toBeLessThan(110);

    await expect(
      page.locator('a[href="https://www.facebook.com/federico.jw"]'),
    ).toBeVisible();

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
  });

  test('switching Experience category keeps Skills and Education 100% visible (ScrollTrigger refresh)', async ({
    page,
  }) => {
    await page.goto('/');
    await page.waitForTimeout(2600);

    // Scroll deep into Experience, switch to Work (shorter height), then verify Skills & Education stay visible
    await page.locator('#experience').scrollIntoViewIfNeeded();
    await page.waitForTimeout(500);
    await page.getByRole('tab', { name: 'Work', exact: true }).click();
    await page.waitForTimeout(450);

    await page.locator('#skills').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    const skillOpacity = await page
      .locator('[data-skill-card]')
      .first()
      .evaluate((el) => Number(getComputedStyle(el).opacity));
    expect(skillOpacity).toBeGreaterThan(0.85);

    await page.locator('#learning').scrollIntoViewIfNeeded();
    await page.waitForTimeout(800);
    await expect(page.locator('#learning')).toContainText('BINUS University');
    await expect(page.locator('#learning')).toContainText('3.32 / 4.00');
  });

  test('syncs URL hash cleanly back to root when returning to hero', async ({ page }) => {
    await page.goto('/#skills');
    await page.waitForTimeout(2600);

    await page.evaluate(() => window.scrollTo(0, 0));
    await page.waitForTimeout(450);

    const hash = await page.evaluate(() => window.location.hash);
    expect(hash).toBe('');
  });
});
