---
name: plan-page
description: Start a new handbook page and its storyline, or propose an outline for a new or reworked page from its storyline and the style guide's page structure. Use when an author wants to start, create or add a page or chapter, asks how to structure a page, for an outline or plan, or where to start writing.
---

# Plan a page

Propose an outline, not text: the author writes the page.

1. Find the storyline in `authoring/storylines/` or the page in `book/`.
2. If the page does not exist yet, agree on its section folder, file name and title with the
   author, then run `node authoring/assist.mjs new <section>/<page> "<Title>"`. It creates the
   page from `authoring/templates/page.md`, a draft storyline, and adds the page to the book's
   menu in `book/_toc.yml`, in its section or as a new part.
3. If the storyline is still the empty template, help the author fill it in first: ask for the
   reader, the question the page answers, the beats and what is out of scope. Keep
   `status: draft`; only the team sets `status: approved`.
4. Run `node authoring/assist.mjs plan <storyline or page>`. It prints a prompt with the
   instructions, the style guide, the storyline and any existing text.
5. Follow that prompt and give the author the outline.
