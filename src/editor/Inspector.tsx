/**
 * Details of the selected part: what it does, its label, (for lights) its color and (in
 * the sandbox) how many inputs a gate has. Editing a label here is the touch-friendly
 * alternative to keyboard shortcuts. A part that belongs to the lesson's task shows its
 * Delete button greyed out, with a note saying why, so it's clear it stays.
 */
import { useState } from 'react';
import { flushSync } from 'react-dom';
import { announce } from '../a11y/announcer';
import {
  canDelete,
  findComponent,
  getComponentDef,
  LIGHT_COLORS,
  pinsOf,
  type ComponentInstance,
} from '../sim';
import { useEditor, useEditorStore } from './editorContext';
import { focusCanvas } from './focus';

/** The input counts a gate can have (the simulator clamps to the same range). */
const GATE_INPUT_COUNTS = [2, 3, 4];

/**
 * `gateInputs` offers "Number of inputs" for gates. Only the sandbox turns it on: lesson
 * steps keep 2-input gates, so a challenge's gate limits mean what they say.
 */
export function Inspector({ gateInputs = false }: { gateInputs?: boolean }) {
  const selectedId = useEditor((s) => {
    const selected = s.nodes.filter((n) => n.selected);
    return selected.length === 1 ? selected[0].id : null;
  });
  const part = useEditor((s) => (selectedId ? findComponent(s.doc, selectedId) : undefined));
  if (!part) return null;
  // A new key per part resets the form when a different part is selected. (Keying on the
  // label too would remount the form after Enter and drop keyboard focus to the page,
  // where the next Backspace would delete the part.)
  return <PartForm key={part.id} part={part} gateInputs={gateInputs} />;
}

function PartForm({ part, gateInputs }: { part: ComponentInstance; gateInputs: boolean }) {
  const store = useEditorStore();
  const setLabel = useEditor((s) => s.setLabel);
  const setProps = useEditor((s) => s.setProps);
  const removeItems = useEditor((s) => s.removeItems);
  const [draft, setDraft] = useState(part.label ?? '');
  // If the label changes elsewhere (undo, redo), show the new one.
  const [shownLabel, setShownLabel] = useState(part.label);
  if (part.label !== shownLabel) {
    setShownLabel(part.label);
    setDraft(part.label ?? '');
  }
  const def = getComponentDef(part.type);
  const commitLabel = () => {
    if (draft.trim() !== (part.label ?? '')) setLabel(part.id, draft);
  };
  // Every gate but NOT has an "inputs" setting.
  const hasInputCount = gateInputs && def.category === 'gate' && 'inputs' in def.defaultProps;
  const inputCount = pinsOf(part.type, part.props).inputs.length;
  const changeInputCount = (count: number) => {
    const wiresTo = () =>
      store.getState().doc.wires.filter((w) => w.to.component === part.id).length;
    const before = wiresTo();
    setProps(part.id, { inputs: count });
    // Wires to inputs that no longer exist are taken off (setProps in circuit.ts).
    const removed = before - wiresTo();
    announce(
      `${def.name} now has ${count} inputs.` +
        (removed > 0
          ? ` ${removed} ${removed === 1 ? 'wire was' : 'wires were'} taken off with the removed ${removed === 1 ? 'input' : 'inputs'}. Undo brings ${removed === 1 ? 'it' : 'them'} back.`
          : ''),
    );
  };

  return (
    <section className="panel inspector" aria-label="Selected part">
      <h2 className="panel-title">{def.name}</h2>
      <p className="muted small">{def.description}</p>
      {part.locked ? (
        <>
          <p className="muted small">This part belongs to the task, so it can't be changed.</p>
          <KeptDeleteButton />
        </>
      ) : (
        <>
          <label className="field">
            <span>Label</span>
            <input
              value={draft}
              maxLength={8}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={commitLabel}
              onKeyDown={(e) => e.key === 'Enter' && commitLabel()}
              data-testid="label-input"
            />
          </label>
          {part.type === 'LIGHT' && (
            <label className="field">
              <span>Color</span>
              <select
                value={String(part.props.color ?? 'yellow')}
                onChange={(e) => setProps(part.id, { color: e.target.value })}
              >
                {LIGHT_COLORS.map((c) => (
                  <option key={c} value={c}>
                    {c[0].toUpperCase() + c.slice(1)}
                  </option>
                ))}
              </select>
            </label>
          )}
          {hasInputCount && (
            <label className="field">
              <span>Number of inputs</span>
              <select
                value={inputCount}
                onChange={(e) => changeInputCount(Number(e.target.value))}
                data-testid="gate-inputs"
              >
                {GATE_INPUT_COUNTS.map((n) => (
                  <option key={n} value={n}>
                    {n}
                  </option>
                ))}
              </select>
            </label>
          )}
          {canDelete(part) ? (
            <button
              type="button"
              onClick={(e) => {
                const editor = e.currentTarget.closest('.editor');
                flushSync(() => removeItems([part.id], []));
                focusCanvas(editor);
              }}
              data-testid="delete-part"
            >
              Delete this part
            </button>
          ) : (
            <>
              <p className="muted small">
                This part belongs to the task, so it can't be deleted. You can change its label.
              </p>
              <KeptDeleteButton />
            </>
          )}
        </>
      )}
    </section>
  );
}

/** The Delete button of a part that belongs to the task: there, but greyed out. */
function KeptDeleteButton() {
  return (
    <button type="button" disabled data-testid="delete-part">
      Delete this part
    </button>
  );
}
