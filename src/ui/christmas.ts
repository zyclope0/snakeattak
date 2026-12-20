/** Christmas runs from 1 December to 6 January included, on the clock of the device. */
export function isChristmas(date: Date): boolean {
  return date.getMonth() === 11 || (date.getMonth() === 0 && date.getDate() <= 6);
}
/** Pick the same season for the home screen and King Snake once, at launch, even offline. */
export const CHRISTMAS = isChristmas(new Date());
