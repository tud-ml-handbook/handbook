---
myst:
  html_meta:
    description: Learning a function from data, the three main kinds of learning, and why we hold out a test set.
---

# What is machine learning?

Machine learning is the study of programs that get better at a task by learning from data, instead
of following rules written by hand. Rather than describing what a cat looks like, we show the
program many labelled photos and let it find a rule that separates cats from everything else.

Most of this handbook uses one framing. We have an input $x$, such as the size of a house, and
want to predict an output $y$, such as its price. A **model** is a function $f_\theta$ with
adjustable **parameters** $\theta$. **Training** means choosing $\theta$ so that $f_\theta(x)$ is
close to $y$ on the examples we already have.

## Three kinds of learning

**Supervised learning.** Every training example comes with the correct answer, as a pair
$(x, y)$. The model learns to map inputs to outputs. Predicting a number is called
**regression**; predicting a category is called **classification**. The next chapters start here.

**Unsupervised learning.** There are no labels, only inputs. The goal is to find structure in
them, for example groups of similar customers (clustering) or a compact description of
high-dimensional data (dimensionality reduction).

**Reinforcement learning.** An agent takes actions in an environment and receives rewards. Nobody
tells it the correct action; it has to discover which actions lead to high reward over time, as in
playing a game or controlling a robot.

## Training and test data

A model that memorises its training examples can score perfectly on them and still fail on new
ones. What we care about is **generalisation**: how well the model does on data it has never seen.

To measure that, split the data before training. A common choice keeps 80% as the **training
set**, used to fit the parameters, and holds out 20% as the **test set**, used once at the end to
estimate performance on new data. If you use the test set to make choices, such as which model to
pick, it no longer gives an honest estimate. Set aside a separate **validation set** for those
choices.

## The workflow

Building a machine learning system is a loop rather than a straight line.

<figure class="fig" data-figure="workflow">
<figcaption>The machine learning workflow. Evaluation often sends you back to an earlier step, so the process is a loop.</figcaption>
</figure>

1. **Data.** Collect examples and clean them: fix errors, handle missing values, check the labels.
2. **Features.** Turn raw data into numbers a model can use, such as pixel intensities or word
   counts, and scale them to similar ranges.
3. **Train model.** Choose a type of model and fit its parameters on the training set by
   minimising a loss.
4. **Evaluate.** Measure performance on held-out data. If it is not good enough, go back: collect
   more data, design better features or try another model.
5. **Deploy.** Use the model on new data, and keep monitoring it, because the data it sees in
   practice can drift away from the data it was trained on.
