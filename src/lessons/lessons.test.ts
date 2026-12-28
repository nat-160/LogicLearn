/**
 * Content tests: every lesson must be solvable, not already solved, and fully written in
 * the default language (en-US).
 *
 * For every build step: the reference solution PASSES the step's check, the starter
 * circuit FAILS it, the solution keeps the starter's locked parts, and the solution only
 * uses parts the student is allowed to add. This catches lesson-authoring mistakes before
 * a student does.
 */
import { DEFAULT_LOCALE, LOCALES } from '../i18n/locales';
import {
  canDelete,
  check,
  computeTruthTable,
  findComponentDef,
  findIO,
  gateParts,
  GATE_TYPES,
  grade,
  gradeRule,
  MISCONCEPTION_IDS,
  rowNumber,
  rowsFromRules,
  type CheckSpec,
  type CircuitDoc,
} from '../sim';

function tableOf(circuit: CircuitDoc) {
  const result = computeTruthTable(circuit);
  if (!result.ok) throw new Error(`${circuit.name}: too many inputs`);
  return result.table;
}
import { introducedGates, LESSON_DEFS, UNITS } from './catalog';
import { LESSON_BITS } from './codes';
import {
  findLessonFile,
  findSharedText,
  listLessonFiles,
  localizeLesson,
  SHARED_FOLDER,
} from './lessonText';
import { isStepKey } from './progress';
import { isBuildStep, isPredictStep, isProjectStep } from './types';

