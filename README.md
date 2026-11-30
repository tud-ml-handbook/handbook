# Machine Learning Handbook

An online handbook on the basics of machine learning, with interactive figures and Python code
readers can edit and run in the browser. Read it at https://tud-ml-handbook.github.io/handbook/.

The book is a [TeachBooks](https://teachbooks.io) book (Jupyter Book 1), the format that the TU
Delft Library supports for open textbooks.

## Layout

- `book/`: the book. Pages are MyST Markdown files in section folders; `_toc.yml` sets their
  order, `_config.yml` the settings. Interactive figures are in `_static/figures/`.
- `authoring/`: the style guide, storylines and tools for authors. See
  [`authoring/README.md`](authoring/README.md) to start writing.
- `.github/workflows/`: `call-deploy-book.yml` builds the book with the TeachBooks workflow and
  publishes it to GitHub Pages; `style-lint.yml` checks pages on pull requests.

## Building the book

```sh
python -m venv .venv
.venv/bin/pip install -r requirements.txt
.venv/bin/teachbooks build book              # the book is in book/_build/html
```

While writing, `node authoring/preview.mjs` serves the book at http://localhost:8000 and rebuilds
it when you save.

## Publishing

Pushing to GitHub builds the book. `main` is published at
https://tud-ml-handbook.github.io/handbook/, and every other branch as a preview at
`https://tud-ml-handbook.github.io/handbook/<branch>/`. Only `book/` is published; the authoring
tools are not part of the site.

## Licence

The text is licensed under [CC BY 4.0](LICENSE).
