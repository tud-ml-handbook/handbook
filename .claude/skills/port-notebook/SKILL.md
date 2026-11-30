---
name: port-notebook
description: Port a Jupyter notebook (.ipynb), R Markdown or Quarto file (.Rmd, .qmd), or an R or Python script into a handbook page, turning its plots into JavaScript figures and its runnable code into code cells. Use when an author wants to bring a notebook, lecture notes with code, or existing plots into the handbook.
---

# Port a notebook

The author's text stays theirs; propose a mapping first and port only after they agree.

1. Find the notebook and the page it should go into. If the page does not exist yet, agree on
   its section, file name and title, and run `node authoring/assist.mjs new <section>/<page> "<Title>"`.
2. Run `node authoring/assist.mjs port <notebook> <page>`. It prints a prompt with the
   instructions, the notebook as text, the figure conventions, an example figure and the page. For
   a `.ipynb` file it saves the plot images to a temporary folder and names it; look at them.
3. Follow that prompt: give the author the mapping table and wait for their answer.
4. Port the agreed parts: text into the page, plots into figures in `book/_static/figures/`,
   runnable code into `code-cell` blocks. Check the page in the local preview
   (`node authoring/preview.mjs`) in light and dark mode, and run `node authoring/assist.mjs lint <page>`.
5. Suggest a review with the `style-check` skill when the page is in place.
