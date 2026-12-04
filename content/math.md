=== linear-algebra ===
# Why it matters

Data, weights and embeddings are all arrays of numbers. A vector is a point or an arrow, a matrix is a table that also acts as a **transformation** (stretch, rotate, project). A neural-network layer is one matrix multiplication plus a bias, attention is a table of dot products, and embedding search is a ranking by cosine similarity. Interviewers rarely ask for proofs. They want you to read shapes, compute a small example by hand, and explain where each idea shows up in a model and what can go wrong.

# Core objects

| Idea | Meaning | ML use |
| --- | --- | --- |
| Dot product | Multiply matching entries and add | Similarity, neuron pre-activation, attention scores |
| Norm | Length: L2 is the root of the sum of squares, L1 the sum of absolute values | Regularisation, distances |
| Cosine | Dot product divided by both lengths: the angle | Embedding search |
| Matrix product | (n x k)(k x m) gives n x m; inner sizes must match | Layers, batches |
| Transpose | Swap rows and columns | Normal equation, covariance |

Matrix multiplication is not commutative: `AB` is usually not `BA`. Transposing a product reverses it: `(AB)^T = B^T A^T`. In numpy, `A * B` multiplies entry by entry and `A @ B` is the matrix product.

# Dot product and cosine

The dot product measures how much two arrows point the same way, but it also grows with their lengths. Cosine similarity divides the lengths out and keeps only the angle: 1 for the same direction, 0 for perpendicular, −1 for opposite. If every vector is normalised to length 1, the dot product equals the cosine, and the squared distance equals 2 − 2 cos, so all three give the same ranking.

**Worked example.** Query q = [1, 2, 2] has length 3. Document d1 = [2, 4, 4] has length 6 and dot product 18, so its cosine is 18 / 18 = 1: same direction, just longer. Document d2 = [3, 0, 4] has length 5 and dot product 11, so its cosine is 11 / 15 ≈ 0.73. Ranked by raw dot product, longer documents get an advantage they have not earned; ranked by cosine, only the direction counts.

# Rank, inverse and linear systems

- **Rank** is the number of independent columns. For a square matrix, full rank means invertible (determinant not zero).
- For a 2 x 2 matrix [[a, b], [c, d]] the determinant is ad − bc and the inverse is (1 / (ad − bc)) [[d, −b], [−c, a]].
- Solve `Ax = b` with a factorisation (`np.linalg.solve`, `lstsq`), not by computing the inverse.
- Collinear features make `X^T X` nearly singular, so weights become unstable: a tiny change in the data moves the solution a lot. Ridge regularisation fixes this.

**Worked example.** Solve 2x + y = 5 and x + 3y = 5. The determinant of [[2, 1], [1, 3]] is 6 − 1 = 5. The inverse is (1/5) [[3, −1], [−1, 2]], so x = (1/5) [15 − 5, −5 + 10] = [2, 1]. Check by substituting: 4 + 1 = 5 and 2 + 3 = 5.

# Eigenvectors and SVD

- `A v = lambda v`: a direction that is only scaled. The eigenvalues add up to the trace and multiply to the determinant, which settles most 2 x 2 questions in seconds.
- The covariance matrix has eigenvectors that are the principal components of PCA; each eigenvalue is the variance along its direction.
- **SVD** writes any matrix as `U Sigma V^T`. Keeping the top k singular values gives the best rank-k approximation, used for compression, recommenders, latent semantic analysis and low-rank fine-tuning. For centred data, the variance along each component is proportional to the squared singular value.

**Worked example: PCA.** A centred two-feature data set has covariance [[5, 2], [2, 2]]. Trace 7 and determinant 6 give eigenvalues 6 and 1. The first direction is [2, 1] / sqrt(5) and explains 6 / 7 ≈ 86% of the variance. The point [3, 1] projects to 7 / sqrt(5) ≈ 3.13 on it. If instead you are given singular values 10, 5 and 1, square them first: the first component explains 100 / 126 ≈ 79%, not 10 / 16.

# Shapes and costs

