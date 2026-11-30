---
name: style-check
description: Check a handbook page against the style guide and its approved storyline, and report problems with suggested fixes, highlighted on the page in the local preview. Use when an author asks to check, review or lint a page, chapter or .md file, to check the style guide, to highlight or show the problems, to check whether a page still follows its storyline, or to review only the figures, exercises and code. Also use when they ask to apply or dismiss numbered findings of a review.
---

# Style check

The author wrote the page. Report problems and suggested fixes; do not edit the page unless the
author asks you to apply specific findings.

1. Find the page. If the author did not name one, use the `.md` files under `book/` changed in
   `git status`, and ask if that is ambiguous.
2. Choose a focus. Use `all` (style guide and storyline) unless the author limits the review:
   - `style`: only when they ask for the style guide alone, without the storyline;
   - `storyline`: only whether the page follows its approved storyline;
   - `media`: only figures, visualisations, exercises and code cells.
3. Run `node authoring/assist.mjs review <page> --focus <focus> --highlight`. It prints a prompt
   with the instructions, the style guide, the storyline, the automatic check results and the
   page with line numbers.
4. Follow that prompt: write the JSON file it names, and give the author the review in the format
   it asks for, numbered like the JSON. Read other pages in `book/` only when you need
   them to check notation, terms or links.
5. End with one line: the findings are highlighted on the page in the local preview
   (`node authoring/preview.mjs`), at `http://localhost:8000/<page path>.html`.
6. When the author asks you to apply or dismiss findings by number, change only those, update
   their `status` in the JSON as the prompt describes, and run `node authoring/assist.mjs lint <page>`.
