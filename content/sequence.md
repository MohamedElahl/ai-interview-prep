=== timeseries ===
# What makes time series different

A time series is a list of measurements in time order: daily sales, hourly electricity demand, a vibration sensor sampled a thousand times a second. Two properties set it apart from ordinary tabular data. **Order matters**, so shuffling destroys information. **Neighbours are related**, so today looks like yesterday and a reading looks like the one a millisecond earlier. That gives one golden rule: to predict a moment you may only use information available before it. Almost every serious mistake in forecasting breaks this rule, and almost every such mistake makes the backtest look better than reality.

# Components

- **Trend:** the long-term direction.
- **Seasonality:** a pattern with a fixed period (daily, weekly, yearly).
- **Noise:** what is left.
- **Stationary** series have a constant mean, variance and autocorrelation. Differencing removes a trend, and a log transform tames variance that grows with the level.

Worked example: weekday visitors are 100 and weekend visitors 150 in week 1, and every value is 10 higher in week 2. The weekly season is +50 at weekends and the trend is +10 per week, so the forecast for Saturday of week 3 is 160 + 10 = **170**.

**Autocorrelation** is the correlation of a series with itself k steps back. Peaks in the ACF at lags 24, 48 and 72 in hourly data reveal a daily pattern.

# Baselines you must beat

| Baseline | Forecast |
| --- | --- |
| Naive | The last observed value |
| Seasonal naive | The value one season ago |
| Moving average | Mean of the last k values |
| Exponential smoothing | `s[t] = alpha * x[t] + (1 - alpha) * s[t-1]` |

Smoothing 10, 14, 12 with alpha = 0.5 gives 10, 12, 12; with alpha = 0.2 it gives 10, 10.8, 11.04. A higher alpha reacts faster but is noisier. A model that cannot beat seasonal naive is not ready.

# Turning a series into a supervised problem

Slide a window: the last `lookback` values are the features and the value `horizon` steps ahead is the target. Add lags (1, 7 and 365 for daily data), rolling means and standard deviations **shifted** so they exclude the target, calendar features, holidays and known future inputs such as planned prices. A series of 100 points with lookback 10 and horizon 1 gives 90 training rows.

# Validation and leakage

Split **by time**, never at random. **Walk-forward** (rolling-origin) validation trains up to a cut-off, forecasts the horizon, moves the cut-off forward and repeats. Fit scalers and encoders on training data only, and fill gaps forwards, never backwards.

Worked example of a flattering backtest: a model scores MASE 0.45 in the backtest and 1.05 live. The scaler was fitted on the whole series, a seven-day rolling mean included the target day, and gaps were back-filled. After fixing all three, the backtest gives 0.98, close to the live figure. That is the honest result.

# Splitting by sensor or device

Sensor data usually come from many devices: pumps, motors, vehicles. Windows from one device share its signature (mounting, wear, noise), and overlapping windows are near-copies of each other: with a lookback of 100 and a stride of 10, neighbours share 90% of their readings. A random split therefore lets the model recognise devices instead of learning the pattern.

Worked example: a pump-fault classifier scores 96% with a random split of windows but 81% when two of ten pumps are held out entirely. Only the second number describes a new pump. So:

- Build windows **inside** each device’s series; a window must never run from one device into the next.
- Split **by device**, and add a **time** split if the model will also face future data.
- Fit normalisation on training devices only.
- With few devices, use leave-one-device-out cross-validation and report the spread.
- If the model will go to new sites, hold out whole sites.

# Temporal convolutional networks

A **TCN** stacks causal 1D convolutions: the output at time t sees only inputs up to t, which you get with left padding of (k − 1) × d steps. **Dilations** d space the filter taps apart and usually double at each level, so the **receptive field** grows exponentially:

```
receptive field = 1 + c × (k − 1) × sum(dilations)
```

Here k is the kernel size and c the number of convolutions per dilation (often 2 in residual blocks). With k = 3 and dilations 1, 2, 4 and 8, a plain stack sees 31 steps and a residual stack with two convolutions per block sees 61. To cover a week of hourly data (168 steps) with k = 2, the receptive field is 2ⁿ, so 8 levels (256) are needed. Nothing outside the receptive field can influence the output. Compared with RNNs, TCNs train in parallel across time and have stable gradients, which makes them a common choice for high-frequency sensor data.

