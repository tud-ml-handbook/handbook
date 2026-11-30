---
page: book/supervised-learning/linear-regression.md
status: draft  # example, taken from the current page; not approved by the team
approved-by:
approved-on:
---

# Storyline: Linear regression

**Reader:** has read "What is machine learning?", so knows inputs, outputs, parameters and
training.

**Question:** how do we fit a straight line to data, and what does "best" mean?

## Beats

1. **The model**: a line $\hat{y} = wx + b$ with a weight and a bias, and a prediction versus
   the true value.
2. **Measuring the fit**: residuals and the mean squared error; training means minimising it.
3. **Try it**: the reader moves the line, sees the MSE change, and sees an outlier pull the line.
4. **Closed form**: setting the derivatives to zero gives $w$ and $b$ directly; the code recovers
   a known line from noisy data.

## Out of scope

- How gradient descent works: next page.
- More than one input feature, and regularisation.
