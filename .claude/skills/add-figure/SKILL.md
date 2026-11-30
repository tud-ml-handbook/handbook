---
name: add-figure
description: Design an interactive figure or visualisation for a handbook page and, once the author agrees, build it as a JavaScript figure in the style of the existing ones. Use when an author asks for a figure, plot, diagram, visualisation, animation or interactive demo for a page or concept.
---

# Add a figure

Propose first; build only after the author agrees. Figures are plain JavaScript files in `book/_static/figures/`; to turn
plots from a notebook into figures, use the `port-notebook` skill.

1. Find the page in `book/`, and the idea the figure should show if the author named
   one. Ask if the page is not clear.
2. Run `node authoring/assist.mjs figure <page> [--for "<idea>"]`. It prints a prompt with the
   instructions, the style guide, the storyline, an example figure, the shared plot helpers and
   the page with line numbers.
3. Follow that prompt: give the author the proposal and wait for their answer.
4. When they agree, build the figure, add it to the page, and check it in the local preview
   (`node authoring/preview.mjs`) in light and dark mode and on a narrow screen. Run
   `node authoring/assist.mjs lint <page>`.
