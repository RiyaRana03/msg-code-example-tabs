# Code Example Tabs

Documentation-style code blocks with tabs (npm / yarn / pnpm, HTML / CSS / JS), a file name label and a copy button. Choosing a tab in one block switches every block on the page that shares the same group.

🔗 **Live demo:**https://roaring-pegasus-2cbbe8.netlify.app/

## Features

- Dark code blocks with tabs in the header and a file name label
- Copy button that changes to "Copied!"
- Copies the raw code, not the highlighted HTML
- Tabs sync across all blocks with the same `data-group`
- Your choice is saved in `localStorage` and restored on reload
- Small hand-written syntax highlighter (keywords, strings, comments, numbers)
- Optional line numbers with `data-line-numbers`
- Long lines scroll horizontally inside the block
- Keyboard support (arrow keys, Home, End)
- Works down to 320px wide

## Files

| File | Purpose |
| --- | --- |
| `index.html` | Demo docs page with 4 code groups |
| `style.css` | Styles and design tokens (CSS variables) |
| `script.js` | Highlighter, tab sync, localStorage and copy logic |

## How to use

Each block is a `.code-group` with a `data-group` name. Blocks with the same name switch together.

```html
<div class="code-group" data-group="package-manager" data-line-numbers>
  <!-- tab buttons -->
  <!-- .code-panel blocks with data-tab, data-lang and data-file -->
</div>
```

- `data-group` - blocks with the same value stay in sync (for example `package-manager` or `language`)
- `data-line-numbers` - add it to show line numbers
- `data-lang` on a panel - `bash`, `html`, `css`, `js`, `python` or `java`
- `data-file` on a panel - the file name shown under the tabs

To add a language, add a rule list for it in the `RULES` object in `script.js`.

## Dependencies

- Inter - https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600;700&display=swap
- JetBrains Mono - https://fonts.googleapis.com/css2?family=JetBrains+Mono:wght@400;500&display=swap

## Run locally

Open `index.html` in a browser. For the clipboard API, use a local server such as the VS Code Live Server extension.

## Tech stack

HTML5, CSS3, vanilla JavaScript. No frameworks.

## Browser support

Chrome, Firefox, Safari and Edge, on desktop, tablet and mobile.

---

Built by MetaSkillGroup.
