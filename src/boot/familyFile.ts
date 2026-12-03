import { bindFamilyDoor } from '../ui/familyDoor.ts';
import type { createFamilyActions } from './familyActions.ts';

/** Binds the family button at startup. Its file operations arrive with the window. */
export function bindFamilyFile(...args: Parameters<typeof createFamilyActions>) {
  bindFamilyDoor(async () => (await import('./familyActions.ts')).createFamilyActions(...args));
}
