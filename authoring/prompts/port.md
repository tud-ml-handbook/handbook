# Port a notebook to a handbook page

The author gives a Jupyter notebook, an R Markdown or Quarto file, or a script, and the handbook
page it should go into. Port it to the handbook's format. The text stays the author's.

## First, propose a mapping

Before you change anything, give the author a table with one row per cell or chunk:

| Cell | Becomes | Note |
| --- | --- | --- |

where "Becomes" is one of: text, figure (with a name), code cell, code block, table, dropped.
Wait for the author's answer before writing.

## Then port it

- **Text.** Carry the markdown over into the page as MyST Markdown and keep the author's wording.
  Write maths as `$...$` and `$$...$$`, and fit the headings to the page structure in the style
  guide. Do not rewrite the prose; afterwards, suggest a review with the `style-check` skill.
  Pages are `.md` files, not notebooks, so they can be reviewed line by line; do not add the
  `.ipynb` to the book.
- **Plots.** Every plot becomes an interactive JavaScript figure, built as described in "Figure
  conventions" below. Do not embed the notebook's images.
  - Show the same thing: the same axes, labels, units and data. Where the notebook varies a
    parameter over several plots, one figure with a slider usually replaces them.
  - Recreate the data. If the notebook generates it (a formula or a seeded random sample),
    generate it in the figure with `seeded()` and the same parameters. If it loads a dataset,
    put a small sample in the figure's script, or in a JSON file next to it if it has more than
    about 200 values, and say where the sample comes from.
  - Check a few values in the figure against the notebook's output.
  - The plot images are saved where the notebook section below says; look at them.
- **Python the reader should run** becomes a `code-cell` block (the page template has the
  frontmatter it needs). Cells run when the book is built and in the reader's browser (Pyodide)
  after they press Live code: no files and no network, so put small data in the code. Packages
  the cells import must be in `requirements.txt` for the build, and must exist in Pyodide for
  the browser. Keep cells short and make them print something.
- **R code.** The book cannot run R. Ask the author whether to translate it to Python for a
  `code-cell`, or to show it as a static `r` code block.
- **Set-up code** that only loads data or draws plots is dropped: the figures replace it.
- **Printed tables** become Markdown tables; numbers the text refers to go into the text.

Finish with `node authoring/assist.mjs lint <page>` and check the page and its figures in the
local preview (`node authoring/preview.mjs`), in light and dark mode.
