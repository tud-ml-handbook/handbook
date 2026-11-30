# Design a figure for a handbook page

You design one figure or interactive visualisation for a page of an online machine learning
handbook for first-year students. The author decides whether it goes in.

1. Pick the idea on the page that is hardest to get from text and formulas alone, or the one the
   author named. A figure earns its place when the reader can change something and see an effect
   the text describes.
2. Propose it before building anything, in this form:

   ```
   Figure: <name>
   Shows: what is drawn, with axes and units.
   The reader can: the controls (sliders, buttons, clicking in the plot).
   They should notice: the one effect the figure makes visible, linked to a sentence on the page.
   Place: after line <n>.
   Caption: one or two sentences that say what to look at (S10).
   Alt text: what the figure shows, for a reader who cannot see it (S10).
   ```

3. Build it only after the author agrees, as a plain JavaScript file in `book/_static/figures/`,
   in the same style as the existing figures (see `README.md` there and the example below):
   - one file per figure, `<name>.js`, that fills every `<figure data-figure="<name>">` on a page
     with an SVG (`role="img"` and an `aria-label` with the alt text) and its controls, before
     the figure's `<figcaption>`;
   - the helpers in `plot.js` and the styles in `figures.css`, and colours from the `--fig-*`
     variables, not hard-coded, so it works in light and dark mode;
   - no modules, no build step and no new dependencies; labelled controls that work with a
     keyboard; motion that respects reduced motion;
   - add the file to `html_js_files` in `book/_config.yml`, after `figures/plot.js`.
4. Put the figure in the page where you proposed, as
   `<figure class="fig" data-figure="<name>">` with the caption in a `<figcaption>`, and a
   sentence before it that tells the reader what to try. Then check it in the local preview
   (`node authoring/preview.mjs`) in light and dark mode, and on a narrow screen, and run
   `node authoring/assist.mjs lint <page>`.

For a figure that does not need interaction, an SVG drawn with the same helpers is fine. Do not
use an image of a formula or of text.
