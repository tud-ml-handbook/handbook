---
myst:
  html_meta:
    description: A short, hands-on introduction to the basics of machine learning, with interactive figures and runnable Python.
---

# Machine Learning Handbook

A short, hands-on introduction to the basics of machine learning. Each chapter has figures you can play with and Python code you can edit and run in your browser.

<svg class="hero-art" viewBox="0 30 200 135" role="img" aria-label="Data points with a fitted line and the residual of each point">
  <g style="stroke: var(--pst-color-border); stroke-width: 1">
    <line x1="0" x2="200" y1="50" y2="50"/><line x1="0" x2="200" y1="100" y2="100"/><line x1="0" x2="200" y1="150" y2="150"/>
  </g>
  <g style="stroke: var(--fig-b); stroke-width: 2">
    <line x1="20" x2="20" y1="132" y2="144.6"/><line x1="38" x2="38" y1="146" y2="134.8"/><line x1="55" x2="55" y1="112" y2="125.5"/>
    <line x1="70" x2="70" y1="128" y2="117.4"/><line x1="88" x2="88" y1="96" y2="107.6"/><line x1="104" x2="104" y1="110" y2="98.9"/>
    <line x1="120" x2="120" y1="78" y2="90.2"/><line x1="137" x2="137" y1="92" y2="80.9"/><line x1="152" x2="152" y1="60" y2="72.8"/>
    <line x1="170" x2="170" y1="74" y2="63"/><line x1="186" x2="186" y1="44" y2="54.3"/>
  </g>
  <line x1="10" y1="150" x2="190" y2="52" style="stroke: var(--fig-a); stroke-width: 3; stroke-linecap: round"/>
  <g style="fill: var(--pst-color-text-base); stroke: var(--pst-color-background); stroke-width: 1.5">
    <circle cx="20" cy="132" r="4.5"/><circle cx="38" cy="146" r="4.5"/><circle cx="55" cy="112" r="4.5"/>
    <circle cx="70" cy="128" r="4.5"/><circle cx="88" cy="96" r="4.5"/><circle cx="104" cy="110" r="4.5"/>
    <circle cx="120" cy="78" r="4.5"/><circle cx="137" cy="92" r="4.5"/><circle cx="152" cy="60" r="4.5"/>
    <circle cx="170" cy="74" r="4.5"/><circle cx="186" cy="44" r="4.5"/>
  </g>
</svg>

```{admonition} Showcase draft
:class: note

This site is a draft that shows what the handbook could look like. It covers only the first few
topics, and the text has not been reviewed yet.
```

## Chapters

- [What is machine learning?](introduction/what-is-machine-learning.md): Learning from data, the three kinds of learning, train and test sets.
- [Linear regression](supervised-learning/linear-regression.md): Fit a line by minimising the mean squared error.
- [Gradient descent](supervised-learning/gradient-descent.md): Walk downhill on the loss, and see what the learning rate does.
- [k-nearest neighbours](supervised-learning/k-nearest-neighbours.md): Classify a point by a vote among its closest neighbours.
