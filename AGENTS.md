# Machine Learning Handbook

An online handbook on the basics of machine learning, built with TeachBooks (Jupyter Book 1).
Pages are MyST Markdown files in `book/`, listed in `book/_toc.yml`; see `README.md` for the
layout and how to build the book, and `authoring/README.md` for how authors work.

The published book (GitHub Pages) is built from `book/` only. The authoring tools in `authoring/`
and the review highlighting stay local; never add them to `book/`.

## Helping authors

Authors write the text. Help them check and plan it, and draft exercises and figures; do not write
or rewrite the text of pages unless they ask. Each task has a skill in `.agents/skills/`:

- **Starting or planning a page** (new page, storyline, outline, structure): `plan-page`.
- **Checking a page** (style guide, storyline, or only figures, exercises and code), and applying
  or dismissing numbered findings: `style-check`.
- **Exercises** for a page: `add-exercises`.
- **A figure or interactive visualisation** for a page: `add-figure`. Figures are plain JavaScript
  in `book/_static/figures/`, not Python plots.
- **Porting a notebook or script** (`.ipynb`, `.Rmd`, `.qmd`, `.R`, `.py`) into a page:
  `port-notebook`.

Each runs `node authoring/assist.mjs`, which prints the prompt to follow. The style guide is
`authoring/STYLEGUIDE.md`; storylines are in `authoring/storylines/`, at the same path as the
page. Review results go to `authoring/reviews/` and are highlighted on the page by the local preview,
`node authoring/preview.mjs`.

After editing a page, run `node authoring/assist.mjs lint <page>` and fix any "must" findings.

The skills exist twice, in `.agents/skills/` and `.claude/skills/`; change both the same way.
