// La pause garde le focus et sa place quand « Lancer la vague » cède à « Encourager ».
import assert from 'node:assert/strict';
import { launchChromium, PHONE, WIDE_PHONE, COMPUTER, withGameUrl } from '../lib/recipe.mjs';
import { boardReady } from './harness.mjs';

const SHORT_PHONE = { width: 568, height: 320 };
const SYSTEM_BARS = { top: 30, right: 48, bottom: 24, left: 48 };
const SCREENS = [
  ...[SHORT_PHONE, PHONE, WIDE_PHONE, COMPUTER].map((viewport) => ({ viewport })),
  ...[SHORT_PHONE, WIDE_PHONE].map((viewport) => ({ viewport, insets: SYSTEM_BARS })),
];
const pauseActions = ['resume-game', 'pause-settings', 'pause-home'];
const focus = (page) => page.evaluate(() => document.activeElement.id);

await withGameUrl(4474, async () => {
  const browser = await launchChromium();
  const findings = [];
  const failures = [];
  try {
    for (const { viewport, insets } of SCREENS) {
      const size = `${viewport.width}×${viewport.height}${insets ? ' avec marges' : ''}`;
      const context = await browser.newContext({
        viewport,
        hasTouch: viewport.width < COMPUTER.width,
        locale: viewport === WIDE_PHONE ? 'en-GB' : 'fr-CH',
      });
      const page = await context.newPage();
      if (insets)
        await page.addInitScript((sides) => {
          const apply = () => {
            for (const [side, depth] of Object.entries(sides))
              document.documentElement.style.setProperty(`--safe-area-inset-${side}`, `${depth}px`);
          };
          if (document.documentElement) apply();
          else document.addEventListener('DOMContentLoaded', apply, { once: true });
        }, insets);
      page.setDefaultTimeout(12000);
      const errors = [];
      page.on('pageerror', (error) => errors.push(error.message));
      try {
        await page.goto(process.env.GAME_URL);
        await page.locator('#home-primary').click();
        await boardReady(page);
        const pause = page.locator('#pause');
        const resume = page.locator('#resume-game');
        const launch = page.locator('#start');
        const overlay = page.locator('#pause-overlay');
        const speed = page.locator('#speed');
        const speedLabel = await speed.getAttribute('aria-label');
        const camp = { pause: await pause.boundingBox(), action: await launch.boundingBox() };
        await pause.focus();
        await page.keyboard.press('Enter');
        await overlay.waitFor({ state: 'visible' });
        const initial = await focus(page);
        const tab = [];
        for (let i = 0; i < pauseActions.length; i++) {
          await page.keyboard.press('Tab');
          tab.push(await focus(page));
        }
        await page.keyboard.press('Shift+Tab');
        const backward = await focus(page);
        // A touch or a platform's back button can click without first setting focus.
        await page.locator('#pause-settings').evaluate((button) => button.click());
        await page.locator('#settings-dialog:modal').waitFor({ state: 'visible' });
        await page.keyboard.press('Tab');
        const settingsFocus = await page.evaluate(
          () => document.activeElement.closest('dialog')?.id,
        );
        await page.locator('#settings-close').click();
        await overlay.waitFor({ state: 'visible' });
        const backFromSettings = await focus(page);
        await resume.click();
        await overlay.waitFor({ state: 'hidden' });
        const after = await focus(page);
        await speed.click();
        const fastLabel = await speed.getAttribute('aria-label');
        await pause.evaluate((button) => button.click());
        await overlay.waitFor({ state: 'visible' });
        await pause.evaluate((button) => button.click());
        await overlay.waitFor({ state: 'hidden' });
        const afterBack = await focus(page);
        await launch.click();
        await page.locator('#app[data-status="fighting"]').waitFor();
        const fight = {
          pause: await pause.boundingBox(),
          action: await page.locator('#encourage-quick').boundingBox(),
        };
        findings.push({
          size,
          initial,
          tab,
          backward,
          settingsFocus,
          backFromSettings,
          after,
          afterBack,
          camp,
          fight,
        });
        const check = (condition, message) => {
          if (!condition) failures.push(`${size} ${message}`);
        };
        check(initial === pauseActions[0], 'la pause donne le focus à Reprendre');
        check(
          speedLabel ===
            (viewport === WIDE_PHONE ? '×1 · Change speed' : '×1 · Changer la vitesse') &&
            fastLabel === speedLabel.replace('×1', '×2'),
          'le nom accessible de la vitesse reprend son texte visible dans la bonne langue',
        );
        check(
          JSON.stringify(tab) === JSON.stringify([...pauseActions.slice(1), pauseActions[0]]),
          'Tab ne quitte pas les commandes de la pause',
        );
        check(backward === pauseActions[2], 'Maj+Tab reboucle dans la pause');
        check(settingsFocus === 'settings-dialog', 'les réglages imbriqués gardent leur focus');
        check(backFromSettings === 'pause-settings', 'les réglages rendent le focus à leur bouton');
        check(after === 'pause', 'Reprendre rend le focus au bouton Pause');
        check(
          afterBack === 'pause',
          'la pause sans focus de la souris rend le focus au bouton Pause',
        );
        for (const key of ['pause', 'action']) {
          const a = camp[key];
          const b = fight[key];
          check(
            a &&
              b &&
              Math.abs(a.x - b.x) <= 1 &&
              Math.abs(a.y - b.y) <= 1 &&
              Math.abs(a.width - b.width) <= 1,
            `position stable pour ${key}`,
          );
          for (const box of [a, b])
            check(
              box &&
                box.width >= 48 &&
                box.height >= 48 &&
                box.x >= (insets?.left ?? 0) &&
                box.y >= (insets?.top ?? 0) &&
                box.x + box.width <= viewport.width - (insets?.right ?? 0) + 1 &&
                box.y + box.height <= viewport.height - (insets?.bottom ?? 0) + 1,
              `cible ${key} entière de 48 px`,
            );
        }
        check(errors.length === 0, errors.join(' '));
      } finally {
        await context.close();
      }
    }
  } finally {
    await browser.close();
  }
  console.log(JSON.stringify({ findings, failures }, null, 2));
  assert.deepEqual(failures, []);
});
