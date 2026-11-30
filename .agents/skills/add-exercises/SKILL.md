---
name: add-exercises
description: Draft "Check your understanding" exercises with answers for a handbook page, tied to its learning objectives and storyline. Use when an author asks for exercises, questions, a quiz or a check-your-understanding section for a page or chapter.
---

# Add exercises

Draft exercises; the author decides which ones go in.

1. Find the page in `book/`. Ask if it is not clear which page.
2. Run `node authoring/assist.mjs exercises <page>`. It prints a prompt with the instructions, the
   style guide, the storyline and the page with line numbers.
3. Follow that prompt and give the author the draft. Check every calculation, if needed with a
   short Python run.
4. Add the exercises to the page only when the author asks, then run
   `node authoring/assist.mjs lint <page>`.
