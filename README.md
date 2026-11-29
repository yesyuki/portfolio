# yukisan.tech

Source for my portfolio: one static page, hand-written HTML, CSS and about 200 lines of
vanilla JavaScript. No framework, no build step, no analytics, no CDN.

## Layout

```
index.html            the whole page
style.css             tokens, layout, dark + light themes, print rules
app.js                theme toggle, the command box, copy buttons, nav state
assets/fonts/         JetBrains Mono (variable, latin) + its OFL licence
assets/favicon.svg
```

## The command box

The hero has a small command reader — it is optional, the page works without JavaScript.
Supported: `ls`, `cat <name>`, `open <section>`, `whoami`, `stack`, `theme <dark|light|auto>`,
`neofetch`, `sudo`, `clear`. Arrow keys walk the history.

Theme: with no stored choice the page follows `prefers-color-scheme`; the header toggle stores
explicit dark/light, and `theme auto` clears it. With JavaScript off, a CSS media query does the
same job, which is why the light token block is duplicated inside `@media (prefers-color-scheme: light)`.

## Local preview

```sh
python3 -m http.server 8000
# then open http://localhost:8000
```

## Editing

- Content lives in `index.html`; the ids `#portal`, `#stockroom`, `#kotoba` are also what
  `cat <name>` resolves against.
- Colours and spacing are CSS custom properties at the top of `style.css`; the light theme is a
  single token block.
- Fonts are self-hosted, so the page renders identically offline.

## Licence

Text and design are mine. JetBrains Mono is under the SIL Open Font License, included at
`assets/fonts/OFL.txt`.