- A dense layer from n inputs to m outputs has n·m weights plus m biases: 784 to 128 is 100,480 parameters.
- (n x k) @ (k x m) costs n·k·m multiplications. Choose the cheaper order in a chain: for 1000 x 1000 matrices A and B and a vector v, A(Bv) needs about 2 million multiplications, while (AB)v needs about a billion.
- Exact search over N vectors of dimension d costs N x d multiplications per query, so large systems use approximate indexes, lower dimensions or compressed numbers.
- A rank-r update to a d x d matrix trains 2·d·r numbers instead of d²: for d = 4096 and r = 8, that is 65,536 instead of about 16.8 million.

# Common mistakes

- Using `*` instead of `@`, or letting broadcasting turn shapes (5,) and (5, 1) into a silent 5 x 5 table.
- Not writing shapes next to each line, so a transposed matrix goes unnoticed until it crashes or, worse, until a square matrix gives a wrong answer without an error.
- Ranking unnormalised embeddings by raw dot product, which favours long vectors.
- Running PCA, k-means or nearest neighbours without centring and scaling, so the feature with the largest units dominates.
- Computing `inv(A) @ b` instead of solving, which is slower and less accurate.
- Reading singular values as variances without squaring them.

# Check yourself

- Two matrices both have shape 3 x 4. Is `A @ B` defined? *No: the inner sizes are 4 and 3; `A @ B.T` gives 3 x 3 and `A.T @ B` gives 4 x 4.*
- What are the eigenvalues of [[2, 1], [1, 2]]? *3 and 1: they add to the trace 4 and multiply to the determinant 3.*
- Why do embedding systems normalise vectors before search? *Then the dot product equals the cosine, so length stops influencing the ranking and a fast dot-product index can be used.*

=== calculus ===
# The idea

A **derivative** is the slope of a function at a point. For many inputs, the **gradient** is the vector of partial derivatives: it points uphill, so training steps the opposite way. That single idea is all of training: compute how the loss changes when each weight moves a little, then move every weight a little in the direction that lowers the loss. Interviewers check that you can take simple derivatives, run one or two update steps by hand, explain backpropagation as the chain rule, and recognise the usual ways optimisation goes wrong.

# Rules you need

- Power rule: `d/dx x^n = n x^(n-1)`. Constants vanish. `d/dx e^x = e^x` and `d/dx ln x = 1/x`.
- Product rule: `(f g)' = f' g + f g'`.
- **Chain rule:** `d/dx f(g(x)) = f'(g(x)) * g'(x)`. Backpropagation is the chain rule applied through a computation graph, storing forward values and multiplying local derivatives backwards.
- Sigmoid: `s' = s (1 - s)`, at most 0.25. tanh: `1 - tanh^2`, at most 1. ReLU: 1 for positive inputs, 0 for negative ones.
- Squared error `(p - y)^2` has gradient `2 (p - y)` with respect to `p`; averaged over n examples, each term is divided by n.
- Sigmoid or softmax with cross-entropy: the gradient with respect to the logits is `p - y`.
- An L2 penalty `λ‖w‖²` adds `2λw` to the gradient.

At a smooth minimum the slope is zero, and a positive second derivative confirms that the curve bends upwards. A zero gradient alone could also mean a maximum or a saddle point.

# Worked example: backprop by hand

Take `h = w1 * x`, `p = w2 * h` and `L = (p - y)^2` with x = 2, w1 = 1.5, w2 = 2 and y = 4. The forward pass gives h = 3, p = 6 and L = 4. Going backwards, dL/dp = 2(6 − 4) = 4. The gradient for w2 is 4 times the stored h, which is 12. The gradient flowing into h is 4 times w2, which is 8, and the gradient for w1 is 8 times x, which is 16. A numerical check agrees: moving w1 to 1.501 raises the loss to about 4.016, a slope of 16. One step with learning rate 0.01 moves w1 to 1.34 and w2 to 1.88, and the loss falls from 4 to about 1.08.

# Gradient descent

`w = w - lr * gradient`

| Variant | Idea |
| --- | --- |
| Batch | Whole dataset per step: exact, slow |
| SGD / mini-batch | A few examples per step: noisy, fast, GPU-friendly |
| Momentum | Running average of gradients: damps zigzags |
| Adam | Momentum plus a per-parameter step scaled by recent squared gradients, with bias correction for the first steps |

With n examples and batch size b, one epoch has n / b steps: 50,000 examples with batches of 250 give 200 steps per epoch.

