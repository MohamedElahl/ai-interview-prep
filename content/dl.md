=== nn-basics ===
# What interviewers check

You should be able to explain a forward and backward pass on a whiteboard, count the parameters of a small network, compute a softmax and a cross-entropy by hand, and implement a dense layer in numpy. Follow-ups probe why networks fail to train: vanishing gradients, dead units, bad initialisation and the train/eval switch.

# Neurons, layers and activations

A **neuron** takes a weighted sum of its inputs, adds a **bias** and applies an **activation**. A **layer** does this for many neurons at once, which on a batch is one matrix product: `y = x @ W + b`, with `x` of shape (batch, inputs) and `W` of shape (inputs, outputs). A dense layer from n inputs to m outputs has n × m + m parameters.

Activations matter because two linear layers in a row are still one linear map; without a non-linearity, depth adds nothing. **ReLU**, `max(0, x)`, is the default for hidden layers: cheap, and its gradient is 1 for positive inputs, so it does not saturate. **Sigmoid** gives one probability for a yes/no output; **softmax** gives probabilities over several classes; **tanh** squashes to −1 to 1.

# Loss: softmax and cross-entropy

Softmax turns logits into probabilities: exponentiate, then divide by the sum. **Cross-entropy** is −ln of the probability given to the correct class: near 0 when confident and right, very large when confident and wrong. **MSE** is the usual loss for regression.

## Worked example: three logits

Logits [2, 1, 0] exponentiate to about 7.389, 2.718 and 1, summing to 11.107, so the probabilities are about [0.665, 0.245, 0.090]. If the true class is the first, the loss is −ln(0.665) ≈ 0.41; if it is the last, −ln(0.090) ≈ 2.41. Subtracting the maximum logit first ([0, −1, −2]) gives identical probabilities and avoids overflow in `exp`. A useful sanity check: a K-class model that guesses uniformly has loss ln(K), about 2.3 for ten classes, so that is what the first training step should show.

# Backpropagation

Training needs the gradient of the loss with respect to every weight. **Backpropagation** gets it with the chain rule: the forward pass stores activations, then the gradient flows backwards, and each layer computes the gradient for its own weights and passes one to the layer before. Each intermediate gradient is computed once and reused, so the backward pass costs about the same as one or two forward passes.

For a dense layer, given `dout = dL/dy`:

```python
dx = dout @ W.T      # passed to the previous layer
dW = x.T @ dout      # gradient for the weights
db = dout.sum(axis=0)
```

For softmax combined with cross-entropy, the gradient with respect to the logits is simply `probabilities − one_hot`. ReLU passes the gradient unchanged where its input was positive and blocks it where it was negative.

## Worked example: one step on one neuron

Take y = w·x + b with loss (y − t)², and x = 2, w = 3, b = 1, t = 5. The forward pass gives y = 7 and a loss of 4. Then dL/dy = 2(7 − 5) = 4, so dL/dw = 4 × 2 = 8 and dL/db = 4. With learning rate 0.1 the update gives w = 2.2 and b = 0.6, and the new prediction is 2.2 × 2 + 0.6 = 5.0: the loss has dropped to 0. The gradient passed back to the input would be dL/dx = 4 × 3 = 12.

# Why deep networks can fail to train

The gradient reaching an early layer is a product of many local derivatives. If they are mostly below 1 it **vanishes**: a sigmoid’s derivative is at most 0.25, and 0.25¹⁰ is about one in a million. If they are above 1 it **explodes**.

- **ReLU** keeps a derivative of 1 on active paths.
- **Residual connections** compute x + f(x), whose derivative is 1 + f′(x), so the identity path always carries gradient.
- **Initialisation** sets the starting scale: He uses a standard deviation of sqrt(2 / fan_in) for ReLU (0.2 for 50 inputs); Xavier suits tanh and sigmoid. All-zero weights make every unit in a layer identical forever.
- **Normalisation** keeps activations in a steady range. Batch norm standardises each feature across the batch, then applies learnable gamma and beta; at inference it uses running averages. Layer norm standardises each sample over its features, so it does not depend on the batch.
- **Gradient clipping** limits explosions; a lower learning rate or leaky ReLU revives **dead ReLUs**.

