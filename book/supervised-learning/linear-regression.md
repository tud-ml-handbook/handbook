---
jupytext:
  text_representation:
    extension: .md
    format_name: myst
kernelspec:
  display_name: Python 3
  language: python
  name: python3
myst:
  html_meta:
    description: Fit a straight line to data by minimising the mean squared error.
---

# Linear regression

Linear regression predicts a number from an input by fitting a straight line. It is the simplest
supervised model, and most ideas behind larger models already appear in it.

## The model

With one input feature $x$, the model is

$$
\hat{y} = wx + b
$$

where $w$ is the **weight** (the slope of the line) and $b$ is the **bias** (where it crosses the
$y$-axis). The hat on $\hat{y}$ marks a prediction, as opposed to the true value $y$.

## Measuring the fit

For $n$ training examples $(x_i, y_i)$, the **residual** $\hat{y}_i - y_i$ is how far the line
misses example $i$. The **mean squared error** averages the squared residuals:

$$
\operatorname{MSE}(w, b) = \frac{1}{n} \sum_{i=1}^{n} \left( w x_i + b - y_i \right)^2
$$

Squaring makes every error count as positive and punishes large misses more than small ones.
Training the model means finding the $w$ and $b$ with the lowest MSE.

## Try it

Move the sliders to change the line and watch the residuals and the MSE respond. **Fit** runs
gradient descent, the subject of the [next chapter](gradient-descent.md), from
your current line to the best one. Add a point far from the others to see how much a single
outlier can pull the line.

<figure class="fig" data-figure="linear-regression">
<figcaption>The cyan line is the model and the dashed orange segments are the residuals. Click or tap inside the plot to add a point.</figcaption>
</figure>

## In code

For this model the best line can also be computed directly. Setting both partial derivatives of
the MSE to zero gives

$$
\begin{aligned}
w &= \frac{\sum_{i} (x_i - \bar{x})(y_i - \bar{y})}{\sum_{i} (x_i - \bar{x})^2} \\[0.5em]
b &= \bar{y} - w\bar{x}
\end{aligned}
$$

where $\bar{x}$ and $\bar{y}$ are the means. The cell below generates noisy data from a known line
and recovers it. Start **Live Code** from the rocket icon at the top of the page, then edit the
code and press **run**: try more noise, or fewer points, and see how far
$w$ and $b$ drift from the true values.

```{code-cell} ipython3
import numpy as np

rng = np.random.default_rng(0)
n = 50
x = rng.uniform(0, 10, size=n)
y = 0.8 * x + 1.5 + rng.normal(0, 1.0, size=n)   # true w = 0.8, b = 1.5

w = np.sum((x - x.mean()) * (y - y.mean())) / np.sum((x - x.mean()) ** 2)
b = y.mean() - w * x.mean()
mse = np.mean((w * x + b - y) ** 2)

print(f"w   = {w:.3f}")
print(f"b   = {b:.3f}")
print(f"MSE = {mse:.3f}")

# NumPy's least-squares polynomial fit gives the same line
print("polyfit:", np.round(np.polyfit(x, y, deg=1), 3))
```
