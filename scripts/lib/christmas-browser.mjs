import assert from 'node:assert/strict';
import { readFile } from 'node:fs/promises';
import { closeSettings, openSettings, showHomePage } from '../../tests/browser-entry.mjs';

// Local noon, on both sides of each boundary. Android repeats the January pair offline.
export const christmasDates = [
  [new Date(2027, 10, 30, 12), false],
  [new Date(2027, 11, 1, 12), true],
  [new Date(2028, 0, 6, 12), true],
  [new Date(2028, 0, 7, 12), false],
];

export async function checkSnow(page, expected, where) {
  // Reduced motion hides the pseudo-element without changing its animation name.
  const snow = await page.evaluate(() => {
    const style = getComputedStyle(document.body, '::after');
    return (
      style.display !== 'none' && style.content !== 'none' && style.animationName === 'noel-neige'
    );
  });
  assert.equal(snow, expected, where);
}

export async function checkChristmasHome(page, origin, day, expected) {
  const where = day.toDateString();
  const pictures = [];
  const remember = (response) => {
    if (response.request().resourceType() === 'image') pictures.push(response);
  };
  await page.clock.setFixedTime(day);
  page.on('response', remember);
  try {
    await page.goto(origin);
    await page.locator('#home-primary').waitFor();
    await page.waitForLoadState('networkidle');
  } finally {
    page.off('response', remember);
  }
  const image = await page
    .locator('#home-classic')
    .evaluate((button) => getComputedStyle(button, '::before').backgroundImage);
  const den = pictures.find((response) => image.includes(response.url()));
  assert.ok(den?.ok(), `The den's background was served (${where})`);
  const file = expected ? 'clairiere-antre-noel' : 'clairiere-antre';
  assert.ok(
    (await den.body()).equals(await readFile(`src/assets/home/${file}.webp`)),
    `${file} (${where})`,
  );
  assert.equal(
    pictures.some((response) => response.url().includes('-noel-')),
    expected,
    `Christmas images (${where})`,
  );
  await checkSnow(page, expected, `Snow on the home (${where})`);
  if (!expected) return;

  await page.emulateMedia({ reducedMotion: 'reduce' });
  await checkSnow(page, false, 'Reduced motion stops the snow');
  await page.emulateMedia({ reducedMotion: 'no-preference' });
  await checkSnow(page, true, 'Snow resumes with motion');
  for (const light of [true, false]) {
    await openSettings(page);
    await page.locator('#light-effects').setChecked(light);
    await closeSettings(page);
    await checkSnow(page, !light, `Light effects: ${light}`);
  }
  await showHomePage(page, 'classic');
  await checkSnow(page, false, 'No snow on the classic adventure menu');
  await showHomePage(page, 'home');
  await checkSnow(page, true, 'Snow returns to the home');
}