# Regularisation

**Dropout** zeroes a random share p of activations during training and scales the survivors by 1 / (1 − p), so nothing changes at inference, where it is off. **Weight decay** penalises large weights. A big gap between training and validation accuracy calls for regularisation or more data, not more layers.

# Common mistakes

- Forgetting `model.eval()` before validation, so dropout stays on and batch norm uses batch statistics.
- Shape broadcasting: predictions of shape (32, 1) minus targets of shape (32,) silently become a (32, 32) table. A perfect model then scores a positive loss and is pulled towards the mean.
- `[nn.Linear(64, 64)] * 3` builds one shared layer, not three.
- Feeding raw pixels from 0 to 255, so the first loss is far above ln(K).
- Applying softmax before a loss that already includes it.
- `total_loss += loss` instead of `loss.item()`, which keeps every graph in memory.

# Check yourself

- How many parameters does a dense network 784 → 256 → 128 → 10 with biases have? *200,960 + 32,896 + 1,290 = 235,146.*
- What is the gradient of softmax plus cross-entropy with respect to the logits? *The probabilities minus the one-hot label.*
- Why does a residual connection help gradients flow? *Its derivative is 1 + f′(x), so the identity term passes the gradient through even when the branch contributes little.*

=== transformers ===
# What interviewers check

Transformers are behind every modern language model and most vision and speech models, so interviews for GenAI, NLP and many ML roles expect you to explain them from the ground up: how text becomes vectors, how attention mixes information between tokens, what a block contains, how the three families differ, and what limits speed and memory when a model generates text. Strong candidates can do the arithmetic on a whiteboard: shapes, parameter counts, attention weights and KV-cache sizes.

# From tokens to vectors

Text is split into **subword tokens** (byte-pair encoding and similar methods), so a fixed vocabulary can still spell rare or new words. Each token id selects one row of an **embedding table**. With a 50,000-token vocabulary and width 768, that table alone has 50,000 × 768 = 38.4 million parameters. An embedding is fixed per token: "bank" gets the same row in "river bank" and "bank account". Attention is what adds context. Because attention by itself ignores order, **positional information** is added: sinusoidal or learned position vectors, or rotary embeddings (RoPE), which rotate queries and keys by an angle that depends on position.

# Attention

Each token is projected into a **query**, a **key** and a **value**. A query is compared with every key; the scores are scaled, turned into weights by softmax, and used to mix the values:

```python
scores = Q @ K.T / sqrt(d)        # how relevant is each key to each query
weights = softmax(scores)         # each row sums to 1
output = weights @ V              # weighted mix of the values
```

Scaling matters: with entries of variance 1, a dot product over d = 64 dimensions has a standard deviation of 8, which would push softmax into saturation; dividing by √64 brings it back to 1.

Worked example: query [1, 0] and keys [1, 0], [0, 1], [1, 1] with d = 2. The dot products are [1, 0, 1]; scaled by √2 they become [0.707, 0, 0.707]. Softmax gives weights **[0.401, 0.198, 0.401]**. With values [10, 0], [0, 10] and [5, 5], the output is about **[6.02, 3.98]**. The orthogonal key gets the least weight, but never exactly zero unless a mask forces it.

**Multi-head** attention splits the width into several heads, for example 768 / 12 = 64 dimensions each, so heads can follow different relations at the same total cost. Self-attention compares every token with every other one, so compute and memory for the scores grow with the **square** of the sequence length: one layer’s score matrices for 8,192 tokens and 32 heads in float16 would take 4 GiB, which is why tiled kernels such as FlashAttention never store them.

# The block

1. Multi-head self-attention
2. Residual connection and layer normalisation
3. A feed-forward network applied to each position (width usually 4d)
4. Residual connection and layer normalisation

The block returns the same shape it received, (batch, tokens, d), so blocks stack. **Pre-norm** (normalising before each sub-layer) trains deep stacks more stably. Layer norm, not batch norm, is used because it does not depend on batch statistics or sequence length.

