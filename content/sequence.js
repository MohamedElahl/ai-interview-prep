const R = String.raw;

export default [
  {
    id: 'timeseries', title: 'Time series fundamentals', tracks: ['ds', 'mle', 'auto', 'da', 'mlops'],
    tasks: [
      {
        id: 'ts-windows', title: 'Sliding windows', level: 'easy',
        prompt: `Turn a series into supervised training pairs. Write \`make_windows(series, lookback, horizon)\` returning \`(X, y)\`:

- \`X[i]\` is the list of \`lookback\` consecutive values starting at position \`i\`.
- \`y[i]\` is the value \`horizon\` steps after the end of that window (\`horizon=1\` is the very next value).
- Return empty lists if the series is too short.`,
        starter: R`def make_windows(series, lookback, horizon):
    pass

print(make_windows([1, 2, 3, 4, 5], 2, 1))  # ([[1, 2], [2, 3], [3, 4]], [3, 4, 5])
`,
        solution: R`def make_windows(series, lookback, horizon):
    X, y = [], []
    for i in range(len(series) - lookback - horizon + 1):
        X.append(list(series[i:i + lookback]))
        y.append(series[i + lookback + horizon - 1])
    return X, y
`,
        tests: [
          { name: 'One step ahead', code: R`X, y = make_windows([1, 2, 3, 4, 5], 2, 1)
assert [list(r) for r in X] == [[1, 2], [2, 3], [3, 4]] and list(y) == [3, 4, 5], 'Expected X = [[1,2],[2,3],[3,4]], y = [3,4,5]'` },
          { name: 'Two steps ahead', code: R`X, y = make_windows([1, 2, 3, 4, 5], 2, 2)
assert [list(r) for r in X] == [[1, 2], [2, 3]] and list(y) == [4, 5], 'With horizon 2 the target is two steps after the window'` },
          { name: 'Too short', code: R`X, y = make_windows([1, 2], 2, 1)
assert list(X) == [] and list(y) == [], 'No full window plus target fits: return empty lists'` },
          { name: 'Exact fit', code: R`X, y = make_windows([7, 8, 9], 2, 1)
assert [list(r) for r in X] == [[7, 8]] and list(y) == [9], 'Exactly one window fits'` }
        ]
      },
      {
        id: 'ts-ses', title: 'Exponential smoothing', level: 'easy',
        prompt: `Write \`ses(series, alpha)\` for simple exponential smoothing. Return the list of smoothed values:

- \`s[0] = x[0]\`
- \`s[t] = alpha * x[t] + (1 - alpha) * s[t-1]\``,
        starter: R`def ses(series, alpha):
    pass

print(ses([10, 20, 30], 0.5))  # [10, 15.0, 22.5]
`,
        solution: R`def ses(series, alpha):
    out = []
    for x in series:
        out.append(x if not out else alpha * x + (1 - alpha) * out[-1])
    return out
`,
        tests: [
          { name: 'Basic', code: R`assert close(ses([10, 20, 30], 0.5), [10, 15, 22.5]), 'Expected [10, 15, 22.5]'` },
          { name: 'Alpha 1 follows the data', code: R`assert close(ses([3, 9, 1], 1.0), [3, 9, 1]), 'With alpha = 1 the output equals the input'` },
          { name: 'Alpha 0 never moves', code: R`assert close(ses([3, 9, 1], 0.0), [3, 3, 3]), 'With alpha = 0 the output stays at the first value'` },
          { name: 'Empty series', code: R`assert list(ses([], 0.3)) == [], 'An empty series gives an empty list'` }
        ]
      },
      {
        id: 'ts-mase', title: 'MASE: beat the naive forecast', level: 'medium',
        prompt: `Write \`mase(actual, forecast, train)\`, the mean absolute scaled error:

- Numerator: mean absolute error of \`forecast\` against \`actual\`.
- Denominator: mean absolute error of the **naive** one-step forecast on the training series, that is the mean of \`|train[t] - train[t-1]|\`.

Below 1 means you beat the naive "tomorrow equals today" forecast.`,
        starter: R`def mase(actual, forecast, train):
    pass

print(mase([5, 6], [5, 7], [1, 2, 3, 4]))  # 0.5
`,
        solution: R`def mase(actual, forecast, train):
    mae = sum(abs(a - f) for a, f in zip(actual, forecast)) / len(actual)
    naive = sum(abs(train[t] - train[t - 1]) for t in range(1, len(train))) / (len(train) - 1)
    return mae / naive
`,
        tests: [
          { name: 'Better than naive', code: R`assert close(mase([5, 6], [5, 7], [1, 2, 3, 4]), 0.5), 'MAE 0.5 divided by naive MAE 1.0'` },
          { name: 'Perfect forecast', code: R`assert close(mase([5, 6], [5, 6], [1, 2, 3, 4]), 0.0), 'A perfect forecast scores 0'` },
          { name: 'Scale free', code: R`a = mase([5, 6], [5, 7], [1, 2, 3, 4]); b = mase([500, 600], [500, 700], [100, 200, 300, 400])
assert close(a, b), 'Multiplying everything by 100 must not change MASE'` },
          { name: 'Worse than naive', code: R`assert close(mase([10, 10], [14, 6], [0, 2, 0, 2]), 2.0), 'MAE 4 divided by naive MAE 2'` }
        ]
      },
      {
        id: 'ts-tcn-rf', title: 'TCN receptive field', level: 'easy',
        prompt: `A **temporal convolutional network (TCN)** stacks causal 1D convolutions. A layer with kernel size \`k\` and dilation \`d\` looks back \`(k - 1) * d\` extra steps, so a stack has receptive field

\`1 + convs_per_block * (k - 1) * sum(dilations)\`

where \`convs_per_block\` is the number of convolutions that share each dilation (1 for a plain stack, often 2 in a residual TCN block).

Write two functions:

- \`receptive_field(kernel_size, dilations, convs_per_block=1)\` returns the formula above.
- \`layers_needed(kernel_size, target, convs_per_block=1)\` returns the **smallest** number of levels \`n\` such that dilations \`1, 2, 4, ..., 2**(n-1)\` give a receptive field of at least \`target\`. Zero levels have a receptive field of 1.`,
        starter: R`def receptive_field(kernel_size, dilations, convs_per_block=1):
    return kernel_size * len(dilations)

def layers_needed(kernel_size, target, convs_per_block=1):
    pass

print(receptive_field(3, [1, 2, 4, 8]))   # 31
`,
        solution: R`def receptive_field(kernel_size, dilations, convs_per_block=1):
    return 1 + convs_per_block * (kernel_size - 1) * sum(dilations)

def layers_needed(kernel_size, target, convs_per_block=1):
    n = 0
    while receptive_field(kernel_size, [2 ** i for i in range(n)], convs_per_block) < target:
        n += 1
    return n
`,
        tests: [
          { name: 'Plain stack', code: R`assert receptive_field(3, [1, 2, 4, 8]) == 31, 'k = 3, dilations 1, 2, 4, 8: 1 + 2 x 15 = 31'
assert receptive_field(2, [1, 2, 4, 8, 16]) == 32, 'k = 2, dilations 1 to 16: 1 + 1 x 31 = 32'` },
          { name: 'Two convolutions per block', code: R`assert receptive_field(3, [1, 2, 4, 8], convs_per_block=2) == 61, 'Two convolutions per dilation double the look-back: 1 + 2 x 2 x 15 = 61'
assert receptive_field(5, []) == 1, 'With no layers the output sees only the current step'` },
          { name: 'Covering one week of hourly data', code: R`assert layers_needed(2, 168) == 8, 'k = 2 gives 2**n: 128 < 168 <= 256, so 8 levels'
assert layers_needed(3, 168) == 7, 'k = 3 gives 2**(n+1) - 1: 7 levels reach 255'
assert layers_needed(3, 168, convs_per_block=2) == 6, 'Two convolutions per block: 6 levels reach 1 + 4 x 63 = 253'` },
          { name: 'Edge cases', code: R`assert layers_needed(2, 1) == 0, 'A target of 1 needs no layers'
assert layers_needed(5, 100) == 5, 'k = 5: 4 levels reach 61, 5 levels reach 125'` }
        ]
      },
      {
        id: 'ts-device-split', title: 'Windows and splits by device', level: 'medium',
        prompt: `Sensor readings come from several devices, stored in one table. Two leaks are common: a sliding window that **crosses from one device into the next**, and a random split that puts windows from the **same device** in both training and test sets.

Write \`device_windows(values, device_ids, lookback, test_devices)\` returning \`(X_train, y_train, X_test, y_test)\` as lists:

- Group the rows by device, keeping their original order within each device (rows of different devices may be interleaved).
- Inside each device only, build windows: \`X\` is \`lookback\` consecutive values and \`y\` is the next value. A device with \`lookback\` or fewer rows gives no windows.
- Windows from devices in \`test_devices\` go to the test lists; all others go to training.
- Order: devices in order of their first appearance, windows in time order.`,
        starter: R`def device_windows(values, device_ids, lookback, test_devices):
    X, y = [], []
    for i in range(len(values) - lookback):
        X.append(list(values[i:i + lookback]))
        y.append(values[i + lookback])
    n_test = len(X) // 4
    return X[:-n_test], y[:-n_test], X[-n_test:], y[-n_test:]
`,
        solution: R`def device_windows(values, device_ids, lookback, test_devices):
    series = {}
    for v, d in zip(values, device_ids):
        series.setdefault(d, []).append(v)
    test_devices = set(test_devices)
    X_train, y_train, X_test, y_test = [], [], [], []
    for d, vals in series.items():
        X, y = (X_test, y_test) if d in test_devices else (X_train, y_train)
        for i in range(len(vals) - lookback):
            X.append(list(vals[i:i + lookback]))
            y.append(vals[i + lookback])
    return X_train, y_train, X_test, y_test
`,
        tests: [
          { name: 'No window crosses a device boundary', code: R`r = device_windows([1, 2, 3, 4, 10, 20, 30, 7, 8], ['a'] * 4 + ['b'] * 3 + ['c'] * 2, 2, ['b'])
Xtr, ytr, Xte, yte = [list(map(list, r[0])), list(r[1]), list(map(list, r[2])), list(r[3])]
assert Xtr == [[1, 2], [2, 3]] and ytr == [3, 4], 'Training windows come only from device a (c is too short), got ' + str((Xtr, ytr))
assert Xte == [[10, 20]] and yte == [30], 'Device b is the test device: one window [10, 20] -> 30, got ' + str((Xte, yte))
assert [3, 4] not in Xtr + Xte, 'The window [3, 4] -> 10 would mix devices a and b'` },
          { name: 'Interleaved rows', code: R`r = device_windows([1, 100, 2, 200, 3, 300], ['a', 'b', 'a', 'b', 'a', 'b'], 2, [])
assert [list(x) for x in r[0]] == [[1, 2], [100, 200]] and list(r[1]) == [3, 300], 'Group by device first: a is 1, 2, 3 and b is 100, 200, 300, got ' + str(r)
assert list(r[2]) == [] and list(r[3]) == [], 'No test devices: test lists are empty'` },
          { name: 'Every device on one side only', code: R`vals = list(range(60))
devs = [i // 10 for i in range(60)]
r = device_windows(vals, devs, 3, [1, 4])
assert len(r[0]) == 4 * 7 and len(r[2]) == 2 * 7, '6 devices of 10 rows give 7 windows each: 28 for training, 14 for test, got ' + str((len(r[0]), len(r[2])))
assert all(x[0] // 10 in (1, 4) for x in r[2]) and all(x[0] // 10 not in (1, 4) for x in r[0]), 'Test windows must come only from devices 1 and 4'` }
        ]
      }
    ],
    quiz: [
      { q: 'Why is a random train/test split wrong for time series?', options: ['It is slower, since the rows must be sorted again', 'It trains on the future and tests on the past, inflating the score', 'It uses more memory than a split by date', 'Random splits need far more data to be stable'], answer: 1, why: 'Always split by time, and use rolling-origin (walk-forward) validation.', level: 'easy' },
      { q: 'A series whose mean and variance do not change over time is called…', options: ['Seasonal', 'Stationary', 'Cyclic', 'Autoregressive'], answer: 1, why: 'Many classical models assume it. Differencing and log transforms help achieve it.', level: 'easy' },
      { q: 'What should every forecasting model be compared with first?', options: ['A large transformer trained on the series', 'A naive baseline: last value or last season', 'An LSTM with the same input features', 'Its own training error on the series'], answer: 1, why: 'Many complex models fail to beat seasonal naive. MASE builds this comparison in.', level: 'easy' },
      { q: 'You compute a 7-day rolling mean feature that includes today, to predict today. This is…', options: ['Good practice, as it smooths the noise', 'Leakage: the feature contains the target', 'A form of regularisation of the lags', 'Seasonal differencing of the target'], answer: 1, why: 'Shift features so they use only data available before the prediction time.', level: 'medium' },
      { q: 'What is seasonality in a time series?', options: ['A long-term upward drift', 'Random variation', 'A pattern that repeats at a fixed period', 'A sudden outlier'], answer: 2, why: 'For example daily, weekly or yearly cycles.', level: 'easy' },
      { q: 'Hourly electricity data. Which lags are usually the most useful beyond the last few hours?', options: ['Lag 24 and lag 168 hours', 'A single lag of 1,000 hours', 'A randomly chosen lag', 'Lag 0'], answer: 0, why: 'They capture the daily and weekly cycles.', level: 'medium' },
      { q: 'A series is 3, 5, 9, 15. What is its second difference?', options: ['2, 4, 6', '4, 6', '1, 2', '2, 2'], answer: 3, why: 'First differences are 2, 4, 6; differencing again gives 2, 2.', level: 'medium' },
      { q: 'A promotion planned for next week is known today. May it be a feature in a forecast made today?', options: ['Yes, because it is known when the forecast is made', 'No, because it is in the future', 'Only during training', 'Only on weekdays'], answer: 0, why: 'Planned, known-in-advance covariates are legitimate inputs.', level: 'medium' },
      { q: 'A model forecasts 110, 95 and 120 for actuals of 100, 100 and 100. The naive MAE on the same data is 8. What is the MASE?', options: ['0.69', '1.46', '1.25', '11.67'], answer: 1, why: 'The model MAE is (10 + 5 + 20) / 3 = 11.67; divided by 8 it is 1.46.', level: 'hard' },
      { q: 'Nominal 90% prediction intervals contain only 60% of actuals in a backtest. What should you do?', options: ['Narrow them', 'Ignore it, because only the point forecast matters', 'Widen or recalibrate them, for example from backtest residual quantiles', 'Switch to MAPE'], answer: 2, why: 'The intervals are overconfident.', level: 'hard' },
      { q: 'You forecast log(y) and take exp of the prediction. Which statistic of y do you get, roughly?', options: ['The mean, exactly, for any distribution', 'The geometric maximum of the forecasts', 'The mean plus half the log variance', 'The median, which is below the mean for skewed y'], answer: 3, why: 'Back-transforming the log-mean gives the median, so a bias correction may be needed.', level: 'hard' },
      { q: 'When is a sliding training window preferable to an expanding one in walk-forward validation?', options: ['When old data come from a different regime', 'When the dataset is tiny and every row counts', 'Always, as it gives more training data', 'When the series has no seasonality at all'], answer: 0, why: 'A sliding window forgets the outdated past.', level: 'hard' },
      { q: 'What does a causal convolution guarantee in a time-series model?', options: ['The output at time t uses only inputs at time t and earlier', 'The output is always positive', 'The model runs faster than an RNN on every device', 'The series becomes stationary'], answer: 0, why: 'Causality prevents the model from looking into the future.', level: 'easy' },
      { q: 'What does dilation do in a temporal convolutional network (TCN)?', options: ['It smooths the input by averaging d neighbouring steps', 'It makes each filter d times wider, with more weights', 'It spaces the filter’s taps d steps apart, widening the look-back', 'It skips every d-th output to shorten the series'], answer: 2, why: 'Doubling dilations layer by layer grows the receptive field exponentially.', level: 'easy' },
      { q: 'What is the receptive field of a TCN?', options: ['The number of filters in the first layer', 'The size of the training set', 'The forecast horizon', 'The number of past time steps that can influence one output'], answer: 3, why: 'If a dependency is longer than the receptive field, the network cannot learn it.', level: 'easy' },
      { q: 'You have vibration data from 50 machines and will deploy on new machines. How should you split it for testing?', options: ['Randomly by row', 'By machine: some machines only in training, others only in testing', 'By column', 'Test on the training machines again'], answer: 1, why: 'Readings from one machine are correlated, so a random split leaks and overstates accuracy on unseen machines.', level: 'easy' },
      { q: 'What is the forecast horizon?', options: ['The length of the training data', 'The lookback window', 'How many steps ahead the forecast is made', 'The number of series'], answer: 2, why: 'A model must be evaluated at the horizon it will be used for.', level: 'easy' },
      { q: 'What does MASE divide your forecast error by?', options: ['The mean of the actual values in the test set', 'The range between the largest and smallest values', 'The MAE of the best model in the comparison', 'The MAE of a naive forecast on the training data'], answer: 3, why: 'That makes the error scale-free and shows whether you beat the naive method.', level: 'easy' },
      { q: 'A TCN has kernel size 3 and one convolution at each dilation 1, 2 and 4. What is its receptive field?', options: ['15', '7', '9', '12'], answer: 0, why: '1 + (3 − 1) × (1 + 2 + 4) = 1 + 14 = 15.', level: 'medium' },
      { q: 'How much left padding keeps a causal convolution with kernel size 3 and dilation 4 the same length as its input?', options: ['4', '12', '8', '2'], answer: 2, why: 'Pad (k − 1) × d = 2 × 4 = 8 steps on the left only.', level: 'medium' },
      { q: 'A fault classifier on pump vibration windows scores 95% with a random split and 78% when whole pumps are held out. Which number should you report for deployment on new pumps?', options: ['95%, since it uses more windows for testing', '78%, measured on pumps the model has never seen', 'The average, 86.5%, to balance both views', 'Neither; report training accuracy instead'], answer: 1, why: 'The random split rewards memorising each pump’s signature.', level: 'medium' },
      { q: 'You build sliding windows over a table that concatenates several sensors one after another. What is the problem?', options: ['The windows are too short to hold a full cycle', 'None, as long as the rows stay in time order', 'Each sensor’s scale is lost in the shared table', 'Some windows cross from one sensor into the next'], answer: 3, why: 'Build windows inside each sensor’s series only.', level: 'medium' },
      { q: 'What is a practical advantage of a TCN over an RNN?', options: ['It trains in parallel across time, with shorter gradient paths', 'It needs far less data, as it has no weights to learn', 'It sees future inputs, which makes forecasts sharper', 'It has no hyperparameters to tune, unlike an RNN'], answer: 0, why: 'Convolutions process all positions at once and have a fixed, known receptive field.', level: 'medium' },
      { q: 'Data come from 30 sensors and you split by sensor. Where should the normalisation statistics (mean and standard deviation) come from?', options: ['All 30 sensors', 'The test sensors only', 'The training sensors only', 'A random sample of rows'], answer: 2, why: 'Statistics from test sensors would leak information about them into training.', level: 'medium' },
      { q: 'Hourly data must be modelled with a receptive field of at least 168 steps. With kernel size 2 and dilations 1, 2, 4 and so on, how many levels are needed?', options: ['7', '8', '6', '168'], answer: 1, why: 'With k = 2 the receptive field is 2ⁿ: 128 is too small and 256 is enough, so 8 levels.', level: 'hard' },
      { q: 'A residual TCN has two convolutions per block, kernel size 3 and dilations 1, 2, 4 and 8. What is its receptive field?', options: ['31', '45', '121', '61'], answer: 3, why: '1 + 2 × (3 − 1) × (1 + 2 + 4 + 8) = 1 + 60 = 61.', level: 'hard' },
      { q: 'Training and test sensors all come from one factory. What does a sensor-held-out test still not tell you?', options: ['How it performs at a new site with other machines and mounting', 'How it performs on sensors it has never seen', 'Whether the training loss has converged', 'Whether the windows were built per sensor'], answer: 0, why: 'Hold out whole sites if the model will be deployed at new sites.', level: 'hard' },
      { q: 'You have data from only 6 devices. Holding out one fixed pair of devices gives a test score that changes a lot when you pick a different pair. What should you do?', options: ['Report the pair with the best score as the estimate', 'Switch to a random split of rows to stabilise it', 'Use leave-one-device-out cross-validation; report the spread', 'Hold out one fixed device and report that score'], answer: 2, why: 'With few groups, rotating the held-out group shows how much the score varies.', level: 'hard' },
      { q: 'A model will run on new devices and on future data. Which evaluation matches that best?', options: ['A random split of windows across all devices', 'A time split only, with every device in both sets', 'A device split only, with all dates in both sets', 'Train on early data from some devices, test on later data from others'], answer: 3, why: 'Combining a device split with a time split tests both kinds of generalisation at once.', level: 'hard' },
      { q: 'A TCN with a receptive field of 31 steps must predict failures that depend on events about 100 steps earlier. What should you expect, and what is a fix?', options: ['It cannot see them; add levels or dilations, or summary features', 'It will learn them anyway through backpropagation', 'It will, if the learning rate is lowered enough', 'It will, if windows are shuffled before training'], answer: 0, why: 'Nothing outside the receptive field can affect the output.', level: 'hard' }
    ],
    interview: [
      { q: 'How do you validate a forecasting model?', level: 'hard', points: [['Split by time, never randomly', ['time', 'chronolog', 'not random', 'never random']], ['Rolling-origin / walk-forward validation', ['rolling', 'walk-forward', 'walk forward', 'expanding', 'backtest']], ['Compare with naive baselines', ['naive', 'baseline', 'seasonal']], ['Appropriate metrics: MAE, MASE, sMAPE', ['mae', 'mase', 'mape', 'rmse']], ['Match the horizon and avoid leakage in features', ['horizon', 'leak']]], model: 'I split by time: train on the past, validate on the future, never at random. To get a stable estimate I use rolling-origin evaluation, also called walk-forward or backtesting: train up to a cut-off, forecast the next horizon, move the cut-off forward and repeat. I evaluate at the horizon the business actually needs, with metrics such as MAE and MASE, and always against naive and seasonal-naive baselines. I check that every feature uses only information available at prediction time, including lags and rolling statistics, and I look at errors by horizon and by segment, not only the average.' },
      { q: 'Explain trend, seasonality and stationarity, and why they matter.', level: 'medium', points: [['Trend: long-term increase or decrease', ['trend', 'long-term', 'long term']], ['Seasonality: a repeating pattern with a fixed period', ['season', 'repeat', 'period', 'weekly', 'daily']], ['Stationary: statistical properties constant over time', ['stationar', 'constant']], ['Make stationary by differencing or transforms; or model components explicitly', ['differenc', 'log', 'decompos', 'transform']]], model: 'Trend is the long-term direction of the series. Seasonality is a pattern that repeats with a fixed period, such as daily, weekly or yearly. A series is stationary when its mean, variance and autocorrelation do not change over time. Classical models such as ARIMA assume stationarity, so we remove trend by differencing, stabilise variance with a log transform, and remove seasonality with seasonal differencing or decomposition. Even with machine-learning models these ideas guide feature design: lags at the seasonal period, calendar features and detrended targets.' },
      { q: 'When would you choose ARIMA, gradient-boosted trees, or a neural network for forecasting?', level: 'medium', points: [['Classical models: few series, little data, need interpretability', ['arima', 'ets', 'classical', 'little data', 'few series', 'interpret']], ['Boosted trees with lag features: many series, rich covariates', ['tree', 'boost', 'lightgbm', 'xgboost', 'lag feature', 'covariate']], ['Neural networks: large data, many related series, long or complex patterns', ['neural', 'lstm', 'transformer', 'deep', 'large', 'many series']], ['Start simple and compare by backtesting', ['baseline', 'simple', 'backtest', 'compare']]], model: 'For a single series or a few, with limited history, classical models such as exponential smoothing or ARIMA are strong, fast and interpretable. When I have many series with useful extra features, such as price, promotions or weather, gradient-boosted trees on lag and calendar features are usually the best trade-off and have won many forecasting competitions. Neural models, such as LSTMs, temporal convolution or transformers, pay off with large amounts of data, many related series trained together, long horizons or high-frequency sensor data. Whatever I choose, I start with a seasonal-naive baseline and let backtesting decide.' },
      { q: 'Why should you start with a naive or seasonal-naive baseline when forecasting?', level: 'easy', points: [['Naive repeats the last value; seasonal naive repeats the value from the same point in the last season', ['last value', 'repeat', 'same period', 'last season', 'same time', 'seasonal naive']], ['Gives a benchmark any model must beat', ['benchmark', 'beat', 'reference', 'compare', 'bar']], ['Strong baselines are surprisingly hard to beat on many series', ['hard to beat', 'strong', 'surprising', 'competitive', 'often']], ['Report skill as improvement over the baseline, for example MASE', ['mase', 'improvement', 'relative', 'skill', 'scaled']]], model: 'A naive forecast says tomorrow will equal today, and a seasonal naive forecast says next Monday will equal last Monday. They take seconds to build and give me a benchmark. If a complex model cannot beat them, it is not adding value, however sophisticated it looks. On many real series, especially with strong weekly or yearly patterns, a seasonal naive baseline is surprisingly hard to beat, which also protects me from evaluation mistakes. Comparing against it also helps me communicate: instead of saying the error is twelve units, I can say the model cuts the error by thirty percent versus the baseline. Metrics like MASE build exactly that comparison in, by scaling the error with the naive forecast’s error.' },
      { q: 'What are lag features and rolling statistics, and how do you build them safely?', level: 'easy', points: [['Lag features are earlier values of the target, such as yesterday and last week', ['lag', 'previous', 'earlier', 'yesterday', 'last week', 'shift']], ['Rolling statistics summarise a window, such as a seven-day mean', ['rolling', 'moving average', 'window', 'mean', 'std', 'summar']], ['Use only information available at prediction time, so shift before rolling', ['shift', 'leak', 'available', 'future', 'only past', 'prediction time']], ['Allows tabular models such as gradient boosting to forecast', ['tabular', 'gradient boost', 'xgboost', 'lightgbm', 'regression', 'supervised']]], model: 'Lag features are the target’s own past values placed as columns, like sales one day ago, seven days ago and fourteen days ago. Rolling statistics summarise a recent window, such as the seven-day average or the standard deviation over the last thirty days. Together they turn a forecasting problem into an ordinary supervised table, so I can use gradient-boosted trees or linear models. The danger is leakage. A rolling mean that includes the current day uses the answer to predict itself. So I shift the series first and compute the window on the shifted data, so every feature uses only information that would really be known at prediction time. I also remember that for multi-step forecasts, future lags are not yet known.' },
      { q: 'Which error metrics do you use for forecasts, and what is wrong with MAPE?', level: 'easy', points: [['MAE and RMSE are in the units of the series; RMSE penalises large errors', ['mae', 'rmse', 'units', 'penalis', 'penaliz', 'large']], ['MAPE is a percentage error, easy to communicate', ['mape', 'percentage', 'percent', 'relative']], ['MAPE breaks when actuals are zero or near zero and is asymmetric', ['zero', 'near zero', 'asymmetr', 'undefined', 'explode', 'infinite', 'over-forecast', 'under-forecast']], ['Alternatives: sMAPE, WAPE, or MASE which is scaled by a naive baseline', ['smape', 'wape', 'mase', 'scaled', 'weighted', 'baseline']]], model: 'For point forecasts I usually report MAE, the average absolute error in the series’ own units, and sometimes RMSE if large misses are especially costly. Many stakeholders prefer a percentage, so MAPE is popular, but it has real problems. If an actual value is zero, or very small, the percentage is undefined or enormous, so a handful of low-volume points can dominate. It is also asymmetric, because over-forecasting can produce errors above a hundred percent while under-forecasting is capped at a hundred. Better choices are WAPE, which divides total absolute error by total actuals, and MASE, which scales the error by that of a naive forecast, making it comparable across series. I choose the metric to match the business cost.' },
      { q: 'What is autocorrelation, and how do the ACF and PACF plots help you choose a model?', level: 'medium', points: [['Autocorrelation is correlation of a series with its own lagged values', ['lag', 'itself', 'own past', 'correlation', 'self']], ['ACF shows correlation at each lag; spikes reveal seasonality', ['acf', 'seasonal', 'spike', 'repeat', 'period']], ['PACF shows the direct effect of a lag after removing shorter lags', ['pacf', 'partial', 'direct', 'after removing', 'controlling']], ['Used to pick AR and MA orders in ARIMA, and to check residuals are white noise', ['arima', 'ar', 'ma', 'order', 'residual', 'white noise', 'p and q']]], model: 'Autocorrelation measures how strongly a series is correlated with its own past values at a given lag. The ACF plot shows that correlation for every lag, and regular spikes, for example at seven and fourteen for daily data, reveal seasonality. The partial autocorrelation plot shows the correlation at a lag after removing the effect of the shorter lags, so it isolates the direct link. Classically, a sharp cutoff in the PACF suggests the order of the autoregressive part of an ARIMA model, and a sharp cutoff in the ACF suggests the moving-average order. They are guides, not rules, and I usually confirm with an information criterion and validation. After fitting, I check the ACF of the residuals: if it still shows structure, the model has missed something.' },
      { q: 'How do you deal with missing timestamps, irregular sampling and gaps in a time series?', level: 'medium', points: [['Decide whether a gap is a missing record or a true zero', ['missing', 'zero', 'no event', 'true zero', 'not recorded', 'sensor']], ['Reindex to a regular frequency with resampling', ['resample', 'reindex', 'regular', 'frequency', 'fixed interval']], ['Fill with forward fill, interpolation or model-based imputation, only using past values for forecasting', ['forward fill', 'interpol', 'impute', 'past', 'leak', 'ffill']], ['Flag imputed points and aggregate irregular events to a fixed interval', ['flag', 'indicator', 'aggregate', 'irregular', 'bucket', 'mask']]], model: 'First I work out what the gap means. For sales, a missing day may be a true zero, while for a sensor it is a missing reading, and those need different handling. Then I put the data on a regular grid with resampling or reindexing to a fixed frequency, aggregating irregular events into hourly or daily buckets. For gaps I choose the filling method by purpose. Forward fill suits slowly changing values, interpolation suits smooth signals, and seasonal or model-based imputation suits long gaps. For forecasting I make sure the fill uses only past values, because interpolating between the past and the future leaks information. I often add a flag column marking imputed points, and some models can handle masks directly.' },
      { q: 'You need to forecast demand for thousands of products, many with short histories. How do you approach it?', level: 'hard', points: [['Global model trained across all series, with series identifiers or attributes as features', ['global', 'across series', 'all series', 'one model', 'shared', 'pooled', 'identifier']], ['Compare with local per-series models, which do not share information', ['local', 'per-series', 'per series', 'individual', 'arima', 'ets']], ['Handle cold starts using product attributes, hierarchies or similar items', ['cold start', 'new product', 'attributes', 'hierarch', 'similar', 'category']], ['Hierarchical reconciliation and aggregation so totals agree', ['hierarch', 'reconcil', 'aggregate', 'bottom-up', 'top-down', 'total']], ['Intermittent demand needs special handling, and evaluation by series group', ['intermittent', 'sparse', 'croston', 'zero', 'segment', 'group', 'scaled']]], model: 'With thousands of series, fitting a separate model to each is laborious and weak for short histories. I prefer a global model, for example gradient boosting or a neural forecaster, trained on all series together with lag features, calendar features and product attributes such as category, price and store. It learns shared patterns, like seasonality and promotion effects, and borrows strength across products. Classical local models remain a useful baseline for long, stable series. For cold starts, new items rely on attributes and similar products, since there is no history. If totals matter, I forecast on a hierarchy and reconcile so product, category and overall forecasts agree. Sparse items with many zero days need intermittent-demand methods or probabilistic output, and I evaluate by segment with scaled metrics.' },
      { q: 'Forecast accuracy drops sharply after a holiday period or a business change. What could be happening and what do you do?', level: 'hard', points: [['Structural break or regime change: the pattern differs from training data', ['structural break', 'regime', 'change point', 'changepoint', 'shift', 'level shift']], ['Holiday and event effects missing from features', ['holiday', 'event', 'promotion', 'calendar', 'feature', 'moving holiday']], ['Detect with residual monitoring, drift tests and change-point detection', ['residual', 'monitor', 'drift', 'change-point', 'detect', 'cusum', 'alert']], ['Respond by adding event regressors, retraining on recent data or weighting recent observations', ['regressor', 'retrain', 'recent', 'weight', 'window', 'adapt', 'refit']], ['Use prediction intervals, and a fallback baseline or human override during the transition', ['interval', 'uncertain', 'fallback', 'override', 'baseline', 'probabilistic']]], model: 'I would first look at the residuals over time to see whether the error rose at a particular date and for which series. A sudden change suggests a structural break, such as a new pricing policy, a store opening, or behaviour shifting after the event, so history is no longer representative. Another cause is that the model does not know about the holiday: moving holidays, promotions and special events need explicit calendar features. I would add those regressors, and then adapt to the new regime by retraining on recent data, down-weighting older observations, or using a shorter training window, while checking that I am not just chasing noise. Meanwhile I widen the prediction intervals, set up monitoring and change-point alerts, and use a simple baseline fallback.' },
      { q: 'What is a temporal convolutional network, and how do you reason about its receptive field?', level: 'medium', points: [['Stack of causal 1D convolutions: output at t uses only the past', ['causal', 'convolution', 'past', 'only earlier', '1d']], ['Dilations space the taps out, often doubling per level', ['dilat', 'doubl', 'spac', 'skip']], ['Receptive field = 1 + (k − 1) × sum of dilations, times convolutions per block', ['receptive field', 'kernel', 'sum of', 'formula', 'k minus']], ['It must cover the longest dependency, such as a weekly cycle', ['cover', 'weekly', 'longest', 'season', 'dependen']], ['Advantages: parallel training, stable gradients; residual blocks', ['parallel', 'gradient', 'residual', 'fast', 'stable']]], model: 'A temporal convolutional network is a stack of one-dimensional convolutions that are causal, meaning the output at time t only sees inputs up to t, which I get by padding on the left. Each level uses a dilation, typically doubling, so the filter taps are spaced further apart and the look-back grows exponentially with depth. The receptive field is one plus kernel size minus one times the sum of the dilations, times the number of convolutions per dilation. For hourly data with a weekly pattern I need at least 168 steps: with kernel size 2 that is eight levels. Compared with an RNN, a TCN trains in parallel across time and has stable gradients, and residual blocks help it go deep.' },
      { q: 'You have vibration recordings from 40 machines and must build a fault classifier for machines you have not seen. How do you set up the data and evaluation?', level: 'hard', points: [['Split by machine, never by random window, because windows from one machine are correlated', ['by machine', 'by device', 'by sensor', 'group', 'correlat', 'random']], ['Build windows inside each machine’s series; none may cross machines', ['window', 'inside each', 'cross', 'boundary', 'per machine']], ['Fit normalisation and any feature statistics on training machines only', ['normalis', 'normaliz', 'statistic', 'scaler', 'training machines', 'fit on']], ['Use grouped cross-validation, for example leave-one-machine-out, and report the spread', ['cross-validation', 'leave-one', 'fold', 'spread', 'variance', 'mean and']], ['Add a time split if the model will also face future data; check per-machine results', ['time', 'future', 'later', 'per machine', 'per-machine', 'slice']]], model: 'The key is that windows from one machine share its signature: mounting, wear and background noise. A random split puts neighbouring, overlapping windows in both sets, so the model scores well by recognising machines rather than faults. So I split by machine: some machines only in training, others only in testing. I build windows inside each machine’s series so none crosses from one machine into another, and I fit normalisation and feature statistics on training machines only. With 40 machines I would use grouped cross-validation, for example five folds of eight machines, and report the mean and spread. If the model will also run on future data, I test on later periods too, and I look at per-machine results.' }
    ]
  },

  {
    id: 'rnn', title: 'RNN, LSTM and GRU', tracks: ['mle', 'nlp', 'auto', 'ds'],
    tasks: [
      {
        id: 'rnn-forward', title: 'RNN forward pass',
        prompt: `Write \`rnn_forward(xs, h0, Wx, Wh, b)\` for a vanilla RNN:

\`h_t = tanh(x_t @ Wx + h_{t-1} @ Wh + b)\`

- \`xs\`: array \`(T, input_dim)\`, \`h0\`: \`(hidden,)\`, \`Wx\`: \`(input_dim, hidden)\`, \`Wh\`: \`(hidden, hidden)\`, \`b\`: \`(hidden,)\`.
- Return all hidden states as an array of shape \`(T, hidden)\`.`,
        starter: R`import numpy as np

def rnn_forward(xs, h0, Wx, Wh, b):
    pass
`,
        solution: R`import numpy as np

def rnn_forward(xs, h0, Wx, Wh, b):
    xs, h = np.asarray(xs, float), np.asarray(h0, float)
    Wx, Wh, b = np.asarray(Wx, float), np.asarray(Wh, float), np.asarray(b, float)
    out = []
    for x in xs:
        h = np.tanh(x @ Wx + h @ Wh + b)
        out.append(h)
    return np.array(out)
`,
        tests: [
          { name: 'No recurrence', code: R`import math
hs = rnn_forward([[0], [1]], [0], [[1]], [[0]], [0])
assert close(hs, [[0], [math.tanh(1)]]), 'With Wh = 0 each state depends only on its input'` },
          { name: 'State carries forward', code: R`import math
hs = rnn_forward([[1], [0]], [0], [[1]], [[1]], [0])
assert close(hs, [[math.tanh(1)], [math.tanh(math.tanh(1))]]), 'The second state must use the first state through Wh'` },
          { name: 'Initial state is used', code: R`import math
hs = rnn_forward([[0]], [2], [[1]], [[0.5]], [0.1])
assert close(hs, [[math.tanh(1.1)]]), 'h1 = tanh(0*1 + 2*0.5 + 0.1)'` },
          { name: 'Shapes', code: R`import numpy as np
rng = np.random.default_rng(0)
hs = rnn_forward(rng.normal(size=(5, 3)), np.zeros(4), rng.normal(size=(3, 4)), rng.normal(size=(4, 4)), np.zeros(4))
assert np.asarray(hs).shape == (5, 4) and np.all(np.abs(hs) <= 1), 'Output should be (T, hidden) with values in [-1, 1]'` }
        ]
      },
      {
        id: 'rnn-lstm', title: 'One LSTM step',
        prompt: `Write \`lstm_step(x, h, c, W, U, b)\` for a hidden size \`H\`.

1. \`z = x @ W + h @ U + b\`, a vector of length \`4H\`.
2. Split \`z\` into four parts in this order: input gate \`i\`, forget gate \`f\`, candidate \`g\`, output gate \`o\`.
3. \`i, f, o\` use sigmoid; \`g\` uses tanh.
4. \`c_new = f * c + i * g\`, \`h_new = o * tanh(c_new)\`.

Return \`(h_new, c_new)\`.`,
        starter: R`import numpy as np

def lstm_step(x, h, c, W, U, b):
    pass
`,
        solution: R`import numpy as np

def lstm_step(x, h, c, W, U, b):
    x, h, c = np.asarray(x, float), np.asarray(h, float), np.asarray(c, float)
    z = x @ np.asarray(W, float) + h @ np.asarray(U, float) + np.asarray(b, float)
    H = h.shape[0]
    sig = lambda v: 1 / (1 + np.exp(-v))
    i, f, g, o = sig(z[:H]), sig(z[H:2 * H]), np.tanh(z[2 * H:3 * H]), sig(z[3 * H:])
    c_new = f * c + i * g
    return o * np.tanh(c_new), c_new
`,
        tests: [
          { name: 'All-zero weights', code: R`import math, numpy as np
h, c = lstm_step([1.0], [0.0], [2.0], np.zeros((1, 4)), np.zeros((1, 4)), np.zeros(4))
assert close(c, [1.0]) and close(h, [0.5 * math.tanh(1.0)]), 'Gates are 0.5 and the candidate is 0: c = 0.5*2 = 1, h = 0.5*tanh(1)'` },
          { name: 'Open forget gate keeps the memory', code: R`import numpy as np
h, c = lstm_step([0.0], [0.0], [3.0], np.zeros((1, 4)), np.zeros((1, 4)), np.array([-50.0, 50.0, 0.0, 0.0]))
assert close(c, [3.0], 1e-6), 'Forget gate near 1 and input gate near 0 should leave c unchanged'` },
          { name: 'Input gate writes the candidate', code: R`import math, numpy as np
h, c = lstm_step([1.0], [0.0], [5.0], np.array([[0.0, 0.0, 2.0, 0.0]]), np.zeros((1, 4)), np.array([50.0, -50.0, 0.0, 50.0]))
assert close(c, [math.tanh(2.0)], 1e-6) and close(h, [math.tanh(math.tanh(2.0))], 1e-6), 'Forget closed, input open: c = tanh(2); output open: h = tanh(c)'` },
          { name: 'Hidden size 2', code: R`import numpy as np
rng = np.random.default_rng(1)
W, U, b = rng.normal(size=(3, 8)), rng.normal(size=(2, 8)), rng.normal(size=8)
x, h0, c0 = rng.normal(size=3), rng.normal(size=2), rng.normal(size=2)
z = x @ W + h0 @ U + b; s = lambda v: 1 / (1 + np.exp(-v))
ce = s(z[2:4]) * c0 + s(z[0:2]) * np.tanh(z[4:6]); he = s(z[6:8]) * np.tanh(ce)
h, c = lstm_step(x, h0, c0, W, U, b)
assert close(c, ce, 1e-9) and close(h, he, 1e-9), 'Check the gate order i, f, g, o and the slice positions'` }
        ]
      }
    ],
    quiz: [
      { q: 'What problem do LSTMs solve compared with vanilla RNNs?', options: ['They train without data', 'Vanishing gradients over long sequences, by using a gated cell state', 'They remove the need for backpropagation', 'They are always smaller'], answer: 1, why: 'The cell state is updated additively, so gradients can flow across many steps.', level: 'easy' },
      { q: 'How does a GRU differ from an LSTM?', options: ['It has no gates, only a plain tanh recurrence', 'It merges cell and hidden state and uses two gates', 'It is bidirectional, reading in both directions', 'It adds a fourth gate to control the output'], answer: 1, why: 'Update and reset gates. Performance is usually similar, with less compute.', level: 'medium' },
      { q: 'Exploding gradients in an RNN are commonly handled by…', options: ['Adding layers', 'Gradient clipping', 'Removing the bias', 'A larger learning rate'], answer: 1, why: 'Clip the gradient norm to a maximum value.', level: 'easy' },
      { q: 'Why did transformers largely replace RNNs for language?', options: ['RNNs cannot handle sequences longer than about 100 tokens', 'They process positions in parallel and link distant tokens directly', 'Transformers need much less training data than RNNs', 'Transformers use far fewer parameters for the same task'], answer: 1, why: 'RNNs are still useful for streaming and small embedded models.', level: 'medium' },
      { q: 'What is the hidden state of an RNN?', options: ['The loss value carried between steps', 'The weights shared across time steps', 'The input at the current time step', 'A vector summarising the sequence so far'], answer: 3, why: 'It is the network’s memory.', level: 'easy' },
      { q: 'Which LSTM gate decides what to erase from the cell state?', options: ['Output gate', 'Input gate', 'Forget gate', 'Reset gate'], answer: 2, why: 'A value near 0 erases, near 1 keeps.', level: 'easy' },
      { q: 'Why must the hidden state be carried between calls when streaming sensor data one sample at a time?', options: ['It is the only memory of earlier samples', 'It saves disk space', 'It resets the loss', 'It sets the batch size'], answer: 0, why: 'Without it every call starts blind.', level: 'medium' },
      { q: 'A review classifier uses right-padded batches and reads the output at the last position. What goes wrong?', options: ['Nothing, since padding is ignored by the RNN', 'For shorter reviews it reads padding, not the last real word', 'Longer reviews are truncated to the shortest one', 'The model reads the first word instead of the last'], answer: 1, why: 'Index by true length or pack the sequences.', level: 'medium' },
      { q: 'How many parameters does nn.LSTM(input_size=16, hidden_size=32) have in PyTorch (two bias vectors)?', options: ['6,272', '4,800', '6,400', '5,120'], answer: 2, why: '4 × 32 × (16 + 32 + 2) = 6,400.', level: 'hard' },
      { q: 'A gradient is multiplied by 0.9 at each of 50 steps. About how much of it remains?', options: ['About 10%', 'About 45%', 'About 0.0001%', 'About 0.5%'], answer: 3, why: '0.9^50 ≈ 0.005.', level: 'hard' },
      { q: 'Why initialise the LSTM forget-gate bias to about 1?', options: ['So the cell keeps its memory early and gradients flow', 'To make the hidden outputs larger from the start', 'To stop the cell state from growing without bound', 'So the forget gate can be removed after training'], answer: 0, why: 'A forget gate near 1 keeps the cell state intact early in training.', level: 'hard' },
      { q: 'What is the main downside of teacher forcing?', options: ['It uses far more memory than free-running training', 'It cannot be batched, so training is slow', 'Exposure bias: training never shows its own mistakes', 'It needs the true labels at inference time too'], answer: 2, why: 'Train and inference conditions differ.', level: 'hard' },
      { q: 'What does BPTT stand for?', options: ['Batch processing through tensors', 'Backpropagation through time', 'Bidirectional pass through tokens', 'Binary prediction training technique'], answer: 1, why: 'The RNN is unrolled over the time steps and ordinary backpropagation runs through the copies.', level: 'easy' },
      { q: 'Which state does an LSTM have that a plain RNN does not?', options: ['A cell state', 'A bias', 'A learning rate', 'An output layer'], answer: 0, why: 'The cell state is the long-term memory updated mostly by addition.', level: 'easy' },
      { q: 'How many gates does a GRU have?', options: ['One', 'Three', 'Two', 'Four'], answer: 2, why: 'A GRU has an update gate and a reset gate.', level: 'easy' },
      { q: 'Classifying the sentiment of a whole review is which sequence pattern?', options: ['One to many', 'Many to many', 'One to one', 'Many to one'], answer: 3, why: 'Many input words produce a single label.', level: 'easy' },
      { q: 'Why is a bidirectional RNN unsuitable for live streaming predictions?', options: ['Its backward pass needs future inputs that have not arrived', 'It cannot be trained with truncated BPTT', 'It has no hidden state to carry between calls', 'It only works on text, not on sensor streams'], answer: 0, why: 'The backward pass starts from the end of the sequence.', level: 'easy' },
      { q: 'What is teacher forcing?', options: ['Feeding the decoder the true previous token in training', 'Training a small model to copy a larger teacher model', 'Forcing gradients below a fixed norm during training', 'Freezing the encoder while the decoder is trained'], answer: 0, why: 'The decoder sees ground truth instead of its own guesses while training.', level: 'easy' },
      { q: 'h = tanh(0.5 × x + 0.5 × h_prev) with h_prev = 0 and x = 2. What is h, to two decimals?', options: ['1.00', '0.46', '0.76', '0.50'], answer: 2, why: 'tanh(1) ≈ 0.76.', level: 'medium' },
      { q: 'An LSTM cell has c = 1.0, f = 0.5, i = 1.0 and g = 0.4. What is the new cell state?', options: ['0.9', '0.4', '1.4', '0.5'], answer: 0, why: '0.5 × 1.0 + 1.0 × 0.4 = 0.9.', level: 'medium' },
      { q: 'How many parameters does a PyTorch GRU with input 4 and hidden 8 have?', options: ['384', '336', '288', '448'], answer: 1, why: '3 × 8 × (4 + 8 + 2) = 336.', level: 'medium' },
      { q: 'Sequences of lengths 3, 7 and 5 are batched. Which tool stops the padding from affecting an LSTM’s final state?', options: ['Dropout on the padded positions', 'pack_padded_sequence with the true lengths', 'A larger hidden size to absorb padding', 'Gradient clipping after each batch'], answer: 1, why: 'Packing makes the LSTM stop at each sequence’s real end.', level: 'medium' },
      { q: 'A next-step forecaster has MAE 2.0; copying the last value gives MAE 2.5. What is its skill score?', options: ['0.8', '0.5', '0.25', '0.2'], answer: 3, why: '1 − 2.0 / 2.5 = 0.2.', level: 'medium' },
      { q: 'Where should gradient clipping go in a training step?', options: ['Before the forward pass', 'Before backward', 'After backward and before the optimiser step', 'After the optimiser step'], answer: 2, why: 'Gradients must exist to be clipped, and the clipped values must be used by the update.', level: 'medium' },
      { q: 'nn.LSTM(10, 20, num_layers=2) has how many parameters in PyTorch?', options: ['5,120', '2,560', '6,080', '5,920'], answer: 3, why: 'Layer 1: 4 × 20 × 32 = 2,560; layer 2: 4 × 20 × (20 + 20 + 2) = 3,360; total 5,920.', level: 'hard' },
      { q: 'Each step back multiplies the gradient by about 0.8. After how many steps has it fallen below 1% of its value?', options: ['About 5', 'About 10', 'About 21', 'About 100'], answer: 2, why: '0.8²⁰ ≈ 0.0115 and 0.8²¹ ≈ 0.0092.', level: 'hard' },
      { q: 'A TCN uses kernel size 3 and dilations 1, 2, 4, 8, 16. What is its receptive field?', options: ['31', '32', '48', '63'], answer: 3, why: '1 + 2 × (1 + 2 + 4 + 8 + 16) = 63.', level: 'hard' },
      { q: 'A stateful LSTM carries its hidden state across batches, but the loader shuffles the windows. What goes wrong?', options: ['Training is slower but correct', 'The carried state belongs to a different, unrelated window, so it injects noise', 'The gradients double', 'Nothing, because the state is reset anyway'], answer: 1, why: 'Carrying state only makes sense when consecutive batches continue the same sequences.', level: 'hard' },
      { q: 'Training memory grows every batch in a stateful RNN loop and eventually runs out. What is the usual fix?', options: ['Detach the hidden state between batches', 'Use a larger batch with fewer steps', 'Reset the forget gate after each batch', 'Call model.eval() before each batch'], answer: 0, why: 'Without detach, backward tries to reach through every earlier batch’s graph.', level: 'hard' },
      { q: 'A seq2seq translator with teacher forcing has low training loss but produces garbled long sentences at inference. What is the most likely cause and fix?', options: ['Overfitting from too many parameters; prune the decoder', 'Exposure bias; use scheduled sampling and free-running validation', 'A tokeniser mismatch; retrain it on the target language', 'A learning rate that is too low; raise it and retrain'], answer: 1, why: 'At inference the decoder sees its own mistakes, which it never saw in training, and errors compound.', level: 'hard' }
    ],
    interview: [
      { q: 'Explain how an LSTM works.', level: 'medium', points: [['A cell state carries long-term memory', ['cell state', 'memory', 'long-term', 'long term']], ['Forget gate decides what to erase', ['forget']], ['Input gate decides what to write', ['input gate', 'write', 'candidate']], ['Output gate decides what to expose as the hidden state', ['output gate', 'hidden state']], ['Additive update lets gradients flow, reducing vanishing gradients', ['additive', 'vanish', 'gradient']]], model: 'An LSTM keeps two states: a hidden state and a cell state that acts as long-term memory. At each step three gates, each a sigmoid layer over the current input and the previous hidden state, control the memory. The forget gate decides which parts of the cell state to erase. The input gate decides how much of a new candidate value, computed with tanh, to write. The cell state becomes the forgotten old state plus the gated candidate. The output gate then decides how much of the cell state to expose as the new hidden state. Because the cell state is updated by addition and not by repeated multiplication through a squashing function, gradients survive across many time steps.' },
      { q: 'Why do vanilla RNNs struggle with long sequences?', level: 'medium', points: [['Backpropagation through time multiplies gradients at every step', ['backpropagation through time', 'bptt', 'multipl', 'every step', 'each step']], ['Gradients vanish or explode', ['vanish', 'explod']], ['Early inputs are effectively forgotten', ['forget', 'early', 'long-range', 'long range', 'dependenc']], ['Fixes: gates (LSTM/GRU), clipping, attention', ['lstm', 'gru', 'gate', 'clip', 'attention']]], model: 'An RNN applies the same weights at every time step, so backpropagation through time multiplies the gradient by the recurrent weight matrix and the activation derivative once per step. Over a long sequence that product shrinks toward zero or grows without bound: vanishing or exploding gradients. With vanishing gradients the network cannot learn dependencies between distant positions. Exploding gradients are handled with clipping. Vanishing gradients are addressed by gated architectures such as LSTM and GRU, and ultimately by attention, which connects any two positions directly.' },
      { q: 'When would you still choose an RNN over a transformer today?', level: 'hard', points: [['Streaming or online inference, one step at a time', ['stream', 'online', 'one step', 'real-time', 'real time']], ['Small models for embedded or low-power devices', ['embedded', 'small', 'edge', 'low-power', 'microcontroller', 'memory']], ['Limited data', ['little data', 'limited data', 'small data']], ['Constant memory per step, no growing context', ['constant', 'state', 'context']]], model: 'RNNs remain a good choice when data arrives as a stream and I must produce an output at every step with constant memory and compute, because the hidden state summarises the past without re-reading it. They also fit small embedded targets, where a GRU with a few thousand parameters can run on a microcontroller for tasks like sensor signal classification or keyword spotting. With limited data, their stronger sequential bias can help. For long contexts, large datasets and parallel training on GPUs, I would choose a transformer.' },
      { q: 'What is a recurrent neural network, and what is the hidden state?', level: 'easy', points: [['Processes a sequence one step at a time', ['one step', 'step by step', 'sequential', 'time step', 'one at a time']], ['Hidden state carries a summary of what has been seen so far', ['hidden state', 'memory', 'summary', 'carry', 'previous']], ['Same weights are reused at every step', ['same weights', 'shared', 'reuse', 'weight sharing', 'parameter']], ['Can handle variable-length inputs', ['variable', 'length', 'any length', 'different length']]], model: 'A recurrent neural network reads a sequence one element at a time. At each step it takes the current input and the previous hidden state, and combines them to produce a new hidden state and, optionally, an output. The hidden state is the network’s memory: a vector that summarises what it has seen so far. Importantly, the same weights are reused at every time step, so the model has the same number of parameters whether the sequence has ten steps or a thousand, and it naturally handles variable-length inputs. That makes it suitable for text, audio and sensor data. The drawbacks are that steps must run in order, so it is slow to train in parallel, and plain RNNs forget information from far back.' },
      { q: 'What is the difference between sequence-to-one, one-to-sequence and sequence-to-sequence tasks? Give examples.', level: 'easy', points: [['Sequence-to-one: read a sequence and output one label or value, like sentiment classification', ['sequence-to-one', 'many to one', 'many-to-one', 'sentiment', 'classification', 'one output']], ['One-to-sequence: generate a sequence from a single input, like image captioning', ['one-to-sequence', 'one to many', 'one-to-many', 'caption', 'generate', 'music']], ['Sequence-to-sequence: map an input sequence to an output sequence, like translation', ['sequence-to-sequence', 'seq2seq', 'translation', 'many to many', 'many-to-many', 'encoder']], ['Aligned versus unaligned outputs, such as tagging versus translation', ['aligned', 'tagging', 'per step', 'length differ', 'different length', 'speech']]], model: 'It describes the shape of inputs and outputs. Sequence-to-one reads a whole sequence and produces a single result, for example classifying the sentiment of a review or predicting whether a machine will fail from a window of sensor readings. One-to-sequence starts from a single input and produces a sequence, such as generating a caption from an image or music from a seed. Sequence-to-sequence maps an input sequence to an output sequence, as in translation or summarisation, where the lengths can differ and an encoder-decoder design is typical. There is also the aligned version, where the model outputs a label at every step, as in part-of-speech tagging. Knowing the shape tells me which architecture and which loss to use.' },
      { q: 'How do you handle variable-length sequences in a batch?', level: 'easy', points: [['Pad shorter sequences to the same length', ['pad', 'padding', 'same length', 'fill', 'zeros']], ['Use a mask so padded positions are ignored in the loss and attention', ['mask', 'ignore', 'loss', 'padding mask', 'attention']], ['Pack the sequences, or bucket by similar length to waste less compute', ['pack', 'bucket', 'sort', 'similar length', 'efficien']], ['Truncate very long sequences or split into windows', ['truncate', 'window', 'chunk', 'cut', 'max length']]], model: 'Batched tensors need a rectangular shape, so I pad the shorter sequences with a special value up to the length of the longest one in the batch. But padding must not influence the result, so I use a mask: the loss ignores padded positions, and in attention models the padded tokens are masked out. For recurrent networks, packing padded sequences lets the framework skip the padding when running the cell. To waste less computation, I group sequences of similar length into the same batch, called bucketing. Very long sequences are truncated to a maximum length or split into overlapping windows. I also decide whether to pad at the end or the start, because for some recurrent models the last positions matter most.' },
      { q: 'How does a GRU differ from an LSTM, and how do you choose between them?', level: 'medium', points: [['GRU has two gates, update and reset, while LSTM has input, forget and output gates plus a cell state', ['two gates', 'update', 'reset', 'three gates', 'forget', 'cell state', 'input gate']], ['GRU has fewer parameters and trains faster', ['fewer', 'faster', 'simpler', 'lighter', 'parameters']], ['Performance is usually similar', ['similar', 'comparable', 'no clear', 'depends', 'empirical']], ['Try both on validation data; LSTM may suit longer dependencies and more data', ['validation', 'try both', 'longer', 'tune', 'data']]], model: 'Both are gated recurrent units designed to keep gradients flowing across many steps. An LSTM has a separate cell state and three gates, input, forget and output, that control what is written, kept and exposed. A GRU simplifies this: it merges the cell and hidden state and uses just two gates, an update gate that decides how much of the old state to keep, and a reset gate that decides how much of the past to use when computing the new candidate. So a GRU has fewer parameters, trains a bit faster and is easier to fit on small datasets. In published comparisons their accuracy is usually close, so I treat it as a hyperparameter: I try both on a validation set, and start with a GRU when speed or data is limited.' },
      { q: 'What is truncated backpropagation through time, and why is it used?', level: 'medium', points: [['Backpropagation through time unrolls the network over the sequence and backpropagates through every step', ['unroll', 'through time', 'every step', 'bptt', 'backpropagat']], ['For long sequences this is costly in memory and compute and gradients vanish or explode', ['costly', 'memory', 'long sequences', 'vanish', 'explod', 'expensive']], ['Truncated version splits the sequence into chunks and backpropagates only within each chunk', ['truncat', 'chunk', 'segment', 'window', 'limited', 'k steps']], ['Hidden state is carried across chunks, but gradients are cut; gradient clipping helps', ['carry', 'detach', 'cut', 'clip', 'stateful', 'pass the state']]], model: 'To train an RNN, I unroll it across the time steps and backpropagate through all of them, which is called backpropagation through time. For a sequence of thousands of steps that needs a lot of memory, is slow, and makes vanishing or exploding gradients far worse. Truncated BPTT limits this by cutting the sequence into chunks of, say, a hundred steps. I run forward and backward within each chunk, update the weights, and then move on to the next chunk, carrying the hidden state forward but detaching it from the graph so gradients do not flow back across the boundary. The cost is that the network cannot learn dependencies longer than the chunk through gradients. I combine it with gradient clipping to keep updates stable.' },
      { q: 'What are teacher forcing and exposure bias in sequence generation, and how do you mitigate them?', level: 'hard', points: [['Teacher forcing feeds the true previous token during training instead of the model’s own prediction', ['teacher forcing', 'true previous', 'ground truth', 'correct token', 'feed the']], ['It speeds up and stabilises training', ['faster', 'stable', 'stabil', 'converge', 'parallel']], ['At inference the model sees its own predictions, a mismatch called exposure bias', ['exposure bias', 'mismatch', 'own prediction', 'own output', 'distribution shift', 'inference']], ['Errors compound over long outputs', ['compound', 'accumulate', 'drift', 'snowball', 'error propagation']], ['Mitigations: scheduled sampling, beam search, sequence-level training, reinforcement learning', ['scheduled sampling', 'beam', 'sequence-level', 'reinforcement', 'rl', 'minimum risk']]], model: 'With teacher forcing, during training I feed the decoder the correct previous token at every step rather than its own prediction. This makes training faster and more stable, because an early mistake does not derail all later steps, and it allows parallel computation in transformers. The problem is exposure bias: at inference time the model has to consume its own outputs, which it has never seen during training, so one mistake can push it into territory it does not know and errors compound over a long output. Mitigations include scheduled sampling, which gradually replaces some true tokens with the model’s predictions during training, using beam search to explore better sequences, and sequence-level training objectives, including reinforcement learning on a metric. Evaluating with free-running generation is essential.' },
      { q: 'Explain how attention fixed the bottleneck in encoder-decoder RNN models.', level: 'hard', points: [['Plain seq2seq compresses the whole input into one fixed-size vector', ['fixed-size', 'fixed size', 'single vector', 'bottleneck', 'compress', 'context vector']], ['Long inputs lose information, and quality drops with length', ['long', 'lose', 'forget', 'drop', 'degrade']], ['Attention lets the decoder look at all encoder states at each step with learned weights', ['all encoder', 'every encoder', 'look back', 'weights', 'alignment', 'each step', 'softmax']], ['Gives better accuracy on long sequences and interpretable alignments, and led to the transformer', ['long sequences', 'interpret', 'alignment', 'transformer', 'self-attention', 'parallel']]], model: 'In the original encoder-decoder design the encoder reads the entire input and squeezes it into a single fixed-size vector, the final hidden state, which the decoder must use to generate the whole output. That is a severe bottleneck: the longer the input, the more information is lost, and translation quality drops for long sentences. Attention removes the bottleneck. The encoder keeps all its hidden states, and at every decoding step the decoder computes a score between its current state and each encoder state, applies softmax to get weights, and takes the weighted sum as a context vector for that step. So the decoder can look back at the most relevant input words each time. This improved accuracy on long sequences, gave interpretable alignments, and inspired the transformer.' }
    ]
  },

  {
    id: 'ts-transformers', title: 'Transformers for time series', tracks: ['mle', 'ds', 'auto', 'genai'],
    tasks: [
      {
        id: 'tst-mask', title: 'Causal mask',
        prompt: `A forecasting model must not look at the future. Write \`causal_mask(n)\` returning an \`n × n\` matrix (list of lists or array) where entry \`[i][j]\` is \`1\` if position \`i\` may attend to position \`j\` (that is, \`j <= i\`) and \`0\` otherwise.`,
        starter: R`def causal_mask(n):
    pass

print(causal_mask(3))  # [[1, 0, 0], [1, 1, 0], [1, 1, 1]]
`,
        solution: R`def causal_mask(n):
    return [[1 if j <= i else 0 for j in range(n)] for i in range(n)]
`,
        tests: [
          { name: 'Size 3', code: R`assert close(causal_mask(3), [[1, 0, 0], [1, 1, 0], [1, 1, 1]]), 'Expected a lower-triangular matrix of ones'` },
          { name: 'Size 1', code: R`assert close(causal_mask(1), [[1]]), 'A single position attends to itself'` },
          { name: 'No future access', code: R`m = causal_mask(6)
assert all(m[i][j] == 0 for i in range(6) for j in range(i + 1, 6)) and all(m[i][j] == 1 for i in range(6) for j in range(i + 1)), 'Entries above the diagonal must be 0, the rest 1'` }
        ]
      },
      {
        id: 'tst-patch', title: 'Patch a series',
        prompt: `PatchTST-style models split a long series into short patches and treat each patch as a token. Write \`patchify(series, patch_len, stride)\` returning the list of patches (each a list). Drop an incomplete patch at the end.`,
        starter: R`def patchify(series, patch_len, stride):
    pass

print(patchify(list(range(10)), 4, 2))
`,
        solution: R`def patchify(series, patch_len, stride):
    series = list(series)
    return [series[i:i + patch_len] for i in range(0, len(series) - patch_len + 1, stride)]
`,
        tests: [
          { name: 'Overlapping patches', code: R`assert [list(p) for p in patchify(list(range(10)), 4, 2)] == [[0, 1, 2, 3], [2, 3, 4, 5], [4, 5, 6, 7], [6, 7, 8, 9]], 'Stride 2 with length 4 gives four overlapping patches'` },
          { name: 'Non-overlapping, tail dropped', code: R`assert [list(p) for p in patchify(list(range(5)), 2, 2)] == [[0, 1], [2, 3]], 'The incomplete last patch is dropped'` },
          { name: 'Too short', code: R`assert list(patchify([1, 2], 4, 1)) == [], 'A series shorter than one patch gives no patches'` },
          { name: 'Token count', code: R`assert len(patchify(list(range(512)), 16, 8)) == 63, '512 points with patches of 16 and stride 8 give 63 tokens'` }
        ]
      },
      {
        id: 'tst-time', title: 'Cyclical time features',
        prompt: `Hour 23 and hour 0 are neighbours, but as plain numbers they are far apart. Encode them on a circle.

Write \`time_features(hour, weekday)\` returning the list
\`[sin(2π·hour/24), cos(2π·hour/24), sin(2π·weekday/7), cos(2π·weekday/7)]\`.`,
        starter: R`import math

def time_features(hour, weekday):
    pass

print(time_features(6, 0))  # [1.0, ~0, 0.0, 1.0]
`,
        solution: R`import math

def time_features(hour, weekday):
    a, b = 2 * math.pi * hour / 24, 2 * math.pi * weekday / 7
    return [math.sin(a), math.cos(a), math.sin(b), math.cos(b)]
`,
        tests: [
          { name: 'Midnight on day 0', code: R`assert close(time_features(0, 0), [0, 1, 0, 1]), 'Angle 0 gives sin 0 and cos 1'` },
          { name: 'Six in the morning', code: R`assert close(time_features(6, 0), [1, 0, 0, 1], 1e-9), 'A quarter of the day: sin 1, cos 0'` },
          { name: 'Hour 23 is close to hour 0', code: R`import math
a, b, c = time_features(23, 0), time_features(0, 0), time_features(12, 0)
assert math.dist(a, b) < 0.3 < math.dist(c, b), 'On the circle, 23:00 must be near 00:00 and 12:00 far from it'` },
          { name: 'Weekday', code: R`import math
assert close(time_features(0, 3)[2:], [math.sin(6 * math.pi / 7), math.cos(6 * math.pi / 7)]), 'Weekday uses a period of 7'` }
        ]
      }
    ],
    quiz: [
      { q: 'Why split a time series into patches before a transformer?', options: ['To add noise that regularises the model', 'Fewer tokens, cheaper attention, and local shape per token', 'To remove seasonality before attention', 'Transformers only accept fixed-size images'], answer: 1, why: 'A single time step carries little meaning; a patch is like a "word".', level: 'easy' },
      { q: 'What stops a forecasting transformer from seeing the future during training?', options: ['Dropout on the attention weights', 'A causal mask, or an encoder that sees only history', 'Batch norm across the time axis', 'Positional encodings on each token'], answer: 1, why: 'Without it the model simply copies the answer.', level: 'medium' },
      { q: 'A simple linear model beat several transformer forecasters on standard benchmarks. The lesson?', options: ['Transformers never work for time series at all', 'Compare with strong simple baselines; architecture is not evidence', 'Linear models win on every forecasting problem', 'Benchmarks are useless for judging forecasters'], answer: 1, why: 'This result (DLinear) pushed the field toward patching and better evaluation.', level: 'medium' },
      { q: 'What is a time-series foundation model?', options: ['A model trained carefully on one long series', 'A model pre-trained on many series that forecasts new ones zero-shot', 'A database of historical forecasts to look up', 'An ARIMA variant with seasonal terms added'], answer: 1, why: 'Examples include Chronos, TimesFM and Moirai. Evaluate them against your own baselines.', level: 'easy' },
      { q: 'What does a positional encoding give a time-series transformer?', options: ['The class label of the window', 'Where each token sits in time', 'The length of each patch', 'The scale of each window'], answer: 1, why: 'Attention alone is order-blind.', level: 'easy' },
      { q: 'Why encode hour of day with sine and cosine?', options: ['To compress 24 hours into a single number', 'To remove the daily trend from the target', 'To speed up training by scaling to −1 to 1', 'So hour 23 and hour 0 end up as neighbours'], answer: 3, why: 'Time lives on a circle.', level: 'easy' },
      { q: 'A 336-point window is cut into patches of length 16 with stride 8. How many tokens?', options: ['21', '41', '42', '336'], answer: 1, why: '(336 - 16) / 8 + 1 = 41.', level: 'medium' },
      { q: 'Series levels drift between periods. Which technique helps a transformer cope?', options: ['A larger patch vocabulary for new levels', 'Removing positional encodings from inputs', 'Normalising each window, then reversing it on the output', 'A higher learning rate to adapt faster'], answer: 2, why: 'Instance normalisation separates the shape from the level.', level: 'medium' },
      { q: 'Why can a channel-independent model beat a channel-mixing model on a dataset with 321 variables and limited history?', options: ['Shared weights see 321× more sequences and avoid spurious links', 'It adds attention across all 321 variables', 'It has a separate model with more parameters per variable', 'It needs no normalisation of the variables'], answer: 0, why: 'Fewer assumptions mean less overfitting.', level: 'hard' },
      { q: '30 tokens of dimension 32 are flattened and mapped by one linear layer (with bias) to a 48-step forecast. How many parameters does this head have?', options: ['46,080', '46,128', '1,440', '46,176'], answer: 1, why: '(30 × 32) × 48 + 48 = 46,128.', level: 'hard' },
      { q: 'A transformer is 2% better than seasonal naive on average, but worse on 40% of the series. What is the best next step?', options: ['Ship it, because the average is better', 'Discard it, since it loses on many series', 'Analyse by segment, check significance, consider routing', 'Train for more epochs until all series improve'], answer: 2, why: 'Averages hide segments where the model loses.', level: 'hard' },
      { q: 'Validation windows with stride 1 are drawn at random from the same period as the training windows. Why is the score inflated?', options: ['Stride 1 hides the trend, so errors look smaller', 'Random sampling removes the noisy windows from validation', 'Stride 1 forces a causal mask that inflates the score', 'Neighbouring windows share almost all values, so validation copies training'], answer: 3, why: 'Split by time and leave a gap.', level: 'hard' },
      { q: 'In a patch-based time-series transformer, what is one token?', options: ['One data point with its timestamp', 'Consecutive points embedded as one vector', 'The whole series, embedded once', 'One variable across the whole window'], answer: 1, why: 'Patching groups points, for example 16 at a time, into a single token.', level: 'easy' },
      { q: 'What does a causal mask prevent?', options: ['Overfitting on long series', 'Attention to missing values', 'Attention to later positions', 'Attention to earlier positions'], answer: 2, why: 'It allows attention only to the current and earlier positions.', level: 'easy' },
      { q: 'What is a "known future" input in forecasting?', options: ['The target value for tomorrow', 'A value known for the horizon, such as the calendar', 'Any feature with no missing values', 'The model’s own previous prediction'], answer: 1, why: 'Such inputs are legitimately available for the period being forecast.', level: 'easy' },
      { q: 'Which simple baseline should every forecaster be compared with?', options: ['A random guess', 'The largest available transformer', 'The test-set mean', 'Seasonal naive, such as the same hour last week'], answer: 3, why: 'Strong simple baselines show whether the complex model adds anything.', level: 'easy' },
      { q: 'What does channel independence mean?', options: ['Each variable is processed as its own series with shared weights', 'Each variable gets its own separate model', 'Variables are mixed in every layer', 'Only one variable is used'], answer: 0, why: 'The same model reads each variable separately, which often reduces overfitting.', level: 'easy' },
      { q: 'Which task can a time-series transformer’s reconstruction or forecast error be used for?', options: ['Tokenisation', 'Anomaly detection', 'Data labelling', 'Unit conversion'], answer: 1, why: 'A large error compared with normal behaviour flags a possible anomaly.', level: 'easy' },
      { q: 'A window of 720 points is cut into non-overlapping patches of 24. How many tokens?', options: ['24', '720', '30', '29'], answer: 2, why: '720 / 24 = 30.', level: 'medium' },
      { q: 'Hour 12 is encoded as (sin, cos) of 2π × hour / 24. What pair do you get?', options: ['(0, −1)', '(1, 0)', '(0, 1)', '(−1, 0)'], answer: 0, why: 'The angle is π, where sine is 0 and cosine is −1.', level: 'medium' },
      { q: 'A window has mean 50 and standard deviation 5. The model predicts −0.4 in normalised units. What is the forecast after reversing instance normalisation?', options: ['49.6', '48', '50.4', '46'], answer: 1, why: '−0.4 × 5 + 50 = 48.', level: 'medium' },
      { q: 'Seasonal naive scores MAE 20 and a transformer scores 15. What is the transformer’s skill score?', options: ['0.75', '5', '0.33', '0.25'], answer: 3, why: '1 − 15 / 20 = 0.25.', level: 'medium' },
      { q: 'You need forecast intervals, not just one number, for staffing decisions. Which output design fits?', options: ['Predict several quantiles with a pinball (quantile) loss', 'Predict the mean with MSE only', 'Round the forecast', 'Use a larger patch'], answer: 0, why: 'Quantile outputs give, for example, a 10th to 90th percentile band.', level: 'medium' },
      { q: 'A 10-million-parameter model is stored in float16. How large is it?', options: ['10 MB', '40 MB', '20 MB', '5 MB'], answer: 2, why: '2 bytes per weight × 10 million = 20 MB.', level: 'medium' },
      { q: 'A window of 512 with patch 16 and stride 8. How many tokens, and how many attention scores per head per layer?', options: ['32 tokens, 1,024 scores', '64 tokens, 4,096 scores', '63 tokens, 3,969 scores', '62 tokens, 3,844 scores'], answer: 2, why: 'floor((512 − 16) / 8) + 1 = 63, and 63² = 3,969.', level: 'hard' },
      { q: 'A transformer is trained on windows normalised together with their target values. Validation looks excellent, live forecasts are poor. Why?', options: ['The target’s mean and spread leaked into the inputs', 'The model is too small for the live data', 'Live windows are not normalised at all', 'Normalisation hides the level from the model'], answer: 0, why: 'Statistics must come from the input window only, which is all that exists at prediction time.', level: 'hard' },
      { q: 'Attention over a 1,024-step context is too slow. Which change cuts the attention cost by about 64 times?', options: ['Halving the model width', 'Patching with patch length and stride 8', 'Doubling the batch size', 'Using int8 weights'], answer: 1, why: '128 tokens instead of 1,024 gives 128² instead of 1,024², a 64-fold reduction.', level: 'hard' },
      { q: 'A forecaster uses a temperature feature. In training it used actual measured temperatures; live it gets the weather forecast. What should you expect and do?', options: ['No difference, since temperature is temperature', 'Remove all weather features from the model', 'Live accuracy drops; train or validate on archived forecasts', 'Use tomorrow’s measured temperature live'], answer: 2, why: 'Training on perfect inputs that are only forecasts at serving time overstates accuracy.', level: 'hard' },
      { q: 'A pre-trained forecasting model is used zero-shot on your series and beats your baseline on average. What check matters most before adopting it?', options: ['Its parameter count, compared with your baseline', 'Whether pre-training overlaps your test period, and per-series results', 'Its patch length, compared with your data frequency', 'Whether it uses a causal mask during inference'], answer: 1, why: 'Overlap with pre-training data inflates zero-shot scores, and averages hide series where it fails.', level: 'hard' },
      { q: 'Two forecasters differ by 1% in MAE. Which evidence best supports choosing the more complex one?', options: ['One run on one split with a clear 1% gain', 'Its lower training loss on the full dataset', 'A consistent gain across seeds, rolling splits and most series', 'Its newer architecture and larger capacity'], answer: 2, why: 'Small gains need repeated, per-series evidence and must justify the cost of serving.', level: 'hard' }
    ],
    interview: [
      { q: 'How do you adapt a transformer to time-series forecasting?', level: 'hard', points: [['Tokenise: patches or time steps embedded as vectors', ['patch', 'token', 'embed']], ['Positional and time features', ['position', 'time feature', 'calendar', 'timestamp']], ['Prevent look-ahead: causal mask or encoder on history only', ['causal', 'mask', 'look-ahead', 'future', 'history']], ['Normalise each series (for example per-window)', ['normali', 'scal', 'instance']], ['Output the whole horizon or autoregress; compare with baselines', ['horizon', 'autoregress', 'baseline', 'direct']]], model: 'First I decide what a token is. Single time steps carry little information and make sequences long, so I group consecutive points into patches and embed each patch as one token, as in PatchTST. I add positional encodings and, where useful, calendar features encoded cyclically. To avoid leaking the future I either use an encoder that sees only the history window and predicts the full horizon directly, or a decoder with a causal mask. I normalise each input window, because scale and level shift over time. I train across many related series, and I always benchmark against seasonal-naive, a linear model and gradient-boosted trees.' },
      { q: 'What are the weaknesses of transformers for time series?', level: 'medium', points: [['Need a lot of data; overfit small datasets', ['data', 'overfit']], ['Quadratic cost with sequence length', ['quadratic', 'cost', 'memory', 'long sequence']], ['Attention is permutation-invariant: order must be injected', ['order', 'permutation', 'position']], ['Often not better than simple baselines', ['baseline', 'linear', 'simple']], ['Distribution shift and non-stationarity', ['shift', 'stationar', 'drift']]], model: 'They are data-hungry and overfit when there are few series or a short history. Self-attention costs grow quadratically with sequence length, which matters for high-frequency sensor data, although patching and sparse attention help. Attention has no built-in notion of order, which is the essence of a time series, so everything depends on positional information. Several studies showed that simple linear models match or beat complex transformer forecasters on common benchmarks. And real series are non-stationary, so a model trained on one regime can fail when the level or behaviour shifts. I use them when there is enough data and I can show a gain over simple baselines.' },
      { q: 'How would you detect anomalies in multivariate sensor data?', level: 'hard', points: [['Define what an anomaly is, with domain experts', ['define', 'domain', 'expert', 'what counts']], ['Baselines: thresholds and statistics per signal', ['threshold', 'statistic', 'z-score', 'baseline', 'rule']], ['Model-based: forecast or reconstruct and score the residual', ['residual', 'reconstruct', 'forecast', 'autoencoder', 'prediction error']], ['Few labels: evaluate carefully, precision and recall on events', ['label', 'precision', 'recall', 'evaluat']], ['Deployment: thresholds, false-alarm rate, drift', ['false alarm', 'false positive', 'drift', 'deploy', 'alert']]], model: 'I start by agreeing with domain experts what counts as an anomaly and what it costs to miss one or raise a false alarm. Simple per-signal checks, such as range limits and rolling z-scores, catch a lot and are easy to explain. For subtler, multivariate behaviour I train a model on normal data to forecast the next values or reconstruct the window, for example an autoencoder, an LSTM or a transformer, and use the residual as an anomaly score. Labels are scarce, so I evaluate on known events with event-level precision and recall, and review top-scoring windows with experts. In deployment I set thresholds to meet a false-alarm budget, smooth the score to avoid flicker, and monitor for drift.' },
      { q: 'What are the lookback window and the forecast horizon?', level: 'easy', points: [['Lookback window is the amount of recent history given to the model as input', ['lookback', 'look-back', 'history', 'input window', 'context length', 'past']], ['Horizon is how many future steps are predicted', ['horizon', 'future', 'steps ahead', 'predict', 'ahead']], ['Longer horizons are harder and uncertainty grows', ['harder', 'uncertain', 'error grows', 'accumulate', 'difficult']], ['Choose them from the use case and data; test different lookbacks', ['use case', 'decision', 'tune', 'seasonal', 'validation', 'cover']]], model: 'The lookback window, sometimes called context length, is how much recent history the model receives as input, for example the last five hundred and twelve hours. The forecast horizon is how many steps into the future it must predict, such as the next ninety-six hours. The horizon comes from the decision being supported, for example how far ahead a planner needs to order stock. The lookback should be long enough to cover the important patterns, like at least a full weekly or daily cycle, but a very long window adds noise and cost. Longer horizons are harder, because uncertainty grows with distance. I choose both with validation experiments and evaluate error separately for near and far steps.' },
      { q: 'What is the difference between a point forecast and a probabilistic forecast?', level: 'easy', points: [['Point forecast gives a single value for each future step', ['single value', 'one number', 'point', 'single']], ['Probabilistic forecast gives a distribution or quantiles', ['distribution', 'quantile', 'interval', 'range', 'percentile']], ['Needed when decisions depend on risk, such as stock levels or energy capacity', ['risk', 'decision', 'safety stock', 'capacity', 'uncertain', 'inventory']], ['Trained with quantile or pinball loss, or by predicting distribution parameters', ['quantile loss', 'pinball', 'parameters', 'gaussian', 'negative log', 'likelihood']]], model: 'A point forecast gives one number per future step, usually the mean or median. A probabilistic forecast describes the uncertainty, either as a full distribution or as several quantiles, for example the tenth, fiftieth and ninetieth percentile. That matters whenever the decision depends on risk. A retailer deciding how much stock to hold needs the upper quantile, not just the average, and a grid operator needs to know how bad the peak could be. Models produce this in two main ways: by training with a quantile or pinball loss at each target quantile, or by predicting the parameters of a distribution, such as a mean and variance, and minimising the negative log-likelihood. I then check that the intervals have the right coverage.' },
      { q: 'What is patching in time-series transformers, and why is it useful?', level: 'easy', points: [['Split the series into short segments called patches and treat each patch as a token', ['patch', 'segment', 'chunk', 'token', 'subseries']], ['Shortens the sequence, so attention costs less and a longer lookback fits', ['shorter', 'fewer tokens', 'cost', 'quadratic', 'longer lookback', 'efficien']], ['Each token carries local context, which is more meaningful than a single point', ['local', 'semantic', 'context', 'information', 'meaningful', 'neighbour']], ['PatchTST is an example, often with channel independence', ['patchtst', 'channel independen', 'example']]], model: 'In a time-series transformer, a single time step carries very little information, and using each one as a token makes the sequence long and attention expensive. Patching groups consecutive points, for instance sixteen steps at a time, into a patch, and each patch is embedded as one token. This cuts the number of tokens by the patch length, so the quadratic attention cost drops and I can afford a much longer lookback window. It also gives each token local context, like a short shape or trend, which is more meaningful to relate with other tokens than a lone number. PatchTST is the well-known example, and it combines patching with channel independence, where each variable is treated as its own univariate series.' },
      { q: 'What is channel independence versus channel mixing in multivariate time-series models?', level: 'medium', points: [['Channel independence processes each variable separately with shared weights', ['independen', 'separately', 'each variable', 'shared weights', 'univariate', 'each channel']], ['Channel mixing models interactions between variables in the model', ['mixing', 'mix', 'interaction', 'cross-variable', 'cross-channel', 'dependenc']], ['Independence is robust, simple and often performs well, with fewer parameters', ['robust', 'simple', 'overfit', 'fewer', 'less', 'strong baseline']], ['Mixing helps when variables are strongly related, such as physical sensors', ['related', 'sensor', 'correlat', 'physical', 'lead', 'lag']]], model: 'In a multivariate dataset there are several channels, for example temperature, pressure and vibration. Channel independence treats each channel as a separate univariate series, passes it through the same shared model weights, and never lets the channels interact. Channel mixing lets the model see the relationships between channels, for instance through attention across variables or by embedding all variables at each time step into one token. Surprisingly, channel independence is often a strong baseline: it has fewer parameters, overfits less, and is robust when variables have different behaviours. Mixing earns its place when the variables genuinely drive each other, as in physical systems where one sensor leads another. I compare both on validation data, and sometimes use a hybrid.' },
      { q: 'How do you include known future covariates such as calendar features, prices or promotions in a transformer forecaster?', level: 'medium', points: [['Distinguish past-only covariates from known-future covariates', ['known future', 'known-future', 'past only', 'past-only', 'future', 'observed']], ['Embed calendar and promotion inputs and give them to the model over the horizon', ['embed', 'calendar', 'promotion', 'price', 'horizon', 'holiday']], ['Combine them with the target through concatenation, projection or a decoder or cross-attention', ['concatenat', 'project', 'decoder', 'cross-attention', 'cross attention', 'combine', 'add']], ['Static features describe each series; avoid leaking unknowable future values', ['static', 'series id', 'leak', 'unknown', 'not known', 'availab']]], model: 'First I classify each input. Past-only covariates, such as observed temperature, are only known up to the forecast origin. Known-future covariates, such as the calendar, public holidays, planned promotions or published prices, are available for the whole horizon. Static features, such as store type or product category, describe the series itself. I embed the categorical ones and project the numerical ones to the model dimension. The past inputs go into the encoder along with the target history, and the known-future covariates for the horizon are fed to the decoder or attended to by cross-attention, so the model can tie future events to forecasts. The key check is that I never give the model something not really known at forecast time.' },
      { q: 'When might you use a pretrained time-series foundation model, and what are its limits?', level: 'medium', points: [['Zero-shot or few-shot forecasting without training on the target data', ['zero-shot', 'zero shot', 'few-shot', 'no training', 'out of the box', 'pretrained']], ['Useful with little history, many different series, or for quick baselines', ['little history', 'cold start', 'quick', 'baseline', 'many series', 'small data']], ['Limits: domain mismatch, covariates support and cost', ['domain', 'mismatch', 'covariate', 'cost', 'latency', 'size', 'limited']], ['Compare against a tuned simple model and fine-tune if needed', ['compare', 'tuned', 'baseline', 'fine-tune', 'fine tune', 'benchmark', 'evaluate']]], model: 'A time-series foundation model is pretrained on a very large and varied collection of series, so it can forecast a new series zero-shot, with no training on my data. I would consider one when I have little history per series, many different series to cover, or I need a strong baseline quickly without building a pipeline. The limitations are that its pretraining data may not resemble my domain, support for extra covariates and special events is often limited, and inference can be heavier than a small specialist model. So I never assume it wins. I benchmark it on a time-based validation set against a seasonal naive baseline and a tuned gradient-boosted or classical model, and I fine-tune it if I have enough domain data.' },
      { q: 'How do you evaluate a probabilistic forecast?', level: 'hard', points: [['Pinball or quantile loss measures accuracy of each quantile', ['pinball', 'quantile loss', 'quantile', 'weighted']], ['CRPS scores the whole predictive distribution', ['crps', 'continuous ranked', 'distribution', 'proper scoring']], ['Coverage: the share of actuals inside the interval should match the nominal level', ['coverage', 'nominal', 'inside', 'interval', 'calibrat', '80 percent', '90 percent']], ['Also look at sharpness, the interval width, and compare across horizons and segments', ['sharpness', 'width', 'narrow', 'wide', 'horizon', 'segment']]], model: 'A single error number is not enough, because I want both accurate and honest uncertainty. For individual quantiles I use pinball loss, which penalises over- and under-prediction asymmetrically according to the quantile level. To score the whole predictive distribution I use CRPS, a proper scoring rule that rewards forecasts that are both well-centred and appropriately spread. I also check calibration directly through coverage: a ninety percent interval should contain the actual value about ninety percent of the time, and if it contains only seventy percent the model is overconfident. Calibration alone is not enough, since a very wide interval is always calibrated, so I also look at sharpness, meaning how narrow the intervals are. I break these down by horizon and by segment.' }
    ]
  }
];
