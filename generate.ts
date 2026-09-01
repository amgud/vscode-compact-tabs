/**
 * Generates the Custom UI Style stylesheet that overlays the editor tab close button
 * on top of the file icon when `workbench.editor.tabActionLocation` is `"left"`.
 *
 * Outputs:
 *   dist/settings.json - paste into VS Code user settings
 *   dist/tabs.css      - the same rules, readable, for reference and debugging
 *
 * Run with: bun run generate
 */

import { write } from 'bun';

/** Base selector for a single editor tab (classic chrome). */
const TAB =
  '.monaco-workbench:not(.modern-ui-tabs) .part.editor > .content .editor-group-container > .title .tabs-container > .tab';

/**
 * Classic tabs that render their actions on the left.
 *
 * `:not(.modern-ui-tabs)` excludes VS Code's Modern UI tab theme, which has its own
 * spacing scale. `.modern-ui-tabs` adds a class to the specificity, which every rule
 * here relies on to outweigh the core rule it overrides.
 */
const LEFT = `${TAB}.tab-actions-left:not(.sticky-compact)`;

/** Base selector for a Modern UI tab. */
const MODERN_TAB =
  '.monaco-workbench.modern-ui-tabs .part.editor > .content .editor-group-container > .title .tabs-container > .tab';

/** Modern UI tabs that render their actions on the left. */
const MODERN_LEFT = `${MODERN_TAB}.tab-actions-left:not(.sticky-compact)`;

/** Matches core's `.tab { padding-left: 10px }`. */
const PAD = 10;

/** Core reduces tab padding to 5px when tabs can shrink. */
const PAD_COMPACT = 10;

/** Width of the file icon box: `.monaco-icon-label::before { width: 16px }`. */
const ICON = 16;

/** Hover backplate size. The glyph stays at ICON; the difference becomes padding. */
const BUTTON = 20;

/** Backplate overhang per side, used to keep the glyph centred on the icon slot. */
const INSET = (BUTTON - ICON) / 2;

interface Rule {
  note: string;
  selectors: string[];
  style: Record<string, string>;
}