# Metrics and uncertainty

- **MAE** and **RMSE** are in the data’s units; RMSE punishes large misses.
- **MAPE** breaks near zero. **WAPE** and **sMAPE** are alternatives.
- **MASE** is the MAE divided by the naive forecast’s MAE on the training data. It is scale-free, and below 1 means you beat naive.

Across series, raw MAE is dominated by the large ones. A model with MASE 0.5 on a big product and 1.5 on a small one has a mean MASE of 1.0, while the mean raw MAE hides the small series entirely. For decisions with asymmetric costs, forecast a quantile with **pinball loss**. If a shortage costs 3 and a surplus 1, order the 3 / (3 + 1) = 0.75 quantile. Check interval **coverage** in backtests.

# Model families

- **Classical:** ETS, ARIMA, SARIMA. Strong with few series and little data.
- **Gradient-boosted trees** on lag and calendar features: often the best choice for many series with extra inputs.
- **Deep learning:** LSTM, TCN, N-BEATS, transformers. These pay off with large data, many related series or high-frequency signals.

Monitor live error against the backtest and alert on sustained rises, because the world drifts.

# Common mistakes

- Random splits, or windows that cross devices.
- Rolling features that include the target; scalers fitted on all data; backward filling.
- The same device in training and test when the model will meet new devices.
- A TCN receptive field shorter than the pattern it must learn.
- Averaging raw errors across series of different scales.
- Comparing models on different test windows, or scoring in log space.

# Check yourself

- Why split sensor data by device? *Windows from one device are correlated, so a random split rewards recognising the device and overstates accuracy on new devices.*
- k = 3, one convolution per level, dilations 1, 2 and 4: what is the receptive field? *1 + 2 × 7 = 15 steps.*
- MASE is 1.2. What does that mean? *The model’s error is 20% larger than the naive forecast’s, so it loses to naive.*

=== rnn ===
# What interviewers check

Recurrent-network questions climb a ladder: explain the hidden state, explain why plain RNNs struggle with long sequences, explain how an LSTM fixes it, count parameters, and finally say whether you would still use one today and against which alternatives. Have the formulas and a few numbers ready.

# The idea

A recurrent network reads a sequence one step at a time and keeps a **hidden state**: a vector that summarises everything seen so far. At every step it combines the new input with the old state:

```
h_t = tanh(x_t @ Wx + h_{t-1} @ Wh + b)
```

The same weights are used at every step, which is why one network handles sequences of any length. The output can be read at the last step (many to one, such as sentiment), at every step (many to many, such as tagging or forecasting), or generated from a seed (one to many).

## Worked example: memory that fades

Take a one-number RNN, h = tanh(1.0 × x + 0.5 × h_prev), starting at 0, and feed a single pulse x = [1, 0, 0]. The states are tanh(1) ≈ 0.762, then tanh(0.381) ≈ 0.364, then tanh(0.182) ≈ 0.180. The input has gone but the state still remembers it, halving each step. The recurrent weight sets how quickly the memory fades; with a weight of 0 there would be no memory at all.

# Training and its problem

To train, the network is **unrolled** into one copy per time step and ordinary backpropagation runs back through the copies: **backpropagation through time** (BPTT). Long sequences are cut into chunks (truncated BPTT).

Going back one step multiplies the gradient by roughly the recurrent weight times the tanh slope. If that factor is 0.375, ten steps leave 0.375¹⁰ ≈ 0.00006 of the gradient: it **vanishes**, and the network cannot learn long-range links. If the factor is 3, ten steps multiply it by 59,049: it **explodes**. **Gradient clipping** by norm, applied after `backward()` and before `step()`, handles explosions. Vanishing needs a different design.

# LSTM

The **LSTM** adds a **cell state** `c`, a conveyor belt of long-term memory, controlled by gates with values between 0 and 1:

```
f = sigmoid(...)   # forget gate: how much old memory to keep
i = sigmoid(...)   # input gate: how much new information to write
o = sigmoid(...)   # output gate: how much memory to reveal
g = tanh(...)      # candidate values
c = f * c + i * g
h = o * tanh(c)
```

Because `c` is updated by **addition**, information and gradients pass almost unchanged whenever the forget gate stays near 1. Initialising the forget-gate bias to about 1 encourages that early in training.

## Worked example: one cell update

With c = 2.0, f = 0.9, i = 0.3, g = 0.5 and o = 0.8: the kept memory is 0.9 × 2.0 = 1.8, the written memory 0.3 × 0.5 = 0.15, so c = 1.95 and h = 0.8 × tanh(1.95) ≈ 0.768. With nothing new written and f = 0.9, the cell still holds 0.9¹⁰ ≈ 35% of its value after ten steps.

# GRU and sizes

A **GRU** merges the cell and hidden state and uses two gates (update and reset), so it is smaller and often just as accurate. In PyTorch, with two bias vectors per block:

| Layer | Parameters |
| --- | --- |
| LSTM | 4 × hidden × (input + hidden + 2) |
| GRU | 3 × hidden × (input + hidden + 2) |

`nn.LSTM(10, 20)` has 4 × 20 × 32 = 2,560 parameters. A second stacked layer reads 20 inputs, so it adds 4 × 20 × 42 = 3,360. With `batch_first=True` the output is (batch, time, hidden), but `h_n` stays (layers, batch, hidden). A bidirectional layer doubles the output width and needs the whole sequence, so it cannot stream.

# Training tricks

- **Teacher forcing** feeds the decoder the true previous token; it is stable but causes **exposure bias**, since at inference the model sees its own mistakes. Scheduled sampling and attention reduce it.
- **Padding**: batch sequences of unequal length with `pack_padded_sequence` or masks, and never read the output at a padded position.
- **Stateful training**: carry the hidden state between batches only when batches continue the same sequences, and `detach()` it so memory does not grow.

# RNNs today

Transformers replaced RNNs for language because they process all positions in parallel and link distant positions directly. RNNs remain useful for **streaming** inference with constant memory per step and for **tiny devices**: a GRU with 8 inputs and hidden size 32 has 4,032 parameters, about 4 KB in int8. **Temporal convolutional networks** are a strong rival for sensor streams: causal convolutions with doubling dilations, receptive field 1 + (kernel − 1) × (sum of dilations), so kernel 3 with dilations 1, 2, 4 and 8 sees 31 steps.

# Common mistakes

- Judging a forecaster without the naive baseline. Copying the last value often scores very well; a model with MAE 1.4 against a naive 1.5 is only 7% better.
- Shuffling windows while carrying state between batches.
- Forgetting to detach the carried state, so memory grows every batch.
- Reading the last time step of right-padded sequences.
- Using a bidirectional model for live predictions.
- Clipping gradients before `backward()` or after `step()`.

# Check yourself

- Why does an LSTM suffer less from vanishing gradients than a plain RNN? *Its cell state is updated by addition, gated by a forget value that can stay near 1.*
- How many parameters does a PyTorch GRU with input 4 and hidden 8 have? *3 × 8 × 14 = 336.*
- When would you still choose an RNN over a transformer? *For streaming predictions with constant memory per step, or for very small devices.*

=== ts-transformers ===
# What interviewers check

Interviewers want to know whether you understand what changes when a transformer reads numbers instead of words, where it genuinely helps, and how you would prove that it beats simpler models. Expect questions on tokens and patching, masks and leakage, normalisation, channel handling, probabilistic outputs and deployment size, each usually ending in "how would you measure it?".

# Why transformers for sequences of numbers

Attention links any two time steps directly, so long-range patterns, rich covariates and many related series can be modelled together, and all positions are processed in parallel. The catch is that they need plenty of data, careful design and honest comparison: on several public benchmarks a one-layer linear model (DLinear) matched or beat a series of transformer forecasters.

# Tokens and patching

