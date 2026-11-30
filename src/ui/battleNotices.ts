import { setText as setDisplayText } from '../i18n/dom.ts';
import type { Notice } from '../render/presentation.ts';
import { byId, dialogOpen } from './dom.ts';
import * as TEXT from '../texts/fr/battleScreens.ts';
export type BattleGuide = {
  title: string;
  subtitle: string;
  compact?: string;
  forecast?: string;
  placementFeedback?: string;
  priority?: number;
};
/** Placement stays actionable; a short urgent fact can outrank a longer flash. */
export function chooseBattleMessage(notice: Notice | null, guide: BattleGuide, placing: boolean) {
  const visible = !placing && notice && (guide.priority ?? -1) <= notice.priority ? notice : null;
  return {
    content: visible ?? guide,
    tone: placing ? 'place' : (visible?.kind ?? ((guide.priority ?? 0) > 0 ? 'signal' : 'idle')),
  };
}
/** How long after the plaque of courage left the announcement stays above its place. */
export const ANNOUNCEMENT_SETTLE_MS = 1000;
export type AnnouncementPlace = { raised: boolean; clear: number };
/**
 * Where the announcement sits: above the plaque the board writes at its bottom edge, or at
 * that edge. It moves when it appears and when a plaque comes under it; it comes back down
 * once, a second after the plaque left. It never follows a plaque that blinks.
 */
export function placeAnnouncement(
  place: AnnouncementPlace,
  now: { changed: boolean; plaques: boolean; deltaMs: number },
): AnnouncementPlace {
  if (now.plaques) return { raised: true, clear: 0 };
  const clear = place.clear + now.deltaMs;
  if (place.raised && (now.changed || clear >= ANNOUNCEMENT_SETTLE_MS))
    return { raised: false, clear };
  return { raised: place.raised, clear };
}
export function bindBattleNotices(
  getGuide: () => BattleGuide = () => ({
    title: TEXT.tesAlliesDeGrandsCourageux,
    subtitle: TEXT.lesAlliesAgissentSeulsAToiDe,
  }),
  forceGuide = () => false,
  reminder?: {
    update: (deltaMs: number, ports: { visible: boolean; blocked: boolean }) => string | null;
  },
) {
  const panel = byId('encounter');
  const announcement = byId('battle-announcement');
  const main = document.createTextNode('');
  const separator = document.createTextNode('');
  const detail = document.createTextNode('');
  announcement.replaceChildren(main, separator, detail);
  let previous = '';
  let previousAnnouncement = '';
  let place: AnnouncementPlace = { raised: false, clear: 0 };
  /** `plaques`: the board is writing at its bottom edge, under the announcement. */
  return (notice: Notice | null, deltaMs = 0, plaques = false) => {
    const guide = getGuide(),
      placing = forceGuide();
    const visibleNotice = placing && notice?.kind === 'recruit' ? null : notice;
    const { content, tone } = chooseBattleMessage(visibleNotice, guide, placing);
    // The former Phaser flash was independent of the separate placement coach.
    // Keep events visible during guidance. Placement, the first steps and the
    // recruitment reminder share one non-interactive bottom line.
    const hint = reminder?.update(deltaMs, {
      visible: !document.hidden && !dialogOpen(),
      blocked: !!visibleNotice || placing || !!guide.compact || (guide.priority ?? 0) > 0,
    });
    const instruction = guide.compact ?? (placing ? guide.title : (hint ?? ''));
    const forecast = !placing && !hint ? guide.forecast : undefined;
    // An immediate response to the child can share the line with an important event.
    // Each text stays canonical so a translated forecast cannot hide a French instruction.
    const title = visibleNotice?.title ?? forecast ?? instruction;
    const extra = visibleNotice ? guide.placementFeedback : forecast ? instruction : '';
    const displayed = `${title}\n${extra ?? ''}`;
    announcement.classList.toggle(
      'placement-instruction',
      !!extra || (!visibleNotice && (placing || !!forecast)),
    );
    const next = placeAnnouncement(place, {
      changed: displayed !== previousAnnouncement,
      plaques,
      deltaMs,
    });
    if (next.raised !== place.raised) announcement.classList.toggle('above-plaques', next.raised);
    place = next;
    if (displayed !== previousAnnouncement) {
      previousAnnouncement = displayed;
      setDisplayText(main, title);
      separator.nodeValue = extra ? ' · ' : '';
      setDisplayText(detail, extra);
      announcement.hidden = !title;
    }
    const key = `${tone}:${content.title}:${content.subtitle}`;
    if (key === previous) return;
    previous = key;
    panel.dataset.tone = tone;
    setDisplayText(byId('encounter-title'), content.title);
    setDisplayText(byId('encounter-tip'), content.subtitle);
  };
}