describe.each(LESSON_DEFS.map((l) => [l.id, l] as const))('lesson %s', (_id, def) => {
  const lesson = localizeLesson(def, DEFAULT_LOCALE);

  it('has unique step ids', () => {
    const ids = def.steps.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it(`has complete ${DEFAULT_LOCALE} text: a title and summary, and a title and text for every step`, () => {
    expect(findLessonFile(def.id, DEFAULT_LOCALE, 'lesson')?.locale).toBe(DEFAULT_LOCALE);
    expect(lesson.title).not.toBe(def.id);
    expect(lesson.summary.length).toBeGreaterThan(10);
    for (const step of def.steps) {
      expect(findLessonFile(def.id, DEFAULT_LOCALE, step.id)?.locale, step.id).toBe(DEFAULT_LOCALE);
    }
    for (const step of lesson.steps) {
      expect(step.title, step.id).not.toBe(step.id);
      expect(step.prose.trim().length, step.id).toBeGreaterThan(20);
    }
  });

  it('every translation gives each step as many hints as en-US does', () => {
    for (const { code } of LOCALES.filter((l) => l.code !== DEFAULT_LOCALE)) {
      const translated = localizeLesson(def, code);
      translated.steps.forEach((step, i) => {
        if (step.locale !== code) return; // not translated yet: shows the en-US text
        expect(step.hints.length, `${code}/${step.id}.md`).toBe(lesson.steps[i].hints.length);
      });
    }
  });

  it('never gives the whole answer in a hint ("Show me how" is gone)', () => {
    const all = [
      ...lesson.steps,
      ...lesson.practice,
      ...lesson.steps.flatMap((s) => (isProjectStep(s) ? s.briefs : [])),
    ];
    for (const item of all) {
      for (const hint of item.hints) expect(hint, item.id).not.toMatch(/^show me how/i);
    }
  });

  it('every text file belongs to a step (no misspelled file names)', () => {
    const briefIds = def.steps.flatMap((s) => (isProjectStep(s) ? s.briefs.map((b) => b.id) : []));
    const practiceIds = (def.practice ?? []).map((p) => `practice-${p.id}`);
    const names = new Set([
      'lesson',
      ...def.steps.map((s) => s.id),
      ...briefIds,
      ...practiceIds,
      ...(def.walkthrough ? ['walkthrough'] : []),
    ]);
    for (const file of listLessonFiles().filter((f) => f.lesson === def.id)) {
      expect(names.has(file.name), `${file.locale}/${file.name}.md`).toBe(true);
      expect(
        LOCALES.some((l) => l.code === file.locale),
        `${file.locale} is not in src/i18n/locales.ts`,
      ).toBe(true);
    }
  });

  // Practice steps are build or predict steps too, and get the same checks.
  const withPractice = [...lesson.steps, ...lesson.practice];

  for (const step of withPractice.filter(isPredictStep)) {
    describe(`predict step "${step.id}"`, () => {
      it('has circuits to predict (a challenge: at least two, with different tables)', () => {
        expect(step.circuits.length).toBeGreaterThanOrEqual(step.level === 'challenge' ? 2 : 1);
        const tables = step.circuits.map((c) => JSON.stringify(tableOf(c).rows));
        expect(new Set(tables).size).toBe(tables.length);
      });

      it('only predicts circuits that are fully locked, small, settled and connected', () => {
        for (const circuit of step.circuits) {
          expect(
            circuit.components.every((c) => c.locked),
            circuit.name,
          ).toBe(true);
          const table = tableOf(circuit);
          expect(table.inputs.length).toBeLessThanOrEqual(6);
          expect(table.outputs.length).toBeGreaterThan(0);
          for (const row of table.rows) {
            expect(row.settled).toBe(true);
            expect(row.outputs, circuit.name).not.toContain('X');
          }
        }
      });

      it('has at least one hint (a test-out has none: it is a test)', () => {
        if (def.kind === 'test-out') expect(step.hints).toEqual([]);
        else expect(step.hints.length).toBeGreaterThanOrEqual(1);
      });
    });
  }

  if (lesson.walkthrough) {
    const walkthrough = lesson.walkthrough;
    describe('walkthrough', () => {
      it(`has ${DEFAULT_LOCALE} text: a title, and one caption for each frame`, () => {
        expect(findLessonFile(def.id, DEFAULT_LOCALE, 'walkthrough')?.locale).toBe(DEFAULT_LOCALE);
        expect(walkthrough.title).not.toBe('Walkthrough');
        expect(walkthrough.captions).toHaveLength(walkthrough.frames.length);
        for (const caption of walkthrough.captions) expect(caption.length).toBeGreaterThan(20);
      });

      if (walkthrough.offerFrom) {
        it('is offered from one of its own steps', () => {
          expect(lesson.steps.map((s) => s.id)).toContain(walkthrough.offerFrom);
        });
      }

      it('never shows the answer to a step or practice in its lesson', () => {
        // Walkthroughs are offered while students work, so they mustn't give away a
        // prediction, a challenge, or a guided build's circuit. (A single gate the explain
        // step already shows is fine.)
        const tableOf = (doc: CircuitDoc) => {
          const result = computeTruthTable(doc);
          const io = findIO(doc);
          return JSON.stringify({
            inputs: io.inputs.map((p) => p.label),
            outputs: io.outputs.map((p) => p.label),
            rows: result.ok ? result.table.rows.map((r) => r.outputs) : null,
          });
        };
        const specTable = (spec: CheckSpec) =>
          JSON.stringify({
            inputs: spec.inputs,
            outputs: spec.outputs,
            rows: spec.expected.map((r) => r.outputs),
          });
        const gates = (doc: CircuitDoc) =>
          gateParts(doc)
            .map((c) => c.type)
            .sort()
            .join(',');
        const shown = tableOf(walkthrough.circuit);
        for (const step of [...lesson.steps, ...lesson.practice]) {
          if (isPredictStep(step)) {
            for (const c of step.circuits) expect(tableOf(c), step.id).not.toBe(shown);
          }
          if (!isBuildStep(step)) continue;
          // A challenge may share the table only when the walkthrough uses a gate the
          // challenge doesn't offer (e.g. "exactly one, without an XOR gate"): then the
          // construction is still the student's to find.
          const usesOtherGates = gateParts(walkthrough.circuit).some(
            (c) => !step.palette.includes(c.type),
          );
          if (step.kind === 'challenge' && !usesOtherGates) {
            expect(specTable(step.spec), step.id).not.toBe(shown);
          }
          const sameGates = gates(step.solution) === gates(walkthrough.circuit);
          if (gateParts(step.solution).length > 1 && sameGates) {
            expect(specTable(step.spec), step.id).not.toBe(shown);
          }
        }
      });

      it('shows a locked circuit, with frames that use its switches and parts', () => {
        const { circuit, frames } = walkthrough;
        expect(circuit.components.every((c) => c.locked)).toBe(true);
        const labels = findIO(circuit).inputs.map((p) => p.label);
        const ids = new Set(circuit.components.map((c) => c.id));
        expect(frames.length).toBeGreaterThanOrEqual(3);
        for (const frame of frames) {
          for (const label of Object.keys(frame.inputs)) expect(labels).toContain(label);
          for (const id of frame.highlight ?? []) expect(ids.has(id), id).toBe(true);
        }
      });
    });
  }

  if (lesson.practice.length > 0) {
    describe('practice steps', () => {
      it(`have unique ids and ${DEFAULT_LOCALE} text`, () => {
        const ids = lesson.practice.map((p) => p.practiceId);
        expect(new Set(ids).size).toBe(ids.length);
        for (const p of lesson.practice) {
          expect(findLessonFile(def.id, DEFAULT_LOCALE, p.id)?.locale, p.id).toBe(DEFAULT_LOCALE);
          expect(p.title, p.id).not.toBe(p.id);
          expect(p.prose.trim().length, p.id).toBeGreaterThan(20);
        }
      });

      it('are offered from build steps of this lesson, for mistakes the checker knows', () => {
        for (const p of lesson.practice) {
          expect(p.from.length, p.id).toBeGreaterThan(0);
          for (const from of p.from) {
            const step = lesson.steps.find((s) => s.id === from);
            expect(step && isBuildStep(step), `${p.id} from ${from}`).toBe(true);
          }
          for (const id of p.for) expect(MISCONCEPTION_IDS, p.id).toContain(id);
        }
      });
    });
  }

  for (const step of lesson.steps.filter(isProjectStep)) {
    describe.each(step.briefs.map((b) => [b.id, b] as const))(
      `project step "${step.id}", brief %s`,
      (briefId, brief) => {
        const spec = {
          inputs: brief.inputs,
          outputs: brief.outputs,
          rule: brief.example.rule,
          criteria: brief.criteria,
          ...(brief.constraints && { constraints: brief.constraints }),
        };

        it('keeps hints in the brief, not the project step (only brief hints are shown)', () => {
          expect(step.hints).toEqual([]);
        });

        it(`has ${DEFAULT_LOCALE} text with at least one hint`, () => {
          expect(findLessonFile(def.id, DEFAULT_LOCALE, briefId)?.locale).toBe(DEFAULT_LOCALE);
          expect(brief.title).not.toBe(briefId);
          expect(brief.prose.trim().length).toBeGreaterThan(20);
          expect(brief.hints.length).toBeGreaterThanOrEqual(1);
        });

        it('lists its inputs and outputs in the order the truth table shows them', () => {
          const { inputs, outputs } = findIO(brief.starter);
          expect(brief.inputs).toEqual(inputs.map((p) => p.label));
          expect(brief.outputs).toEqual(outputs.map((p) => p.label));
        });

        it('gives rows that exist, once each, and (for a student rule) leaves some open', () => {
          const rows = brief.rule.kind === 'student' ? brief.rule.given : brief.rule.rows;
          const numbers = rows.map((r) => rowNumber(r.inputs));
          expect(new Set(numbers).size).toBe(numbers.length);
          for (const r of rows) {
            expect(r.inputs).toHaveLength(brief.inputs.length);
            expect(r.outputs).toHaveLength(brief.outputs.length);
          }
          const total = 2 ** brief.inputs.length;
          if (brief.rule.kind === 'student') expect(rows.length).toBeLessThan(total);
          else expect(rows.length).toBe(total);
        });

        it("has an example rule that keeps the brief's rows and passes the rule checks", () => {
          expect(brief.example.rule).toHaveLength(2 ** brief.inputs.length);
          if (brief.rule.kind === 'fixed') expect(brief.example.rule).toEqual(brief.rule.rows);
          expect(gradeRule(spec).filter((c) => !c.pass)).toEqual([]);
        });

        it('has an example solution that passes every criterion', () => {
          const result = grade(brief.example.solution, spec);
          expect(result.criteria.filter((c) => !c.pass)).toEqual([]);
          expect(result.pass).toBe(true);
        });

        it('starter circuit does not already pass', () => {
          expect(grade(brief.starter, spec).pass).toBe(false);
        });

        it('only offers parts that exist, and the example only adds parts from the palette', () => {
          for (const type of brief.palette) expect(findComponentDef(type), type).toBeDefined();
          const starterIds = new Set(brief.starter.components.map((c) => c.id));
          for (const part of brief.example.solution.components) {
            if (!starterIds.has(part.id)) expect(brief.palette).toContain(part.type);
          }
          for (const part of brief.starter.components.filter((c) => c.locked)) {
            expect(brief.example.solution.components.map((c) => c.id)).toContain(part.id);
          }
        });
      },
    );
  }

  for (const step of withPractice.filter(isBuildStep)) {
    describe(`step "${step.id}"`, () => {
      it('reference solution passes the check', () => {
        const result = check(step.solution, step.spec);
        expect(result.diagnostics.filter((d) => d.severity === 'error')).toEqual([]);
        expect(result.pass).toBe(true);
      });

      it('starter circuit does not already pass', () => {
        expect(check(step.starter, step.spec).pass).toBe(false);
      });

      it('has at least one written hint (two more are worked out from the circuit)', () => {
        // A test-out is a test: no hints at all.
        if (def.kind === 'test-out') expect(step.hints).toEqual([]);
        else expect(step.hints.length).toBeGreaterThanOrEqual(1);
      });

      it("lists the spec's inputs and outputs in the order the truth table shows them", () => {
        // The truth table sorts switches and lights by label, or by the circuit's own
        // `columns`; the "wanted" column and the tried-rows count only line up when the
        // spec uses the same order, in the starter (and so the student's work) too, when
        // the starter already has every switch and light.
        const wanted = [...step.spec.inputs, ...step.spec.outputs].sort().join('|');
        const ready = (doc: typeof step.starter) => {
          const io = findIO(doc);
          return (
            [...io.inputs, ...io.outputs]
              .map((p) => p.label)
              .sort()
              .join('|') === wanted
          );
        };
        for (const doc of [step.starter, step.solution].filter(ready)) {
          const { inputs, outputs } = findIO(doc);
          expect(step.spec.inputs).toEqual(inputs.map((p) => p.label));
          expect(step.spec.outputs).toEqual(outputs.map((p) => p.label));
        }
      });

      it('lists rules (if any) that make exactly the expected rows', () => {
        if (!step.spec.rules) return;
        expect(step.spec.outputs).toHaveLength(1);
        expect(rowsFromRules(step.spec.inputs, step.spec.rules)).toEqual(step.spec.expected);
      });

      it('only offers parts that exist', () => {
        for (const type of step.palette) expect(findComponentDef(type), type).toBeDefined();
      });

      it('only offers gates the step allows (e.g. "only NAND")', () => {
        const allowed = step.spec.constraints?.allowedTypes;
        if (!allowed) return;
        const gates = step.palette.filter((t) => !findComponentDef(t)?.io);
        for (const type of gates) expect(allowed, type).toContain(type);
      });

      it('solution keeps every locked starter part', () => {
        const locked = step.starter.components.filter((c) => c.locked).map((c) => c.id);
        const solutionIds = new Set(step.solution.components.map((c) => c.id));
        for (const id of locked) expect(solutionIds.has(id)).toBe(true);
      });

      it('solution only adds parts from the palette', () => {
        const starterIds = new Set(step.starter.components.map((c) => c.id));
        const added = step.solution.components.filter((c) => !starterIds.has(c.id));
        for (const part of added) {
          expect(findComponentDef(part.type)).toBeDefined();
          expect(step.palette).toContain(part.type);
        }
      });

      it('predict-first steps also hide the truth table', () => {
        if (step.liveOutputs === false) expect(step.truthTable).toBe('hidden');
      });
    });
  }
});

/** Names a file in content/_shared/<locale>/ may have (see lessonText.ts). */
const SHARED_NAMES = [
  /^unit-\d+$/,
  /^gate-[A-Z]+$/,
  /^misconception-[a-z-]+$/,
  /^nudge-(stuck|untried-rows)$/,
  /^predict-reveal$/,
  /^page-(about|privacy|teachers)$/,
];

/** The {placeholders} each shared text may use (others would show up unfilled). */
const PLACEHOLDERS: [RegExp, string[]][] = [
  [/^misconception-/, ['output', 'input', 'rule']],
  [/^nudge-untried-rows$/, ['tried', 'total']],
];

/** Shared files every build needs in en-US. */
const REQUIRED_SHARED = [
  ...GATE_TYPES.map((t) => `gate-${t}`),
  ...MISCONCEPTION_IDS.map((id) => `misconception-${id}`),
  'nudge-stuck',
  'nudge-untried-rows',
  'predict-reveal',
  // The About, Privacy and For teachers pages.
  'page-about',
  'page-privacy',
  'page-teachers',
];

describe('lessons and units', () => {
  it('gives every picture in lesson text a description (alt text)', () => {
    // ![description](picture.png) – an empty description hides the picture from screen
    // readers, which is only right for decoration (and lessons have none).
    const files = import.meta.glob('./content/*/*/*.md', {
      query: '?raw',
      import: 'default',
      eager: true,
    }) as Record<string, string>;
    expect(Object.keys(files).length).toBeGreaterThan(50);
    for (const [path, text] of Object.entries(files)) {
      expect(text, path).not.toMatch(/!\[\s*\]\(/);
    }
  });

  it('fits completion codes, whose bits follow this order', () => {
    // A completion code has one bit per catalog entry, by position. If this list changes
    // (an entry added in the middle, or more than LESSON_BITS entries), bump VERSION in
    // codes.ts so old codes aren't misread, and update this list.
    expect(LESSON_DEFS.length).toBeLessThanOrEqual(LESSON_BITS);
    expect(LESSON_DEFS.map((l) => l.id)).toEqual([
      'editor-tour',
      'test-out-1',
      'signals',
      'not-and',
      'or-xor',
      'circuit-to-table',
      'unit-1-project',
      'test-out-2',
      'nand-nor',
      'xnor-if-then',
      'table-to-circuit',
      'adders',
      'unit-2-project',
    ]);
  });

  it('lists lessons in course order (gating opens them in this order)', () => {
    const numbers = LESSON_DEFS.map((l) => l.number);
    expect(numbers).toEqual([...numbers].sort((a, b) => a - b));
    const units = LESSON_DEFS.map((l) => l.unit);
    expect(units).toEqual([...units].sort((a, b) => a - b));
  });

  it('uses ids that progress can be saved under (lowercase letters, digits, dashes)', () => {
    for (const def of LESSON_DEFS) {
      for (const step of def.steps) {
        expect(isStepKey(`${def.id}/${step.id}`), `${def.id}/${step.id}`).toBe(true);
        if (!isProjectStep(step)) continue;
        for (const brief of step.briefs) {
          const key = `${def.id}/${step.id}--${brief.id}`;
          expect(isStepKey(key), key).toBe(true);
        }
      }
    }
  });

  it('lessons have unique ids, and each belongs to a unit', () => {
    const ids = LESSON_DEFS.map((l) => l.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const def of LESSON_DEFS) expect(UNITS, def.id).toContain(def.unit);
  });

  it(`every unit has a title and summary in ${DEFAULT_LOCALE}`, () => {
    for (const unit of UNITS) {
      const text = findSharedText(`unit-${unit}`, DEFAULT_LOCALE);
      expect(text?.locale, `unit-${unit}.md`).toBe(DEFAULT_LOCALE);
      expect(text?.title).toMatch(/\S/);
      expect(text?.prose).toMatch(/\S/);
    }
  });

  it(`has every required shared text in ${DEFAULT_LOCALE} (gate reminder, messages)`, () => {
    for (const name of REQUIRED_SHARED) {
      const text = findSharedText(name, DEFAULT_LOCALE);
      expect(text?.locale, `${name}.md`).toBe(DEFAULT_LOCALE);
      expect(text?.title, `${name}.md`).toMatch(/\S/);
    }
  });

  it("the Gate reminder shows the gates taught so far, and a test-out its own unit's", () => {
    const at = (id: string) =>
      introducedGates(
        LESSON_DEFS,
        LESSON_DEFS.findIndex((l) => l.id === id),
      );
    expect(at('signals')).toEqual([]);
    expect(at('not-and')).toEqual(['NOT', 'AND']);
    expect(at('test-out-1')).toEqual(['NOT', 'AND', 'OR', 'XOR']);
    expect(at('test-out-2')).toEqual(['NOT', 'AND', 'OR', 'XOR', 'NAND', 'NOR', 'XNOR']);
  });

  it('numbers every gate in a lesson circuit, so Circuit as text says "AND gate 1"', () => {
    // Circuit as text names a gate by the number at the end of its id, so an id like "g"
    // would be read out as "AND gate g".
    const circuits = (value: unknown): CircuitDoc[] => {
      if (typeof value !== 'object' || value === null) return [];
      if ('components' in value && Array.isArray(value.components)) return [value as CircuitDoc];
      return Object.values(value).flatMap(circuits);
    };
    for (const def of LESSON_DEFS) {
      for (const circuit of circuits(def)) {
        for (const part of gateParts(circuit)) {
          expect(part.id, `${def.id}: ${circuit.name}`).toMatch(/-\d+$/);
        }
      }
    }
  });

  it("keeps every part a step starts with, so the task's parts can't be deleted", () => {
    // A part a lesson puts on the canvas belongs to the task: locked, or kept (it can be
    // relabelled but not deleted). The one exception is a part the task is to remove, which
    // the reference solution leaves out (the editor tour's "Fix a mistake").
    for (const def of LESSON_DEFS) {
      for (const step of [...def.steps, ...(def.practice ?? [])]) {
        const starts: [CircuitDoc, CircuitDoc][] = isBuildStep(step)
          ? [[step.starter, step.solution]]
          : isProjectStep(step)
            ? step.briefs.map((brief) => [brief.starter, brief.example.solution])
            : [];
        for (const [starter, solution] of starts) {
          for (const part of starter.components) {
            if (!solution.components.some((c) => c.id === part.id)) continue;
            expect(canDelete(part), `${def.id}/${step.id}: ${part.label ?? part.id}`).toBe(false);
          }
        }
      }
    }
  });

  it('lessons only introduce real gates', () => {
    for (const def of LESSON_DEFS) {
      for (const type of def.introduces ?? []) expect(GATE_TYPES, def.id).toContain(type);
    }
  });

  it('circuits the student only reads (predictions, walkthroughs) use gates taught by then', () => {
    // These circuits can't be changed, so a gate the student hasn't met would leave them
    // stuck, and the Gate reminder would have no card for it.
    LESSON_DEFS.forEach((def, index) => {
      const taught = introducedGates(LESSON_DEFS, index);
      const read = [
        ...[...def.steps, ...(def.practice ?? [])].filter(isPredictStep).flatMap((s) => s.circuits),
        ...(def.walkthrough ? [def.walkthrough.circuit] : []),
      ];
      for (const circuit of read) {
        for (const part of gateParts(circuit)) {
          expect(taught, `${def.id}: ${circuit.name}`).toContain(part.type);
        }
      }
    });
  });

  it('shared texts only use the placeholders that are filled in', () => {
    for (const file of listLessonFiles().filter((f) => f.lesson === SHARED_FOLDER)) {
      const text = findSharedText(file.name, file.locale);
      const used = [
        ...`${text?.title} ${text?.prose} ${text?.hints.join(' ')}`.matchAll(/\{([a-z]+)\}/g),
      ].map((m) => m[1]);
      const allowed = PLACEHOLDERS.find(([name]) => name.test(file.name))?.[1] ?? [];
      for (const name of used) expect(allowed, `${file.locale}/${file.name}.md`).toContain(name);
    }
  });

  it('every shared text file has a known name and language', () => {
    for (const file of listLessonFiles().filter((f) => f.lesson === SHARED_FOLDER)) {
      expect(
        SHARED_NAMES.some((name) => name.test(file.name)),
        `${file.locale}/${file.name}.md`,
      ).toBe(true);
      expect(LOCALES.some((l) => l.code === file.locale)).toBe(true);
    }
  });
});
