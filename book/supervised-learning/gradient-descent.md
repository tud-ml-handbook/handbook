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
    description: Minimise a loss by repeatedly stepping downhill, and see what the learning rate does.
---

# Gradient descent

Most models have no formula for their best parameters, so we minimise the loss numerically.
Gradient descent is the basic method: start somewhere, then repeatedly take a small step in the
direction in which the loss decreases fastest.

## The update rule

For parameters $\theta$ and a loss $L(\theta)$, each step is

$$
\theta_{t+1} = \theta_t - \eta \, \nabla L(\theta_t)
$$

The gradient $\nabla L$ points uphill, so we step against it. The **learning rate** $\eta > 0$
sets the size of the step. With a single parameter the gradient is just the derivative
$L'(\theta)$, the slope of the loss curve.

## Try it

The figure uses the loss $L(\theta) = (\theta - 1)^2$, with its minimum at $\theta = 1$. Its
derivative is $2(\theta - 1)$, so one step gives

$$
\theta_{t+1} - 1 = (1 - 2\eta)(\theta_t - 1)
$$

Every step multiplies the distance to the minimum by $1 - 2\eta$. That predicts what you will see:

- $\eta < 0.5$: the iterates walk down one side of the curve.
- $\eta = 0.5$: the first step lands exactly on the minimum.
- $0.5 < \eta < 1$: the iterates jump back and forth across the minimum, but the jumps shrink.
- $\eta = 1$: they bounce between the same two points forever.
- $\eta > 1$: every jump is larger than the last, and the iterates diverge.

<figure class="fig" data-figure="gradient-descent">
<figcaption>Each dot is one iterate. The dashed orange line is the tangent at the current iterate; its slope is the gradient. Click or tap the plot to start from a different <i>θ</i>.</figcaption>
</figure>

Real losses are not perfect bowls, but the lesson carries over. A learning rate that is too small
wastes steps; one that is too large overshoots and can blow up. In practice you try a few values,
often a factor of ten apart, and keep the largest one for which the training loss still goes down
steadily.

## In code

Here is the same loop for linear regression, with two parameters. The partial derivatives of the
MSE are

$$
\begin{aligned}
\frac{\partial \operatorname{MSE}}{\partial w} &= \frac{2}{n} \sum_{i=1}^{n} (w x_i + b - y_i)\, x_i \\
\frac{\partial \operatorname{MSE}}{\partial b} &= \frac{2}{n} \sum_{i=1}^{n} (w x_i + b - y_i)
\end{aligned}
$$

Run the cell, then set `lr = 1.0` and run it again to watch the loss explode.

```{code-cell} ipython3
import numpy as np

rng = np.random.default_rng(1)
x = rng.uniform(0, 1, size=100)
y = 3.0 * x + 2.0 + rng.normal(0, 0.1, size=100)   # true w = 3, b = 2

w, b = 0.0, 0.0
lr = 0.5

for step in range(201):
    error = w * x + b - y
    loss = np.mean(error ** 2)
    if step % 20 == 0:
        print(f"step {step:3d}   loss {loss:9.4f}   w {w:6.3f}   b {b:6.3f}")
    w -= lr * 2 * np.mean(error * x)
    b -= lr * 2 * np.mean(error)
```
