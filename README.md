# vscode-compact-tabs

Moves the VS Code editor tab close button on top of the file icon, and reclaims the
horizontal space VS Code reserves for it.

Applies when `workbench.editor.tabActionLocation` is `"left"`. The file icon shows
normally; hovering a tab swaps it for the close button.

## Why this exists

VS Code lets the tab action column collapse when actions are on the **right**:

```css
/* multieditortabscontrol.css */
.tab.tab-actions-right.sizing-shrink > .tab-actions,
.tab.tab-actions-right.sizing-fixed > .tab-actions {
	flex: 0;
	overflow: hidden; /* let the tab actions be pushed out of view ... */
}
```

There is no equivalent for `tab-actions-left`. Instead core *adds* space —
`min-width: 80px` plus a 5px `.tab-fade-hider` spacer — so left-aligned close buttons
permanently cost about 28px per tab. This stylesheet removes that cost by overlaying the
button on the icon.

## Install

Requires [Custom UI Style](https://marketplace.visualstudio.com/items?itemName=subframe7536.custom-ui-style)
(`subframe7536.custom-ui-style`), because **VS Code has no extension API for styling the
workbench chrome** — see [microsoft/vscode#3112](https://github.com/microsoft/vscode/issues/3112),
closed in 2017 delivering colour theming only. The only way to change tab layout is to
patch VS Code's own files, which is what that extension does.

1. Give your user write access to the app bundle. On macOS 14+, `sudo chown` is blocked by
   App Management protection, so either grant your terminal **System Settings → Privacy &
   Security → App Management** and run:

   ```sh
   sudo chown -R $(whoami) "/Applications/Visual Studio Code.app/Contents/Resources/app"
   ```

   or do it in Finder: **Get Info** on `Contents/Resources/app` → Sharing & Permissions →
   set your user to Read & Write → **gear menu → "Apply to enclosed items…"**. The last
   step is essential; without it only the top-level folder changes.

2. Install Custom UI Style:

   ```sh
   code --install-extension subframe7536.custom-ui-style
   ```

3. Copy the contents of [settings.json](settings.json) into your VS Code user settings,
   along with:

   ```jsonc
   "workbench.editor.tabActionLocation": "left",
   "custom-ui-style.webview.removeCSP": false  // optional, see Downsides
   ```

4. Run **`Custom UI Style: Reload`** from the Command Palette, then quit VS Code entirely
   (⌘Q). Reload Window is not enough on macOS.

To undo, remove `custom-ui-style.stylesheet` and reload, or run
**`Custom UI Style: Rollback, cleanup and restart instantly`**.

## How it works

| Rules | Purpose |
| --- | --- |
| 1–2 | Undo core's `flex-direction: row-reverse` and restore `padding-left` (10px, or 5px for `shrink`/`fixed`) |
| 3–4 | Reclaim reserved space: reset the `min-width` bump, drop the 5px `.tab-fade-hider` |
| 5–7 | `position: absolute` the action bar over the icon box at `z-index: 7` |
| 8–9 | 16px glyph in a 20px rounded backplate, tinted on hover |
| 10 | `visibility: hidden` on the icon when hovered, dirty, pinned or focused |
| 11–12 | Undo core forcing the button visible on the active tab; restore it for hover/dirty/pinned |
| 13 | Only accept clicks once the button is visible |

This is the same technique VS Code itself uses in its Modern UI tab theme
(`src/vs/workbench/contrib/modernUI/browser/media/tabs.css`). Modern UI is excluded via
`:not(.modern-ui-tabs)` since it already positions `.tab-actions` absolutely.

Three details that are load-bearing and easy to break when editing by hand:

- **Rule 11 is deliberately less specific than rule 12** (it omits `:not(.sticky-compact)`),
  so the hover/dirty restore wins regardless of JSON key order. Tidying that up makes the
  close button show permanently on the active tab.
- **Selectors target `.tab-actions .action-label`, never the codicon class.** Core recently
  renamed `codicon-close` to `codicon-close-small`.
- **The icon is hidden with `visibility`, not `display`**, so the 16px box stays and the
  label never shifts sideways on hover.

The backplate is 20px around a 16px glyph, which is why the action bar is 20px wide and
offset by −2px: that keeps the glyph centred on the 16px icon slot rather than on the
backplate. `box-sizing: content-box` is set explicitly so the 2px padding stays additive.

`custom-ui-style.stylesheet` appends to the end of `workbench.desktop.main.css`, so these
rules also win on source order. They are written to win on specificity alone anyway, which
is what `custom-ui-style.external.imports` would require — that route links *before* the
workbench stylesheet.

## Regenerating

`settings.json` and `tabs.css` are generated from [generate.ts](generate.ts):

```sh
bun install
bun run check     # type-check, regenerate, validate the CSS
```

Edit `generate.ts`, never the generated files. `tabs.css` is the readable form of the same
rules — useful for pasting into DevTools while iterating.

## Downsides

1. **Not a supported customisation.** It depends on a third-party extension rewriting VS
   Code's installed files.
2. **"Your Code installation appears to be corrupt."** Patching invalidates the SHA-256
   checksums in `product.json`. Custom UI Style suppresses this by recomputing them.
3. **Does not survive VS Code updates.** An update restores the original files *and* root
   ownership, so both the `chown` and `Custom UI Style: Reload` must be repeated.
4. **Modifying the bundle invalidates VS Code's code signature.**
5. **These are private internal selectors** with no stability guarantee. Microsoft is
   actively changing this area — Modern UI is landing, the workbench path moved from
   `electron-sandbox` to `electron-browser`, and the close icon was renamed. Expect to
   revisit this.
6. **Custom UI Style's `webview.removeCSP` defaults to `true`**, stripping
   Content-Security-Policy from all webviews. That is a real security downgrade unrelated
   to this stylesheet; set it to `false` unless you need it.
7. **The click target shrinks from 28px to 16px** and now sits on the file icon, a common
   click and drag-start target. Expect occasional accidental closes.
8. **Modified files show the dirty dot instead of their icon** until hovered. Intentional,
   matching JetBrains IDEs. Pair with `"workbench.editor.highlightModifiedTabs": true` so
   modified state is still visible at a glance.
9. **Pinned tabs** behave the same way — the unpin glyph replaces the icon.
10. **Hover-only reveal is poor for touch and keyboard-only use.**
11. **Read-only installs are unsupported** — Snap, AppImage and all-users MSI fail with
    `EROFS`.

## Verified against

VS Code 1.133.0, Custom UI Style 0.7.1, macOS.

## License

MIT
