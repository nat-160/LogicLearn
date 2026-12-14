/**
 * Keeping keyboard focus somewhere useful when a button's own action removes it ("Check
 * my predictions" once checked, the last "Show a hint", "Leave teacher view"). Focus on
 * an element that is gone falls back to the top of the page, and a keyboard or screen
 * reader user has to find their place again. So focus moves to what replaced the button
 * (the result, the hint) or the nearest thing to carry on with.
 */
import { flushSync } from 'react-dom';

/**
 * Run `action` for the pressed `button`. If that removed or disabled the button while it
 * had focus, focus `next()` instead (elements that aren't controls need tabIndex -1).
 */
export function pressAndKeepFocus(
  button: HTMLElement,
  action: () => void,
  next: () => HTMLElement | null | undefined,
): void {
  const hadFocus = document.activeElement === button;
  flushSync(action); // render now, so we can see whether the button is still there
  const gone = !button.isConnected || (button as HTMLButtonElement).disabled;
  if (hadFocus && gone) next()?.focus();
}

/** The page's main heading, made focusable (as on a page change, App.tsx). */
export function pageHeading(): HTMLElement | null {
  const heading = document.querySelector<HTMLElement>('main h1');
  if (heading && !heading.hasAttribute('tabindex')) heading.setAttribute('tabindex', '-1');
  return heading;
}
