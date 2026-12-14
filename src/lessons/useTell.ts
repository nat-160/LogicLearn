/** Telling the student something: on screen (by the caller), to screen readers, and out loud. */
import { announce } from '../a11y/announcer';
import { useSpeaker } from '../narration/useSpeaker';
import { usePreferences } from '../settings/preferences';

/**
 * Returns `tell(id, text, lang)`: announces `text` to screen readers and, when the student
 * chose "Read each lesson step aloud", also speaks it in `lang`. With `{ after: true }`
 * it is spoken after anything being read (a note that follows a check result), instead
 * of cutting that short.
 */
export function useTell(): (
  id: string,
  text: string,
  lang: string,
  options?: { after?: boolean },
) => void {
  const autoRead = usePreferences((s) => s.autoRead);
  const { speak } = useSpeaker();
  return (id, text, lang, options) => {
    announce(text);
    if (autoRead) speak(id, text, lang, options?.after);
  };
}
