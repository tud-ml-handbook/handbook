# Style guide

Draft for the authors to agree on. It starts from the rules in the authoring-assistant demo.

Each rule has an ID, used in review comments, and a weight:

- **must**: fix before the page is merged.
- **should**: fix unless you have a reason not to.
- **consider**: a suggestion.

`authoring/assist.mjs lint` checks the rules it can check without a language model. It reads the
lists in backticks below (words to leave out, UK spellings, paragraph length), so edit them here.

## Page structure

A page follows this order. Leave out parts that do not apply.

1. The problem: what the reader wants to do and why the obvious approach falls short.
2. Learning objectives.
3. The idea, in words or a picture.
4. The formula or algorithm.
5. **Try it**: an interactive figure, with what to try.
6. **In code**: a Python cell.
7. **Check your understanding**: exercises.

### S1. Open with the problem (should)

The first paragraph says what problem the page solves and why it matters, before any definition.

### S2. Learning objectives (should)

After the first paragraph, add a box titled "After this page you can" with two to four
objectives. Each starts with a verb the reader can show, such as explain, compute or compare.

````md
```{admonition} After this page you can
:class: tip
- explain why ...;
- compute ...
```
````

### S3. Idea before formula (should)

Give the idea in words or a picture before the formula. After the formula, say what each new
symbol means.

### S4. Define terms where they first appear (should)

Put a term in bold where it is defined. If it is defined on another page, link to that page.

### S5. Notation (must)

Scalars italic ($x$), vectors bold lower-case ($\mathbf{x}$), matrices bold upper-case
($\mathbf{W}$), predictions with a hat ($\hat{y}$), parameters $\theta$, learning rate $\eta$.
Use the same symbol for the same thing on every page.

### S6. Tone (should)

Write to the reader as "you", and use "we" for steps you take together. Words to leave out:
`obviously`, `simply`, `clearly`, `trivially`, `of course`, `just`. A reader who does not find it
obvious feels they missed something.

### S7. Paragraphs (consider)

One idea per paragraph. Keep paragraphs under 100 words.

### S8. Headings (should)

Short headings in sentence case, without numbers.

### S9. UK spelling (should)

UK spelling: `optimiz` → `optimis`, `minimiz` → `minimis`, `maximiz` → `maximis`,
`normaliz` → `normalis`, `regulariz` → `regularis`, `generaliz` → `generalis`,
`initializ` → `initialis`, `visualiz` → `visualis`, `analyz` → `analys`, `behavior` → `behaviour`,
`color` → `colour`, `neighbor` → `neighbour`, `centering` → `centring`, `centered` → `centred`,
`center` → `centre`, `modeling` → `modelling`, `modeled` → `modelled`, `labeling` → `labelling`,
`labeled` → `labelled`.

The checker matches the start of a word, so `optimiz` also catches "optimization".

### S10. Figures (must)

Every figure has a caption and alt text. The caption says what to look at; the alt text describes
what the figure shows for readers who cannot see it. The text refers to the figure. For an
interactive figure, tell the reader what to try and what they should notice.

An image goes in a `figure` block with an `:alt:` option and the caption under it. An interactive
figure is a `<figure data-figure="...">` block with a `<figcaption>`; its alt text is the
`aria-label` in its script (see `book/_static/figures/README.md`).

### S11. Exercises (should)

End the page with a `## Check your understanding` section of one to three questions that test
the learning objectives. Use a `question` block (TeachBooks Questions) for multiple-choice and
short-answer questions, which give feedback right away. For an open question, use an `exercise`
block with its answer in a `solution` block with `:class: dropdown`.

### S12. Code cells (should)

Keep cells short, make them run as they are, and print something. Use `code-cell` blocks; they
run when the book is built, and readers can edit and rerun them with the Live code button. Only
packages that run in the browser (NumPy, SciPy, scikit-learn, Matplotlib) work there. Tell the reader what to change
and what to watch for. Comment only lines whose purpose is not clear from the code.

### S13. Frontmatter (must)

Every page starts with one `# Title` heading and has a one-sentence description in its
frontmatter, under `myst:` and `html_meta:`, as in `authoring/templates/page.md`.
