# Authoring

How to write a page for the handbook, and the tools that help. Authors write the text. A language
model can review it against the style guide and the storyline, propose an outline, draft
exercises and figures, and port notebooks; the author decides what goes in.

Everything in this folder stays on your computer. The published book is built from `book/`
alone, without the review panel or any of these tools.

## Getting started

Once, after cloning:

```sh
python -m venv .venv
.venv/bin/pip install -r requirements.txt     # Windows: .venv\Scripts\pip install -r requirements.txt
git config core.hooksPath .githooks           # turns on the style check before each commit
```

Then, while you write:

```sh
node authoring/preview.mjs                    # the book at http://localhost:8000, rebuilt as you save
```

The tools need Python 3.12 or newer and Node 22 or newer. Use an AI coding assistant that works in
the repository, such as Claude Code or Codex, if you have one. Without one, the same prompts can be
pasted into a chat; see [With a chat](#with-a-chat).

## Writing a page

1. **Start the page.**
   `node authoring/assist.mjs new <section>/<page> "<Title>"` creates `book/<section>/<page>.md`
   from `templates/page.md`, a draft storyline in `storylines/`, and adds the page to the book's
   menu in `book/_toc.yml`. Or ask the assistant: "Start a page on logistic regression in
   supervised learning."
2. **Storyline.** Fill in the storyline: the reader, the question the page answers, the beats and
   what is out of scope. The team approves it by setting `status: approved`.
3. **Plan** (optional). "Plan the logistic regression page" gives an outline that follows the
   storyline and the page structure in the style guide.
4. **Write** the page in MyST Markdown. Ask for drafts of what is slow to make by hand:
   - "Write exercises for the logistic regression page." Multiple-choice and number questions
     check the reader's answer in the page.
   - "Make a figure that shows the decision boundary on the logistic regression page."
   - "Port `~/notes/logreg.ipynb` into the logistic regression page." Plots become JavaScript
     figures; Python the reader should run becomes a code cell. R code is translated to Python
     or shown as a static code block, as you choose.
5. **Check.** "Review the logistic regression page." With the preview running, the findings are
   highlighted on the page with a numbered list beside it. Fix what you agree with, or ask the
   assistant: "apply 1 and 3", "dismiss 4". Other checks: "Does it still follow its storyline?",
   "Review only the figures and exercises."
6. **Commit and push** to a branch. The git hook checks the pages in the commit and stops it on
   "must" findings. Every branch on GitHub is built and published as a preview at
   `https://tud-ml-handbook.github.io/handbook/<branch>/`, so others can read the draft. Open a
   pull request; it runs the same style checks, without blocking the merge. Merging into `main`
   updates the book.

## What is here

- `STYLEGUIDE.md`: the style guide (draft). The checks read its lists, so edit them there.
- `storylines/`: one storyline per page, at the same path as the page under `book/`.
- `templates/`: the templates for a new page and its storyline.
- `prompts/`: the instructions the prompts below are built from.
- `assist.mjs`: the command below. It needs only Node.
- `preview.mjs`, `preview.client.js`: the local preview with the review panel.
- `reviews/`: the review results the preview shows. Not committed.

Figures are in `book/_static/figures/`; its `README.md` says how they work.

The assistants' instructions are in `AGENTS.md` and in the skills in `.agents/skills/` (Codex and
others) and `.claude/skills/` (Claude Code): `style-check`, `plan-page`, `add-exercises`,
`add-figure` and `port-notebook`. The two skill folders must stay the same; `lint` checks this.

## The command

| Command | What it does |
| --- | --- |
| `new <section>/<page> "<Title>"` | creates a page and its storyline, and adds it to the menu |
| `lint [page ...]` | checks without a language model; all pages if none given |
| `review <page>` | prompt for a review against the style guide and the storyline |
| `review <page> --focus style` | style guide only |
| `review <page> --focus storyline` | only whether the page follows its storyline |
| `review <page> --focus media` | only figures, visualisations, exercises and code cells |
| `plan <storyline or page>` | prompt for an outline |
| `exercises <page>` | prompt to draft exercises with answers |
| `figure <page> --for "<idea>"` | prompt to design a figure, with an example figure |
| `port <notebook> <page>` | prompt to port a `.ipynb`, `.Rmd`, `.qmd`, `.R` or `.py` file |

Run each as `node authoring/assist.mjs <command>`.

`lint` checks the chapter pages in the section folders of `book/`: the title and description,
words to leave out, UK spelling, paragraph length, learning objectives, a "Check your
understanding" section, and captions and alt text of figures and images. It also says when a page
has no approved storyline.

## With a chat

Build the prompt, copy it, and paste it into ChatGPT, Claude.ai or another chat:

```sh
node authoring/assist.mjs review book/supervised-learning/linear-regression.md | pbcopy
```

On Windows use `| clip` instead of `| pbcopy`. The chat cannot edit files or highlight the page,
so copy the fixes you want into the page yourself.

## The git hook

`git config core.hooksPath .githooks` turns it on. Skip it for one commit with
`git commit --no-verify`.
