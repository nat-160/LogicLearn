// @vitest-environment jsdom
import { markdownToSpeech } from './plainText';
import { chunkLength, pickVoice, splitIntoChunks, useNarration } from './speech';

const voice = (voiceURI: string, lang: string, localService: boolean) => ({
  voiceURI,
  lang,
  localService,
});

describe('pickVoice', () => {
  const voices = [
    voice('google-us', 'en-US', false),
    voice('local-gb', 'en-GB', true),
    voice('local-us', 'en-US', true),
    voice('local-es', 'es-US', true),
  ];

  it("uses the student's choice when it exists and speaks the language", () => {
    expect(pickVoice(voices, 'en-US', 'google-us')?.voiceURI).toBe('google-us');
    expect(pickVoice(voices, 'es-US', 'google-us')?.voiceURI).toBe('local-es');
  });

  it('otherwise prefers an on-device voice for the exact language', () => {
    expect(pickVoice(voices, 'en-US', null)?.voiceURI).toBe('local-us');
    expect(pickVoice(voices, 'en-US', 'gone')?.voiceURI).toBe('local-us');
  });

  it('falls back to the same language, then to nothing (the browser default)', () => {
    expect(pickVoice(voices, 'en-AU', null)?.voiceURI).toBe('local-gb');
    expect(pickVoice(voices, 'fr-FR', null)).toBeUndefined();
  });

  it('never picks an online voice by itself', () => {
    const onlineOnly = [voice('google-us', 'en-US', false)];
    expect(pickVoice(onlineOnly, 'en-US', null)).toBeUndefined();
  });
});

describe('chunkLength', () => {
  it('keeps each piece to about ten seconds at any speed', () => {
    expect(chunkLength(1)).toBe(150);
    expect(chunkLength(0.5)).toBe(75);
    expect(chunkLength(2)).toBe(250);
  });
});

describe('splitIntoChunks', () => {
  it('keeps short text whole and splits long text between sentences', () => {
    expect(splitIntoChunks('One. Two.')).toEqual(['One. Two.']);
    const long = Array.from({ length: 20 }, (_, i) => `Sentence number ${i} is here.`).join(' ');
    const chunks = splitIntoChunks(long, 100);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.every((c) => c.length <= 100)).toBe(true);
    expect(chunks.join(' ')).toBe(long);
  });
});

describe('markdownToSpeech', () => {
  it('turns lists and tables into sentences with pauses', () => {
    const md =
      '- Switches are **inputs**\n- Lights are outputs\n\n| A | NOT A |\n|---|---|\n| 0 | 1 |';
    expect(markdownToSpeech(md)).toBe('Switches are inputs. Lights are outputs. A, NOT A. 0, 1.');
  });

  it('reads nested lists once', () => {
    expect(markdownToSpeech('- Outer\n  - Inner')).toBe('Outer. Inner.');
  });
});

describe('useNarration', () => {
  // A stand-in for the browser's speech engine: it records what it was asked to say.
  const spoken: string[] = [];
  const synth = {
    speak: (u: { text: string }) => spoken.push(u.text),
    cancel: () => spoken.splice(0),
    getVoices: () => [],
  };
  beforeEach(() => {
    spoken.splice(0);
    vi.stubGlobal('speechSynthesis', synth);
    vi.stubGlobal(
      'SpeechSynthesisUtterance',
      class {
        constructor(public text: string) {}
      },
    );
  });
  afterEach(() => {
    useNarration.getState().stop();
    vi.unstubAllGlobals();
  });
  const options = { lang: 'en-US', rate: 1, voiceURI: null };

  it('stops what it was reading when asked to read something else', () => {
    useNarration.getState().speak('step', 'Build an AND gate.', options);
    useNarration.getState().speak('result', 'Not yet.', options);
    expect(spoken).toEqual(['Not yet.']);
    expect(useNarration.getState().speaking).toBe('result');
  });

  it('reads a follow-up note after the text being read, as part of it', () => {
    useNarration.getState().speak('result', 'Not yet.', options);
    useNarration.getState().speak('stuck', 'A hint is ready.', { ...options, after: true });
    expect(spoken).toEqual(['Not yet.', 'A hint is ready.']);
    expect(useNarration.getState().speaking).toBe('result');
  });

  it('reads a follow-up note straight away when nothing is being read', () => {
    useNarration.getState().speak('stuck', 'A hint is ready.', { ...options, after: true });
    expect(spoken).toEqual(['A hint is ready.']);
    expect(useNarration.getState().speaking).toBe('stuck');
  });
});