Worked example of parameter counting with d = 768 and a 3,072-wide feed-forward network, ignoring biases: attention 4 × 768² = 2,359,296; feed-forward 2 × 768 × 3,072 = 4,718,592; one block 7,077,888. Twelve blocks give about 85 million, and the embedding table for 30,000 tokens adds 23 million: about **108 million**, close to the classic base-sized encoder. Two-thirds of each block is the feed-forward network.

# Three families

| Family | Example | Attention | Good for |
| --- | --- | --- | --- |
| Encoder-only | BERT | Bidirectional | Classification, embeddings, extraction |
| Decoder-only | GPT | Causal mask | Text generation, today’s LLMs |
| Encoder-decoder | T5 | Both, plus cross-attention | Translation, summarisation |

A **causal mask** lets each position attend only to itself and earlier positions: for 5 tokens, 15 of the 25 pairs are allowed. In **cross-attention**, the decoder’s queries look up the encoder’s keys and values. A **vision transformer** cuts an image into patches and treats each as a token: a 224 × 224 image in 16 × 16 patches gives 196 tokens, plus a class token.

# Generating text quickly

A decoder generates one token at a time. Without a cache, each step would recompute keys and values for the whole prefix: a 400-token prompt plus 100 new tokens costs 44,950 token computations, against 499 with a **KV cache**. The cache costs memory:

```
bytes per token = 2 × layers × kv_heads × head_dim × bytes_per_value
```

With 32 layers, 8 key/value heads, head dimension 128 and float16, that is 128 KB per token, so a 32,768-token conversation needs 4 GB. **Grouped-query attention** shares key/value heads between query heads; with 32 instead of 8 key/value heads, the cache would be 4 times larger. Decoding settings then pick the next token: greedy, temperature (dividing logits by 2 turns [2, 0] from probabilities 0.88 / 0.12 into 0.73 / 0.27), top-k or top-p.

# Common mistakes

- A missing or wrongly built causal mask: the loss looks wonderful and generation is gibberish. Test it by changing a later token and checking that earlier outputs do not move.
- Softmax over the wrong dimension: normalise over the keys, the last axis.
- Padding without a padding mask, so results depend on the batch; padding not excluded from the loss.
- A different tokeniser at serving time than in training.
- float16 overflow in scores at long context; compute softmax in float32 or use bfloat16.
- Assuming a model trained on 2,048 tokens works at 8,192 without context-extension methods and further training.

# Check yourself

- Why divide scores by √d? *Dot products grow with d and would saturate the softmax.*
- How many KV-cache bytes per token for 24 layers, 16 KV heads, head dimension 64, float16? *2 × 24 × 16 × 64 × 2 = 98,304.*
- Where do most of a block’s parameters sit? *In the feed-forward network, about two-thirds with a 4d hidden width.*

=== training ===
# What interviewers check

Senior interviewers care less about theory than about whether you can make a model train, and debugging stories carry a lot of weight. Expect to explain the training loop, choose an optimiser and learning-rate schedule, read loss curves, estimate memory, and walk through what you do when the loss will not fall.

# The training loop

Every framework repeats five steps per batch: forward pass, loss, `backward()` to compute gradients, `step()` to update the weights, and `zero_grad()` to clear the gradients, which PyTorch otherwise accumulates. One pass over the data is an **epoch**; one update is a **step**. Use `model.train()` while training and `model.eval()` plus `torch.no_grad()` while validating, so dropout and batch norm behave correctly and no graph is stored.

Schedules are defined in steps, so count them. With 50,000 samples and batch 128 there are 390 full batches plus one of 80: 391 steps per epoch, 3,910 for ten epochs.

# Optimisers and learning rates

- **SGD with momentum** keeps a velocity `v = 0.9v + g`. In a consistent direction it approaches g / (1 − 0.9), ten times the plain step; when gradients flip sign they cancel. Simple and strong for vision.
- **Adam** keeps running averages of the gradient (m) and its square (v) and steps by `lr × m̂ / (sqrt(v̂) + ε)`, so every weight gets its own step size. Bias correction (m̂ = m / (1 − 0.9ᵗ)) fixes the zero start.
- **AdamW** applies weight decay directly to the weights instead of through the adaptive gradient; it is the default for transformers.

