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
    description: Classify a point by a majority vote among the closest training examples.
---

# k-nearest neighbours

k-nearest neighbours (kNN) is a classifier with almost no training step. To predict the class of a
new point, it finds the $k$ training points closest to it and takes a majority vote of their
labels.

## The rule

Closeness is usually measured with the Euclidean distance. For two points $\mathbf{x}$ and
$\mathbf{x}'$ with $d$ features,

$$
\lVert \mathbf{x} - \mathbf{x}' \rVert = \sqrt{\sum_{j=1}^{d} \left(x_j - x'_j\right)^2}
$$

Training just stores the data, so all the work happens at prediction time. Because the rule
depends on distances, features should be on similar scales; otherwise the feature with the
largest range dominates the vote.

## Try it

The background shows the class kNN predicts at each location, so the edge between the two colours
is the **decision boundary**. Choose a class and click or tap to add points.

<figure class="fig" data-figure="knn">
<figcaption>The background shows the class predicted at every location. Click or tap to add a point of the selected class. With a mouse, hover over the plot to see the <i>k</i> neighbours that vote.</figcaption>
</figure>

With $k = 1$ the boundary bends around every single point, including the two that sit inside the
other class: the model follows noise in the training data. Larger values of $k$ give a smoother
boundary that ignores isolated points, and once $k$ approaches the number of points, every
location gets the majority class. A good $k$ lies in between and is chosen on validation data.
The slider only allows odd values, so a vote between two classes cannot tie.

## In code

The cell implements kNN with NumPy, tests it on two overlapping clusters, and prints the test
accuracy for a few values of $k$.

```{code-cell} ipython3
import numpy as np

def knn_predict(X_train, y_train, X_query, k=3):
    # Distance from every query point to every training point
    d = np.linalg.norm(X_query[:, None, :] - X_train[None, :, :], axis=2)
    nearest = np.argsort(d, axis=1)[:, :k]   # indices of the k closest
    votes = y_train[nearest]                 # their labels, one row per query
    return np.array([np.bincount(v).argmax() for v in votes])

rng = np.random.default_rng(2)
X = np.vstack([
    rng.normal([0.0, 0.0], 1.0, size=(60, 2)),   # class 0
    rng.normal([2.0, 2.0], 1.0, size=(60, 2)),   # class 1
])
y = np.array([0] * 60 + [1] * 60)

# Shuffle, then hold out 40 points as a test set
idx = rng.permutation(len(X))
train, test = idx[:80], idx[80:]

for k in [1, 3, 7, 15]:
    pred = knn_predict(X[train], y[train], X[test], k)
    accuracy = np.mean(pred == y[test])
    print(f"k = {k:2d}   test accuracy = {accuracy:.2f}")
```
