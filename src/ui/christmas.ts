/** Christmas runs from 1 December to 6 January included, on the clock of the device. */
export function isChristmas(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6);
}
/**
 * On the website only, decided once as the page opens: King Snake in Santa hats (art.ts) and
 * snow on the home screen (styles/21-noel.css). The Android build ships none of its images.
 */
export const CHRISTMAS =
  !(typeof __APP_BUILD__ !== 'undefined' && __APP_BUILD__) && isChristmas(new Date());
