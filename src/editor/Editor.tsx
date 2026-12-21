/**
 * A complete editor: parts palette | toolbar + canvas | side panel.
 * The sandbox and each lesson step put one of these on screen with their own store and
 * their own side panel (truth table, check, lesson instructions…).
 *
 * Every editor also gets the text version of the circuit and (unless read-only) the
 * "View and edit connections" panel, so it can be used with a screen reader or keyboard
 * alone.
 */
import { ReactFlowProvider } from '@xyflow/react';
import { useEffect, useRef, useState, type ReactNode } from 'react';
import { CircuitDescription, ConnectionsPanel } from './AccessPanels';
import { Canvas } from './Canvas';
import { usePreferences } from '../settings/preferences';
import { BlindContext, EditorContext, LeadActionsContext } from './editorContext';
import { LeadWidthToggle } from './LeadWidthToggle';
import { Palette } from './Palette';
import { ALL_PARTS } from './parts';
import type { EditorStore } from './store';
import { Toolbar } from './Toolbar';
import { useEditorAnnouncements } from './useEditorAnnouncements';

export interface EditorProps {
  store: EditorStore;
  /** Part types offered in the palette (lessons can restrict this). */
  palette?: string[];
  /** Panel shown to the right of the canvas. */
  side?: ReactNode;
  /**
   * Panel shown to the left of the palette (lesson instructions), with "Maximize text".
   * Buttons it puts in <LeadActions> are drawn in a bar pinned under it.
   */
  lead?: ReactNode;
  /** Predict-first mode: hide wire and light values (switches still show theirs). */
  blind?: boolean;
  /** Extra toolbar buttons (save, share…). */
  toolbarExtras?: ReactNode;
  readOnly?: boolean;
}

export function Editor({
  store,
  palette = ALL_PARTS,
  side,
  lead,
  blind = false,
  toolbarExtras,
  readOnly = false,
}: EditorProps) {
  // "Maximize text" widens the lesson panel (only editors that have one).
  const wideLead = usePreferences((s) => s.wideText) && !!lead;

  // Undo/redo shortcuts. They listen on the whole page, because focus often lands on
  // <body> (e.g. after a deleted part disappears). Typing in a text field keeps its own undo.
  useEffect(() => {
    if (readOnly) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target?.closest?.('input, textarea, select') || !(e.ctrlKey || e.metaKey)) return;
      const key = e.key.toLowerCase();
      if (key === 'z' && !e.shiftKey) {
        e.preventDefault();
        store.getState().undo();
      } else if ((key === 'z' && e.shiftKey) || key === 'y') {
        e.preventDefault();
        store.getState().redo();
      }
    };
    document.addEventListener('keydown', onKeyDown);
    return () => document.removeEventListener('keydown', onKeyDown);
  }, [store, readOnly]);

  // The bar a lesson step's buttons are drawn in (LeadActions.tsx). Its height is kept in
  // a CSS variable: on a narrow screen the bar lies over the bottom of the page, and
  // whatever is scrolled into view has to stop above it (app.css).
  const root = useRef<HTMLDivElement>(null);
  const [actionsBar, setActionsBar] = useState<HTMLDivElement | null>(null);
  useEffect(() => {
    if (!actionsBar || typeof ResizeObserver === 'undefined') return;
    const observer = new ResizeObserver(() => {
      root.current?.style.setProperty('--lead-actions-height', `${actionsBar.offsetHeight}px`);
    });
    observer.observe(actionsBar);
    return () => observer.disconnect();
  }, [actionsBar]);

  return (
    <EditorContext.Provider value={store}>
      <ReactFlowProvider>
        <BlindContext.Provider value={blind}>
          <div
            className={`editor ${blind ? 'is-blind' : ''} ${wideLead ? 'lead-wide' : ''}`}
            ref={root}
          >
            <EditorAnnouncements />
            {lead && (
              // The text scrolls; the bar under it stays put.
              <div className="editor-lead-column">
                <aside className="editor-lead" aria-label="Lesson instructions" tabIndex={-1}>
                  <LeadWidthToggle />
                  <LeadActionsContext.Provider value={actionsBar}>
                    {lead}
                  </LeadActionsContext.Provider>
                </aside>
                <div
                  className="lead-actions"
                  role="group"
                  aria-label="Step actions"
                  ref={setActionsBar}
                />
              </div>
            )}
            {/* A step can offer no parts at all (e.g. "label and wire these"). */}
            {!readOnly && palette.length > 0 && <Palette types={palette} />}
            <div className="editor-main">
              {!readOnly && <Toolbar>{toolbarExtras}</Toolbar>}
              <Canvas readOnly={readOnly} />
            </div>
            <aside className="editor-side" aria-label="Circuit tools">
              {side}
              <CircuitDescription />
              {!readOnly && <ConnectionsPanel />}
            </aside>
          </div>
        </BlindContext.Provider>
      </ReactFlowProvider>
    </EditorContext.Provider>
  );
}

/** Screen reader announcements for this editor (lights changing, refused connections…). */
function EditorAnnouncements() {
  useEditorAnnouncements();
  return null;
}