const rules: Rule[] = [
  {
    note: 'Undo the flex flip and restore the leading padding core zeroes out.',
    selectors: [LEFT],
    style: {
      'flex-direction': 'row',
      'padding-left': `${PAD}px`,
      'padding-right': `${PAD}px`,
    },
  },
  {
    note: 'Same for Modern UI; !important overrides its built-in padding-left: 28px !important.',
    selectors: [MODERN_LEFT],
    style: {
      'flex-direction': 'row',
      position: 'relative',
      'padding-left': `${PAD}px !important`,
      'padding-right': `${PAD}px !important`,
    },
  },
  {
    note: 'Shrink and fixed sizing use tighter padding.',
    selectors: [
      `${TAB}.sizing-shrink.tab-actions-left:not(.sticky-compact)`,
      `${TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact)`,
    ],
    style: {
      'padding-left': `${PAD_COMPACT}px`,
      'padding-right': `${PAD_COMPACT}px`,
    },
  },
  {
    note: 'Modern UI shrink/fixed padding override.',
    selectors: [
      `${MODERN_TAB}.sizing-shrink.tab-actions-left:not(.sticky-compact)`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact)`,
    ],
    style: {
      'padding-left': `${PAD_COMPACT}px !important`,
      'padding-right': `${PAD_COMPACT}px !important`,
    },
  },
  {
    note: 'Core bumps fixed-sizing tabs to min-width 80px purely to fit a left close button.',
    selectors: [
      `${TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact)`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact)`,
    ],
    style: {
      'min-width':
        'var(--tab-sizing-current-width,var(--tab-sizing-fixed-min-width,50px))',
    },
  },
  {
    note: 'Hide the truncation gradient and its spacer. The gradient is on .tab-fade; .tab-fade-hider is a 5px solid cover core adds beside a left close button.',
    selectors: [
      `${TAB}.sizing-shrink.tab-actions-left > .tab-fade`,
      `${TAB}.sizing-fixed.tab-actions-left > .tab-fade`,
      `${TAB}.sizing-shrink.tab-actions-left > .tab-fade-hider`,
      `${TAB}.sizing-fixed.tab-actions-left > .tab-fade-hider`,
      `${MODERN_TAB}.sizing-shrink.tab-actions-left > .tab-fade`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left > .tab-fade`,
      `${MODERN_TAB}.sizing-shrink.tab-actions-left > .tab-fade-hider`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left > .tab-fade-hider`,
    ],
    style: { display: 'none' },
  },
  {
    note: 'Kill the ::after pseudo-element on the label container that also draws a fade gradient on the right edge.',
    selectors: [
      `${TAB}.sizing-shrink.tab-actions-left > .tab-label > .monaco-icon-label-container::after`,
      `${TAB}.sizing-fixed.tab-actions-left > .tab-label > .monaco-icon-label-container::after`,
      `${MODERN_TAB}.sizing-shrink.tab-actions-left > .tab-label > .monaco-icon-label-container::after`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left > .tab-label > .monaco-icon-label-container::after`,
    ],
    style: { display: 'none' },
  },
  {
    note: 'Lift the action bar out of the flex row and park it over the icon box. Offset by INSET so the backplate is centred on the icon rather than the glyph. z-index 7 sits above .tab (0) and below .sticky-tab (8), matching core.',
    selectors: [`${LEFT} > .tab-actions`],
    style: {
      position: 'absolute',
      top: '0',
      bottom: '0',
      left: `${PAD - INSET}px`,
      width: `${BUTTON}px`,
      margin: '0',
      'z-index': '7',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      overflow: 'visible',
      'pointer-events': 'none',
    },
  },
  {
    note: 'Same overlay for Modern UI; !important overrides its built-in tab-actions positioning.',
    selectors: [`${MODERN_LEFT} > .tab-actions`],
    style: {
      position: 'absolute !important',
      top: '0 !important',
      bottom: '0 !important',
      left: `${PAD - INSET}px !important`,
      right: 'auto !important',
      width: `${BUTTON}px !important`,
      margin: '0 !important',
      'z-index': '7',
      display: 'flex',
      'align-items': 'center',
      'justify-content': 'center',
      overflow: 'visible',
      'pointer-events': 'none',
    },
  },
  {
    note: 'Keep the overlay aligned with the tighter padding above.',
    selectors: [
      `${TAB}.sizing-shrink.tab-actions-left:not(.sticky-compact) > .tab-actions`,
      `${TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact) > .tab-actions`,
    ],
    style: { left: `${PAD_COMPACT - INSET}px` },
  },
  {
    note: 'Modern UI shrink/fixed overlay alignment.',
    selectors: [
      `${MODERN_TAB}.sizing-shrink.tab-actions-left:not(.sticky-compact) > .tab-actions`,
      `${MODERN_TAB}.sizing-fixed.tab-actions-left:not(.sticky-compact) > .tab-actions`,
    ],
    style: { left: `${PAD_COMPACT - INSET}px !important` },
  },
  {
    note: 'Collapse the 28px action column to the width of the backplate.',
    selectors: [
      `${LEFT} > .tab-actions > .monaco-action-bar`,
      `${MODERN_LEFT} > .tab-actions > .monaco-action-bar`,
    ],
    style: { width: `${BUTTON}px` },
  },
  {
    note: 'Size the glyph and give it a rounded backplate. content-box keeps the padding additive, so a 16px glyph yields a 20px box. Targets .action-label rather than the codicon class, which core recently renamed from codicon-close to codicon-close-small.',
    selectors: [
      `${LEFT} > .tab-actions .action-label.codicon`,
      `${MODERN_LEFT} > .tab-actions .action-label.codicon`,
    ],
    style: {
      'box-sizing': 'content-box',
      width: `${ICON}px`,
      height: `${ICON}px`,
      'font-size': `${ICON}px`,
      padding: `${INSET}px`,
      'border-radius': '4px',
      'background-color': 'transparent',
    },
  },
  {
    note: 'Hover state for the button itself: subtle backplate plus a brighter glyph.',
    selectors: [
      `${LEFT} > .tab-actions .action-label.codicon:hover`,
      `${MODERN_LEFT} > .tab-actions .action-label.codicon:hover`,
    ],
    style: {
      'background-color': 'var(--vscode-toolbar-hoverBackground)',
      color: 'var(--vscode-tab-activeForeground,var(--vscode-foreground))',
    },
  },
  {
    note: 'Hide the file icon whenever the action bar is showing. visibility rather than display keeps the 16px box so the label never shifts sideways.',
    selectors: [
      `${LEFT}.has-icon:hover > .monaco-icon-label::before`,
      `${LEFT}.has-icon.dirty > .monaco-icon-label::before`,
      `${LEFT}.has-icon.sticky:not(.pinned-action-off) > .monaco-icon-label::before`,
      `${LEFT}.has-icon:has(> .tab-actions .action-label:focus) > .monaco-icon-label::before`,
      `${LEFT}.has-icon:hover > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${LEFT}.has-icon.dirty > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${LEFT}.has-icon.sticky:not(.pinned-action-off) > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${LEFT}.has-icon:has(> .tab-actions .action-label:focus) > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${MODERN_LEFT}.has-icon:hover > .monaco-icon-label::before`,
      `${MODERN_LEFT}.has-icon.dirty > .monaco-icon-label::before`,
      `${MODERN_LEFT}.has-icon.sticky:not(.pinned-action-off) > .monaco-icon-label::before`,
      `${MODERN_LEFT}.has-icon:has(> .tab-actions .action-label:focus) > .monaco-icon-label::before`,
      `${MODERN_LEFT}.has-icon:hover > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${MODERN_LEFT}.has-icon.dirty > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${MODERN_LEFT}.has-icon.sticky:not(.pinned-action-off) > .monaco-icon-label > .monaco-icon-label-iconpath`,
      `${MODERN_LEFT}.has-icon:has(> .tab-actions .action-label:focus) > .monaco-icon-label > .monaco-icon-label-iconpath`,
    ],
    style: { visibility: 'hidden' },
  },
  {
    note: 'Core pins the close button to opacity 1 on the active tab; keep it hidden until hover. Deliberately omits :not(.sticky-compact) so it stays one class LESS specific than the restore rule below, making key order irrelevant. High contrast themes inject their own opacity: 1 !important, hence the !important.',
    selectors: [`${TAB}.tab-actions-left.active > .tab-actions .action-label`],
    style: { opacity: '0 !important' },
  },
  {
    note: 'Modern UI shows the close button on all tabs; hide it unconditionally and let the restore rule below bring it back on hover/dirty/sticky/focus.',
    selectors: [`${MODERN_TAB}.tab-actions-left > .tab-actions .action-label`],
    style: { opacity: '0 !important' },
  },
  {
    note: 'States that convey information rather than an affordance stay visible.',
    selectors: [
      `${LEFT}:hover > .tab-actions .action-label`,
      `${LEFT}.dirty > .tab-actions .action-label`,
      `${LEFT}.sticky:not(.pinned-action-off) > .tab-actions .action-label`,
      `${LEFT} > .tab-actions .action-label:focus`,
      `${MODERN_LEFT}:hover > .tab-actions .action-label`,
      `${MODERN_LEFT}.dirty > .tab-actions .action-label`,
      `${MODERN_LEFT}.sticky:not(.pinned-action-off) > .tab-actions .action-label`,
      `${MODERN_LEFT} > .tab-actions .action-label:focus`,
    ],
    style: { opacity: '1 !important' },
  },
  {
    note: 'Only accept clicks once the button is actually visible.',
    selectors: [
      `${LEFT}:not(.close-action-off):hover > .tab-actions`,
      `${LEFT}:not(.close-action-off):focus-within > .tab-actions`,
      `${MODERN_LEFT}:not(.close-action-off):hover > .tab-actions`,
      `${MODERN_LEFT}:not(.close-action-off):focus-within > .tab-actions`,
    ],
    style: { 'pointer-events': 'auto' },
  },
];

const declarations = (style: Record<string, string>) =>
  Object.entries(style)
    .map(([prop, value]) => `${prop}:${value};`)
    .join('');

// Matches custom-ui-style's generateStyleFromObject: each key is a selector list.
const stylesheet = Object.fromEntries(
  rules.map((rule) => [rule.selectors.join(','), declarations(rule.style)])
);

const css = rules
  .map((rule) => {
    const props = Object.entries(rule.style)
      .map(([prop, value]) => `  ${prop}: ${value};`)
      .join('\n');
    return `/* ${rule.note} */\n${rule.selectors.join(',\n')} {\n${props}\n}`;
  })
  .join('\n\n');

await write(
  'dist/settings.json',
  `${JSON.stringify({ 'custom-ui-style.stylesheet': stylesheet }, null, 2)}\n`
);
await write('dist/tabs.css', `${css}\n`);

console.log(`Wrote dist/settings.json and dist/tabs.css (${rules.length} rules)`);