**Learning rate:** too high and the loss oscillates or diverges (on `f(w) = w^2`, rate 1.0 flips `w` between 1 and -1 forever); too low and training crawls. Search on a log scale and use warm-up and decay.

# Worked example: how curvature limits the step

On `f(w) = w^2` one step multiplies w by 1 − 2·lr. With lr = 0.25 the factor is 0.5 and w halves each step; with lr = 1.0 the factor is −1 and w flips sign for ever; with lr = 1.5 the factor is −2 and w doubles in size each step. In general the step must stay below 2 divided by the largest curvature. For `f(x, y) = x^2 + xy + 2y^2` the Hessian is [[2, 1], [1, 4]], its eigenvalues are about 1.59 and 4.41, and the largest stable learning rate is about 2 / 4.41 ≈ 0.45. The steep direction sets the limit, while progress along the flat direction is slow. That mismatch is why feature scaling, momentum and Adam help.

# Landscape

- **Convex** losses (linear and logistic regression) have no bad local minima.
- Deep nets are non-convex. In high dimensions **saddle points** and flat plateaus matter more than bad local minima.
- The **Jacobian** holds all first derivatives of a vector function. The **Hessian** holds second derivatives (curvature) and is too large to use for big networks: 1,000 parameters already give a million entries.
- **Gradient check:** compare with `(f(x + h) - f(x - h)) / 2h`, using float64 and a moderate h such as 1e-5 on a tiny model.
- Vanishing or exploding gradients come from multiplying many factors: 0.5 over 10 layers leaves about 0.001, and 1.5 over 20 layers gives about 3,300. Use ReLU, good initialisation, normalisation, residual connections and gradient clipping.

# Common mistakes

- **Wrong sign:** `w = w + lr * grad` climbs the loss.
- **Summing instead of averaging** the batch loss, which multiplies the gradient by the batch size and silently changes the effective learning rate.
- **Forgetting to reset gradients** between steps in frameworks that accumulate them.
- **Computing log of a probability that can be 0**, or softmax of large logits without subtracting the maximum; use the stable functions that work from logits.
- **Judging a loss without a baseline.** With 2% positives, predicting 0.02 for everyone already gives a log loss of about 0.098.
- **Reading a zero gradient as a minimum** without checking curvature.

# Check yourself

- f(w) = w², start at w = 4 with lr = 0.1. What is w after two steps? *3.2 and then 2.56, because each step multiplies w by 1 − 0.2 = 0.8.*
- A sigmoid output is p = 0.9 and the label is 0. What is the gradient with respect to the logit? *0.9: p − y, a strong push downwards because the model is confidently wrong.*
- Why is the central difference preferred for gradient checks? *Its error shrinks with h² instead of h, so it is far more accurate for the same step size.*

=== probability ===
# Why it matters

Machine learning is probability in disguise. A classifier outputs a probability, its loss is a negative log-likelihood, language models sample the next token from a distribution, and every alert threshold trades false alarms against misses under a base rate. Interviewers ask you to compute a quick Bayes or expectation answer, name the right distribution, and explain why cross-entropy is the natural training loss. Counting with natural frequencies (imagine 10,000 people) keeps the arithmetic honest.

# Random variables

A random variable maps outcomes to numbers. **Expectation** `E[X]` is the probability-weighted average; **variance** `Var(X) = E[(X - E[X])^2]`, which is also `E[X^2] - E[X]^2`. Expectation is linear, even for dependent variables: `E[X + Y] = E[X] + E[Y]`. `Var(aX + b) = a^2 Var(X)`, and variances add for independent variables, including for a difference.

**Worked example.** A ticket costs 2 points and wins 10 with probability 0.1 or 50 with probability 0.01. Expected winnings are 10 × 0.1 + 50 × 0.01 = 1.5, so the expected net result is −0.5 per ticket. E[X²] = 100 × 0.1 + 2,500 × 0.01 = 35, so the variance is 35 − 1.5² = 32.75 and the standard deviation is about 5.7: a small average loss with large swings.

# Common distributions

| Distribution | Models | Mean / variance |
| --- | --- | --- |
| Bernoulli(p) | One yes or no | p / p(1 - p) |
| Binomial(n, p) | Successes in n trials | np / np(1 - p) |
| Poisson(lambda) | Events per fixed window | lambda / lambda |
| Uniform(a, b) | Equally likely in a range | (a + b) / 2 |
| Normal(mu, sigma) | Sums of many small effects | mu / sigma^2 |
| Exponential(lambda) | Waiting time, memoryless | 1 / lambda |
| Geometric(p) | Trials until the first success | 1 / p |

