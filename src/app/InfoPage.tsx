/**
 * The About and Privacy pages. Their words are the course author's, kept with the other
 * shared text (content/_shared/<locale>/page-about.md, page-privacy.md) so they are
 * written, reviewed and translated the same way as lesson text.
 */
import type { ReactNode } from 'react';
import { findSharedText } from '../lessons/lessonText';
import { Markdown } from '../lessons/Markdown';
import { textLang } from '../lessons/stepSpeech';
import { useLocale } from '../settings/display';
import { SOURCE_URL } from './site';

function InfoPage({ name, children }: { name: string; children?: ReactNode }) {
  const text = findSharedText(name, useLocale());
  return (
    <div className="page narrow info-page">
      <h1 lang={text && textLang(text)}>{text?.title}</h1>
      {text && <Markdown source={text.prose} draft={text.draft} lang={textLang(text)} />}
      {children}
    </div>
  );
}

export function AboutPage() {
  return (
    <InfoPage name="page-about">
      <ul className="info-links">
        <li>
          <a href={SOURCE_URL} rel="noopener noreferrer">
            Source code on GitHub
          </a>
        </li>
        <li>
          <a href="./third-party-notices.txt">License and open-source notices</a>
        </li>
      </ul>
    </InfoPage>
  );
}

export function PrivacyPage() {
  return <InfoPage name="page-privacy" />;
}
