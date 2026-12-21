/**
 * The links at the foot of the pages that aren't an editor: what LogicLearn is, what it
 * keeps and where, the way in for teachers, and the licenses. Before this, nothing in
 * the app said who made it or what it stores, and the teacher view had no link at all.
 *
 * Lesson steps and the sandbox have no footer: the editor needs the whole screen.
 */
import { APP_VERSION } from './site';

export function SiteFooter() {
  return (
    <footer className="site-footer no-print">
      <nav aria-label="About LogicLearn">
        <ul>
          <li>
            <a href="#/about">About</a>
          </li>
          <li>
            <a href="#/privacy">Privacy</a>
          </li>
          <li>
            <a href="#/teacher">For teachers</a>
          </li>
          <li>
            {/* The file is written by the build (scripts/thirdPartyNotices.ts). */}
            <a href="./third-party-notices.txt">Open-source licenses</a>
          </li>
        </ul>
      </nav>
      <p data-testid="app-version">Version {APP_VERSION}</p>
    </footer>
  );
}