For text a token is a piece of a word. For a time series one point is a poor token: it carries little meaning, and attention cost grows with the square of the number of tokens. **Patching** groups consecutive points into one token and embeds each patch with a shared linear layer. The number of tokens is:

```
tokens = floor((L − P) / S) + 1
```

for window length L, patch length P and stride S; a stride smaller than P gives overlapping patches.

## Worked example: what patching saves

A 512-point window with patch length 16 and stride 16 gives 32 tokens. Attention then computes 32 × 32 = 1,024 scores per head and layer instead of 512 × 512 = 262,144, which is 256 times fewer. The embedding from 16 values to a width of 128 costs 16 × 128 + 128 = 2,176 parameters, shared by every patch. With stride 8 instead, the same window gives floor(496 / 8) + 1 = 63 overlapping tokens.

# Order, time and no peeking

Attention ignores order, so add **positional encodings** and **time features**. Cyclical features go on a circle: sin and cos of 2π × hour / 24 put hour 23 next to hour 0, and hour 18 becomes (−1, 0). To stop the model reading the answer, either encode only the history and predict the horizon directly, or use a **causal mask** that lets each position attend only to itself and earlier positions. For four positions that is 10 of the 16 pairs. Keep the diagonal visible: a row that masks everything makes softmax return NaN.

**Known-future inputs** such as the calendar or a weather forecast are allowed for the horizon, but train with what will really be available: historical forecasts, not measured values.

# Normalisation and channels

Series drift in level and scale. **Instance normalisation** (RevIN) standardises each input window with its own mean and standard deviation, runs the model, and reverses the transformation on the output. The statistics must come from the input window only; including the target leaks the future.

## Worked example: reversing the normalisation

A window [100, 102, 98, 100] has mean 100 and standard deviation sqrt(2) ≈ 1.414, so the model sees [0, 1.414, −1.414, 0]. If it predicts 0.5, the forecast is 0.5 × 1.414 + 100 ≈ 100.71.

**Channel independence** feeds each variable to the model as its own series with shared weights. With hundreds of variables and limited history it often beats mixing channels, because it has far fewer ways to overfit; iTransformer takes the opposite view and makes each variable a token.

# Models to know

| Model | Idea |
| --- | --- |
| Informer / Autoformer | Cheaper attention for long sequences |
| Temporal Fusion Transformer | Mixes static, known-future and observed inputs; interpretable |
| PatchTST | Patching and channel independence |
| iTransformer | Each variable is a token |
| Pre-trained foundation models | Trained on many series from many domains; forecast new series zero-shot |

For a pre-trained model, check whether its training data might overlap your evaluation period, and judge it per series on your own time-based split.

# Outputs and losses

Predict the whole horizon at once (direct) or one step at a time (autoregressive, which compounds errors). For decisions that need a range, predict several **quantiles** with a pinball loss. Score forecasts with MAE or a scaled error and always report **skill** against seasonal naive: 1 − model error / naive error.

# Beyond forecasting and deployment

The same encoder detects **anomalies** (flag errors far outside the normal spread: with a normal error standard deviation of 2 and a 3-sigma rule, an error of 7.2 raises an alarm), **classifies** windows and **imputes** gaps. For devices, shrink the context, enlarge patches, quantise and distil: 25 million parameters take 100 MB in float32 but 25 MB in int8.

# Common mistakes

- Normalising a window together with its target.
- Random window splits with stride 1: neighbouring windows share almost every value, so validation copies training. Split by time.
- `reshape` where `transpose` was needed: the shape is right and the values are scrambled.
- Training with measured covariates that will only be forecasts live.
- Reporting an average gain without seeds, rolling-origin splits or per-series results.
- Skipping the seasonal naive and linear baselines.

# Check yourself

- A 336-point window, patch 16, stride 8: how many tokens? *floor(320 / 8) + 1 = 41.*
- Seasonal naive scores MAE 20 and your model 15. What is the skill? *1 − 15 / 20 = 0.25.*
- Why can a linear model beat a transformer on standard benchmarks? *The series are short and dominated by trend and seasonality, which a linear map captures with far less chance of overfitting.*