For a normal, 68% of values lie within 1 sigma and 95% within 2. For "at least one" questions use 1 − P(none): an ad shown 10 times with a 5% click chance per showing gets at least one click with probability 1 − 0.95¹⁰ ≈ 0.40, not 0.5.

# Joint, conditional, Bayes

- `P(A | B) = P(A and B) / P(B)`. Marginals come from adding the joint over the other variable.
- Independent: `P(A and B) = P(A) P(B)`. Mutually exclusive is a different idea: the events cannot happen together, so `P(A or B) = P(A) + P(B)`. In general `P(A or B) = P(A) + P(B) - P(A and B)`.
- **Bayes:** `P(A | B) = P(B | A) P(A) / P(B)`. With a rare event the prior dominates: a 90% sensitive test with a 9% false positive rate on a 1% condition gives only about 9% after a positive result.

**Worked example: an alert threshold.** Each day brings 100 fraudulent and 100,000 genuine payments. A threshold that catches 80% of fraud and flags 0.15% of genuine payments raises 80 + 150 = 230 alerts: recall 80%, precision 80 / 230 ≈ 35%. Relaxing it to catch 85% while flagging 0.25% raises 85 + 250 = 335 alerts. The tiny false-alarm rate on the huge genuine group decides the workload, which is why accuracy, above 99% in both cases, is useless here.

# Likelihood and information

- **Maximum likelihood:** choose parameters that make the data most probable; minimise the negative log-likelihood. Bernoulli or categorical labels give cross-entropy, Gaussian noise gives mean squared error. The MLE of a probability is the observed fraction; of a Poisson rate or normal mean, the sample mean; its variance divides by `n`.
- Small counts make the MLE extreme (2 heads in 2 flips gives p = 1). **Laplace smoothing** adds one to each count, so nothing gets probability 0.
- **Entropy** `H(p)`: average surprise (a fair coin has 1 bit, a certain outcome 0).
- **Cross-entropy** `H(p, q)`: average bits when coding p with a model q.
- **KL divergence** `KL(p || q) = H(p, q) - H(p)`: never negative, zero only when p = q, not symmetric, and infinite when q gives zero probability to something p allows.
- A true class given probability 0.25 costs `-ln 0.25 = 1.39`.

**Worked example: a batch loss.** True-class probabilities of 0.9, 0.5 and 0.1 cost 0.105, 0.693 and 2.303 nats. The mean is about 1.03 nats and the perplexity e^1.03 ≈ 2.8. The one confidently wrong example supplies about three quarters of the loss; raising it to 0.5 halves the mean to about 0.50.

# Sampling

Draw a uniform number and apply the inverse CDF, or use rejection or importance sampling. Language models sample tokens from a softmax over logits; **temperature** divides the logits (low is sharp, high is flat), and top-k or top-p cut the unlikely tail. Logits [2, 0] give probabilities of about 0.88 and 0.12 at temperature 1, and about 0.73 and 0.27 at temperature 2.

# Common mistakes

- **Swapping the condition:** P(positive | ill) is not P(ill | positive).
- **Ignoring the base rate**, so most "positives" for a rare event turn out to be false alarms.
- **Adding probabilities that overlap**, as in 10 × 0.05 = 0.5 for "at least one click".
- **Assuming independence** between features or events that are clearly related.
- **The gambler’s fallacy:** after five heads, a fair coin is still 50:50.
- **Multiplying many small probabilities** until they underflow to 0; add log-probabilities instead.
- **Zero counts** that veto all other evidence in a naive Bayes model; smooth them.

# Check yourself

- A test catches 90% of cases of a 1% condition and flags 9% of healthy people. What is P(ill | positive)? *About 9%: out of 10,000 people, 90 true positives against 891 false ones.*
- Calls arrive as a Poisson process at 2 per hour. What is the chance of no call in an hour? *e^−2 ≈ 0.135, which is also the chance of waiting more than an hour for the next call.*
- Why is KL divergence not a distance? *It is not symmetric: KL(p || q) and KL(q || p) usually differ, and one can be infinite while the other is finite.*
