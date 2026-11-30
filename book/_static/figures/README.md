# Interactive figures

The interactive figures are plain JavaScript files in this folder. There is no build step and no
modules: the browser loads the files as they are.

## Using a figure on a page

Put an empty `<figure>` where the figure should appear and write the caption yourself:

```html
<figure class="fig" data-figure="linear-regression">
<figcaption>The cyan line is the model and the dashed orange segments are the residuals.</figcaption>
</figure>
```

Keep the block free of blank lines, or MyST stops reading it as HTML. Markdown and `$maths$` do
not work inside the caption; use `<i>θ</i>` for italics.

## Files

- `plot.js` holds the shared helpers as `window.MLFig`: `scale`, `autosize`, `axes`, `pointer`,
  `seeded`, `gauss`, `reducedMotion`, `uid` and `each`.
- One file per figure (`linear-regression.js`, `gradient-descent.js`, `knn.js`, `workflow.js`).
- `figures.css` holds the shared styles and each figure's own styles.

## Making a new figure

1. Copy an existing figure file, such as `linear-regression.js`, and name it after the figure.
2. Keep the structure: an IIFE that reads helpers from `window.MLFig`, a `markup(id)` function with
   the plot (an `<svg class="fig-plot" role="img" aria-label="...">` or a `<canvas>`) and the
   controls, and a `setup(root)` that inserts the markup with
   `root.insertAdjacentHTML('afterbegin', ...)`, so the caption stays last, and wires up events.
   End with `each('your-name', setup)`, which runs `setup` on every
   `<figure data-figure="your-name">`.
3. Do not use `import`, `export` or `type="module"`. Sphinx also adds a second, non-module copy of
   module scripts, so a module figure would break.
4. Add the figure's styles to `figures.css` under a class that `setup` adds to the figure.
   Use the theme's colour variables (`--pst-color-background`, `--pst-color-surface`,
   `--pst-color-border`, `--pst-color-text-base`, `--pst-color-text-muted`,
   `--pst-color-primary`) and the series colours `--fig-a` (cyan) and `--fig-b` (orange), so the
   figure works in light and dark mode. A canvas cannot use CSS variables directly: read them with
   `getComputedStyle` and redraw when `<html data-theme>` changes, as `knn.js` does.
5. Register the file in `book/_config.yml` under `sphinx.config.html_js_files`, after
   `figures/plot.js`, as `figures/your-name.js`.
6. Build with `teachbooks build book` and check the figure in light and dark mode and at phone
   width.
