## Highlight the findings on the page

Besides your reply, write the review as JSON to `{{reviewFile}}`, replacing the file if it exists.
The local preview (`node authoring/preview.mjs`) reads it and highlights each finding in the article, so the author
can read the review next to the text:

```json
{
  "page": "{{page}}",
  "storyline": [
    { "beat": "Why non-linear", "status": "covered", "note": "" }
  ],
  "findings": [
    {
      "severity": "must",
      "rule": "S5 Notation",
      "title": "One short sentence that names the problem",
      "why": "Why it matters, in one sentence",
      "line": 12,
      "quote": "exact words from the page",
      "replacement": "the text that replaces the quote",
      "fix": "or, when a replacement does not fit, what to do",
      "status": "open"
    }
  ]
}
```

- Leave out `storyline` when you did not check it. Its `status` is one of: covered, partly,
  missing, out of order.
- List findings in the same order as your reply; the page numbers them 1, 2, 3 in that order.
  Use those numbers in your reply too.
- `quote` locates the finding. Copy 3 to 12 consecutive words exactly as a reader sees them on the
  rendered page, from one paragraph: no Markdown, no maths and no link syntax. It must appear only
  once on the page. If the problem is in a formula, quote the words just before the formula.
- Give `replacement` when the fix is new text for the quote, and `fix` when it is an instruction
  or an addition. Write both as plain text that a reader can follow: maths in Unicode, such as
  σ(z) = 1 / (1 + e⁻ᶻ) or (0, 1), without `$` or LaTeX.
- For something that is missing, leave out `quote` and set `"where"` to `"start"` (for example
  learning objectives), `"end"` (for example exercises) or `"image"` (a problem with the first
  image or figure). Then `fix` describes what to add.
- When the author asks you to apply findings, change the page, then set those findings to
  `"status": "applied"` in the JSON. When they dismiss one, set `"status": "dismissed"`. Keep the
  other findings as they are, so the numbers stay the same.