The **learning rate** matters most: search it on a log scale (1e-5, 1e-4, 1e-3, 1e-2). **Warm-up** raises it gradually at the start, when gradients are unreliable; **cosine decay** lowers it smoothly afterwards, reaching half the peak at the midpoint.

## Worked example: Adam’s first step

Gradient 0.5, learning rate 0.001. Then m = 0.1 × 0.5 = 0.05 and v = 0.001 × 0.25 = 0.00025. Corrected, m̂ = 0.5 and v̂ = 0.25, so the step is 0.001 × 0.5 / 0.5 = 0.001. Without correction it would be 0.001 × 0.05 / 0.0158 ≈ 0.0032, more than three times too large. With a gradient of 50 the corrected first step is still 0.001: Adam responds to the gradient’s consistency, not its scale, which is why it needs less tuning than SGD.

# Reading loss curves

- Training falls, validation rises: **overfitting**. Keep the best checkpoint (early stopping with patience), add data, augmentation or regularisation.
- Both flat and high: **underfitting**, a bug, or a learning rate that is too low.
- Wild oscillation: learning rate too high. **NaN**: rate too high, `log(0)`, division by zero or exploding gradients.
- Validation slightly below training is not necessarily a bug: dropout is active in training and the training loss is averaged while the weights improve.

## Worked example: a training log

Validation losses by epoch are 1.25, 0.90, 0.78, 0.76, 0.80 and 0.88, while training loss falls from 1.20 to 0.22. The best epoch is 4. With patience 2, epochs 5 and 6 fail to improve, so training stops after epoch 6 and the epoch 4 checkpoint is restored; with patience 1 it would stop after epoch 5.

# A debugging routine

1. **Overfit one small batch.** A correct pipeline drives the loss near zero on ten examples; if not, there is a bug.
2. **Look at the data** after preprocessing: are inputs and labels aligned, scaled, shuffled?
3. **Check the loss** matches the output layer: `CrossEntropyLoss` expects raw logits, so no softmax before it. A K-class model should start near ln(K).
4. **Sweep the learning rate** and watch **gradient norms**; clip by norm if they explode. Clipping [6, 8] to a norm of 5 gives [3, 4], keeping the direction.
5. **Check modes and checkpoints:** switch back to `train()` each epoch, and restore optimiser and scheduler state when resuming.

# Memory and scale

Training in float32 with Adam stores 16 bytes per parameter: weights, gradients and two moments. A 1-billion-parameter model needs 16 GB before activations. **Mixed precision** cuts memory and time (with loss scaling so tiny float16 gradients do not underflow); **gradient checkpointing** recomputes activations to save memory; **gradient accumulation** simulates a large batch, as long as each loss is divided by the number of accumulation steps. The effective batch is per-GPU batch × GPUs × accumulation steps; when it grows, a common heuristic scales the learning rate in proportion and lengthens warm-up.

# Transfer learning

Start from a pre-trained model. With little data, freeze the backbone and train a new head (for 5 classes on 2,048 features that is just 10,245 parameters); with more, unfreeze and fine-tune with a much lower rate, to avoid destroying what was learned. **LoRA** trains two low-rank matrices beside a frozen weight: rank 8 on a 4,096 × 4,096 matrix is 65,536 parameters, about 0.4% of it.

# Common mistakes

- Never calling `zero_grad()`, so gradients pile up across steps.
- Evaluating in train mode, or never switching back to train mode.
- `shuffle=False` on data sorted by class.
- Summing accumulated losses without dividing.
- Choosing hyperparameters on the test set, or comparing single runs without checking seed-to-seed noise.
- Leaky splits: photos of the same object on both sides, or normalisation fitted on all data.

# Check yourself

- 8 GPUs, 32 samples each, 4 accumulation steps: what is the effective batch? *1,024.*
- The loss is flat from step one and the model cannot overfit ten examples. Tuning or bug? *A bug: check data, labels, loss and that the optimiser holds the model’s parameters.*
- Why does AdamW differ from Adam with an L2 penalty? *Adam rescales the penalty’s gradient per weight; AdamW applies the decay to the weights directly.*
