=== sensors ===
# What interviewers check

Automotive and robotics teams (driver assistance, parking, in-cabin) expect you to know what each sensor measures, the physics behind it, where it fails and why sensors are combined. Good answers carry numbers: how far, how fast, how fine. Most questions reduce to a few formulas you should be able to use without notes.

# The four sensors

Each sensor rests on different physics. A **camera** is passive: it records light from the scene, so it sees colour and texture but no direct range, and it suffers at night, in glare and in fog. **Radar** sends radio waves around 77 GHz and measures range, radial speed and angle; it works in rain and fog but resolves angle poorly. **Lidar** times laser pulses to build a precise 3-D point cloud, at higher cost and with losses in heavy rain and fog. **Ultrasonic** sensors time pulses of sound; they are cheap and precise over a few metres, which is why they serve parking.

| Sensor | Measures | Strong at | Weak at | Typical range |
| --- | --- | --- | --- | --- |
| Camera | Colour image | Classification, lanes, signs, texture | Depth, night, glare, fog | Up to about 150 m |
| Radar | Range, radial speed, angle | Speed, bad weather, long range | Angular resolution, stationary clutter | 0.2 to 250 m |
| Lidar | 3-D point cloud | Precise shape and distance | Cost, heavy rain and fog | Up to about 200 m |
| Ultrasonic | Distance | Very short range, low cost | Range, speed, wind | 0.2 to 5 m |

# Explore the scene

Switch sensors on and off, change the weather and move the lead car. See which objects each sensor still detects.

[[demo:sensors]]

# Key formulas

- **Time of flight:** `distance = speed × time / 2`. Sound is about 343 m/s (roughly 331 + 0.6 × T in °C); light and radio are 3 × 10⁸ m/s, so a lidar echo from 30 m takes 200 ns.
- **Radar Doppler:** `v = f_doppler × c / (2 × f_carrier)`. At 77 GHz, 1 m/s is about 513 Hz. Only the radial part of the motion is seen.
- **Range resolution:** `c / (2 × bandwidth)`. 1 GHz resolves 15 cm and 4 GHz 3.75 cm.
- **Angular resolution:** roughly wavelength / aperture; the cross-range width of a cell is `range × angle`.
- **Camera depth from size:** `distance = f × real height / pixel height`.

## Worked example: one radar target

A 77 GHz FMCW radar sweeps 1 GHz in 50 µs, a slope of 2 × 10¹³ Hz/s. A car gives a 4 MHz beat tone, so its range is `c × f_b / (2 × slope)` = 3e8 × 4e6 / 4e13 = **30 m**. Its Doppler shift is 5,133 Hz, so it closes at about **10 m/s**. It sits 2° off the boresight; a 2° beam is 30 × 0.035 ≈ 1 m wide there, so a neighbouring car 3.5 m away is separable. At 100 m the same two cars are only 2° apart and may merge into one detection.

# Radar signal chain

An FMCW radar transmits chirps whose frequency rises steadily. Mixing the echo with the transmitted chirp gives a beat frequency proportional to range; an FFT over the samples of one chirp gives range bins and an FFT across chirps gives Doppler. **CFAR** then keeps the cells of this range-Doppler map that stand out from the local noise, phase differences across antennas give each detection’s angle, and the detections are clustered and tracked. Chirp timing limits the speeds you can measure: with 50 µs chirps the maximum unambiguous speed is about λ / (4 Tc) ≈ 19.5 m/s, and 128 chirps give about 0.3 m/s resolution.

# Coordinate frames and calibration

Every sensor reports in its own frame. Convert to the vehicle frame (x forward, y left) with the sensor’s mounting position and rotation, the **extrinsic calibration**. Errors have signatures: an offset that grows with range is a rotation, an offset that stays constant is a translation, and an object that trails behind fast traffic is a timestamp problem.

## Worked example: a yaw error

Reflectors straight ahead at 10, 30 and 50 m are reported 0.26, 0.79 and 1.31 m to the side. The ratio is a constant 0.026, so the radar is rotated by atan(0.026) ≈ **1.5°**. At 100 m that error would put a car 2.6 m sideways, in the wrong lane. A constant 0.4 m at every range would instead point to a wrong lateral mounting offset.

# Sensor health

Real systems monitor blockage (mud, ice), misalignment and interference. Blockage detection is commonly a classifier on windowed statistics such as detection count, signal strength and maximum range, compared with what the speed and scene lead you to expect; an empty desert road also has few detections. Radar also produces **ghosts** from multipath, for example a reflection off a guard rail that appears at about twice the distance, and strong stationary returns from bridges and signs, which is why emergency braking needs a confirmed track and camera evidence.

# From sensors to decisions

At 20 m/s with 8 m/s² of braking, stopping takes 25 m, and every 0.1 s of latency adds 2 m. Monocular range error grows quickly with distance: with f = 1,000 and a 1.5 m car, one pixel is about 1.7 m of error at 50 m and 7 m at 100 m. This is why radar supplies range and closing speed, the camera supplies class and lane, and both feed the fusion and tracking stages described in the Kalman and fusion topics. LiDAR point clouds are covered in depth in the 3D perception topics.

# Common mistakes

- Forgetting to halve the round-trip time, so every distance doubles.
- Passing degrees to `sin` and `cos`, which expect radians.
- Using a fixed speed of sound in cold or hot weather.
- Stamping data on arrival instead of at measurement: 80 ms at 20 m/s is 1.6 m.
- Treating a radar’s radial speed as the full speed of a crossing object.

# Check yourself

- What range resolution does 1.5 GHz of bandwidth give? *3e8 / 3e9 = 0.1 m.*
- Why does radar keep working in fog? *Millimetre waves are barely scattered by small water droplets, unlike light.*
- An ultrasonic echo returns after 0.02 s at 343 m/s. How far is the object? *343 × 0.02 / 2 = 3.43 m.*

=== kalman ===
# What interviewers check

The Kalman filter is the standard tool for tracking, fusion and short-term forecasting. You should be able to explain it without equations, compute one cycle at the whiteboard, write the matrix form, and discuss what goes wrong when the noise settings are off. Forecasting roles also ask how to tune, adapt and extend it.

# The idea

A sensor never tells you the exact state of the world. The filter keeps two things: an **estimate** of the state, such as position and velocity, and its **uncertainty**, a covariance matrix P. It repeats two steps:

1. **Predict.** Move the state forward with a motion model. Uncertainty grows, because the model is imperfect.
2. **Update.** Compare the predicted measurement with the real one and correct the state. Uncertainty shrinks.

The **Kalman gain** decides how far to move towards the measurement. In one dimension it is K = P / (P + R): close to 1 when the prediction is uncertain, close to 0 when the sensor is noisy.

Worked example: P = 4, R = 1, estimate 10, measurement 12. K = 4 / 5 = 0.8, so the new estimate is 10 + 0.8 × 2 = **11.6** and the new variance is (1 − 0.8) × 4 = **0.8**. If the next prediction adds Q = 0.2, P becomes 1.0 and the next gain is 0.5.

# Try it

Change the radar and camera noise and watch the fused estimate.

[[demo:kalman]]

# The equations

```python
# predict
x = F @ x
P = F @ P @ F.T + Q
# update
y = z - H @ x                  # innovation
S = H @ P @ H.T + R            # its predicted covariance
K = P @ H.T @ np.linalg.inv(S)
x = x + K @ y
P = (I - K @ H) @ P
```

- `F` motion model, `H` measurement model.
- `Q` process noise: how wrong the model can be. `R` measurement noise: how noisy the sensor is.

For a constant-velocity state [position, velocity], F = [[1, dt], [0, 1]]. Predicting from P = identity with dt = 0.5 gives P = [[1.25, 0.5], [0.5, 1]]: position uncertainty grows, and position and velocity errors become **correlated**. That correlation is why a position-only sensor still corrects the velocity.

# Fusing sensors

Run one update per measurement, in time order, each with its own H and R. Two independent measurements combine by inverse-variance weighting: a radar at 50.0 m (variance 0.25) and a camera at 51.0 m (variance 1.0) fuse to 50.2 m with variance 0.2, more certain than either.

# Non-linear cases

- **EKF:** linearise with Jacobians each cycle. For radar range r = √(x² + y²) at (3, 4), r = 5 and H = [0.6, 0.8].
- **UKF:** propagate sigma points; better for strong non-linearity.
- **Particle filter:** for multi-modal problems.

# Gating and consistency

The innovation y and its covariance S tell you whether a measurement fits. The squared Mahalanobis distance yᵀ S⁻¹ y is compared with a chi-square threshold (3.84 for one dimension, 5.99 for two, at 95%) to **gate** detections before association. Averaged over time, this normalised innovation squared (NIS) should be close to the measurement dimension. Much larger means the filter is overconfident; innovations that are consistently one sign mean a bias, which more Q will hide but not fix.

# Tuning the process noise

Start R from data: measure sensor errors against a reference. Q is harder, because it describes what the model ignores. For a constant-velocity model with white acceleration of variance σa² held over each step,

Q = σa² × [[dt⁴/4, dt³/2], [dt³/2, dt²]].

Worked example: dt = 0.1 s and σa = 2 m/s² give Q = [[0.0001, 0.002], [0.002, 0.04]]. A common starting value for σa is between half and the full maximum acceleration you expect. Then tune with data: check NIS consistency, or, for forecasting, grid-search σa and R on **validation** sequences and keep the setting with the lowest ADE or FDE.

Too small a Q makes the filter smooth but late: it lags a braking car and its covariance shrinks until it ignores measurements. Too large a Q makes it follow the sensor noise.

# Adaptive and sensor-modulated noise

A fixed Q is a compromise between steady motion and manoeuvres. Adaptive schemes change it online:

- **Innovation-based:** raise Q when recent NIS is too high. Gate first, or clutter will inflate Q.
- **Interacting multiple models:** run, for example, a constant-velocity and a turning model in parallel and weight them by how well each explains the measurements.
- **Sensor-modulated:** scale Q with an external cue that predicts manoeuvres, such as a steering angle, brake signal, IMU reading or rotor-speed change: Qₜ = Q₀ × (1 + β uₜ), with uₜ normalised to [0, 1].

Worked example: P = 1, R = 1, Q₀ = 0.5 and β = 4. With no cue the predicted P is 1.5 and K = 0.60; with a full cue Q = 2.5, P = 3.5 and K ≈ 0.78, so the filter follows the target faster exactly when a manoeuvre is likely. Before building this, check that the cue correlates with the target’s acceleration, ideally ahead of it. A cue with no correlation only adds noise, whatever β is.

# A learned residual on a Kalman prior

A tuned Kalman forecast is a strong baseline but misses manoeuvres; a network can learn them but wastes data relearning inertia. **Residual learning** uses the Kalman forecast as a prior and trains the network to predict only a correction, as per-step offsets or an integrated acceleration. With the output layer initialised to zero, the untrained model equals the Kalman forecast.

Worked example: the prior forecasts 105, 110, 115, 120 for an accelerating target whose truth is 106, 114, 125, 137 (ADE 8, FDE 17). A predicted acceleration of 2 px per step², added as ½ak², corrects this to 106, 114, 124, 136, with ADE 0.5 and FDE 1. To claim a gain, compare the Kalman filter alone, the same network without the prior, and the combination, on the same sequence split and seeds, overall and on manoeuvres.

# Common mistakes

- Forgetting Q in the predict step, so the filter becomes overconfident and stops listening.
- Timestamps in milliseconds used as seconds: a 20 m/s car jumps 1,000 m in one prediction.
- The innovation computed as prediction minus measurement, so the estimate runs away.
- Angles not wrapped: 179° against −179° is a 2° innovation, not 358°.
- Tuning Q by how smooth the plot looks, or on the test set.
- Claiming a learned residual helps without the network-alone ablation.

# Check yourself

- P = 3 and R = 1. What is K, and where does an estimate of 10 move after a measurement of 14? *K = 0.75, so to 13.*
- What should the average NIS be for a consistent filter with a 2D measurement? *About 2.*
- What is the velocity entry of Q for σa = 2 m/s² and dt = 0.2 s? *4 × 0.04 = 0.16.*

=== fusion-arch ===
# What interviewers check

Beyond the filter itself, interviewers want to know that you understand the whole system: where to fuse, how measurements are brought into one frame and one instant, how detections are associated with tracks, how much to trust each sensor and what happens when sensors disagree or fail. Expect follow-ups that change a constraint, such as "the supplier only gives you object lists" or "the camera is blinded".

# Why fuse

Each sensor sees part of the truth. A camera knows that an object is a pedestrian but is vague about its distance; a radar knows it is 23.4 m away and closing at 1.2 m/s but not what it is. Fusion gives **complementarity** (each supplies what the other lacks), **redundancy** (one covers a failure of the other), **accuracy** and **coverage**. Its statistical heart is simple: if two sensors with independent errors miss an object 10% and 5% of the time, both miss it only 0.5% of the time.

# Where to fuse

| Level | What is combined | Advantage | Cost |
| --- | --- | --- | --- |
| Early | Raw data (pixels, points, radar cubes) | Most information | Tight calibration and sync, heavy compute |
| Mid | Learned features, often in bird’s-eye view | Strong accuracy | Trained end to end, harder to validate |
| Late | Object lists per sensor | Modular, robust to a failed sensor | Information lost before fusion |

Bandwidth makes the difference concrete: a 1080p colour camera at 30 Hz produces about 187 MB/s, while an object list of 32 objects at 20 Hz is about 41 kB/s. Supplier interfaces often decide the architecture: if you receive only object lists, late fusion is the only option. Modern mid-level networks lift camera features into a bird’s-eye-view grid and merge them with lidar or radar features there; the BEV fusion and occupancy-grid topics cover that design in depth.

# Preconditions for any fusion

- **Space:** extrinsic calibration puts every sensor in the vehicle frame. A 1° yaw error is 1.7 m sideways at 100 m.
- **Time:** stamp each measurement at capture, then predict or interpolate to a common time. At 30 m/s, 50 ms is 1.5 m. Account for ego motion too: a static sign appears to approach at your own speed and to swing sideways when you turn.
- **Uncertainty:** each sensor needs an honest variance for each quantity it reports.

## Worked example: inverse-variance fusion

Radar reads 50.0 m (variance 0.09) and the camera 52.0 m (variance 4). The fused range is `a + σa² / (σa² + σb²) × (b − a)` = 50.0 + 0.09 / 4.09 × 2.0 ≈ **50.04 m**, with variance about 0.088, a little better than the radar alone. For lateral position the roles swap: camera variance 0.04 against radar 2.25 puts the fused value within 1 cm of the camera’s. If the camera’s range variance is wrongly configured as 0.09, the filter averages the two and the fused car sits 1.5 m too far away; this is a common real bug.

# The tracking loop

1. **Predict** every track to the measurement time.
2. **Gate:** ignore detections too far from a track, ideally by Mahalanobis distance, which scales the gap by the uncertainty. An innovation of 2 m with σ = 0.5 m is 4σ away and fails a 3σ gate.
3. **Associate:** greedy nearest neighbour, or the **Hungarian algorithm** for the cheapest one-to-one assignment.
4. **Update** matched tracks with a Kalman filter.
5. **Manage tracks:** tentative, then confirmed after M hits in N cycles, coasting with growing uncertainty, deleted after too many misses.

## Worked example: why greedy fails

Costs T1–D1 = 1, T1–D2 = 2, T2–D1 = 2 and T2–D2 = 10. Greedy takes T1–D1 first and is left with T2–D2, a total of 11; with a gate at 5 it cannot match T2 at all and starts a false track from D2. The Hungarian algorithm picks T1–D2 and T2–D1 for a total of 4.

# When sensors disagree

First rule out systematic errors: calibration, timing and field of view. A sensor cannot confirm what it cannot see. Then weight each sensor per quantity, radar for range and speed and camera for class and lateral position, and keep an **existence probability** per object. In log-odds, each confirming detection adds evidence, a miss inside a sensor’s view subtracts some, and a miss outside it changes nothing. Sensor health feeds the weights: a camera blinded by low sun should count less, and the function may need to degrade gracefully. Never fuse correlated estimates as if independent; the result is overconfident.

# Evaluation and safety

Evaluate against reference data over recorded drives and simulation, stratified by distance, class, weather and light. Report detection precision and recall, position and speed errors of matched objects, ID switches and latency. MOTA summarises the counts as `1 − (FN + FP + IDSW) / GT`; for 1,000 objects with 80 misses, 50 false objects and 10 switches it is 0.86, but it hides where the misses are. The safety vocabulary to know: ASIL levels (ISO 26262), SOTIF for performance limits, redundancy, plausibility checks and graceful degradation.

# Common mistakes

- Stamping data on arrival rather than at capture.
- Reusing one detection for two tracks, or two overlapping sensors creating duplicate objects.
- Gates that are too wide, admitting clutter, or too narrow, losing manoeuvring targets.
- Wrong or default noise values, so a poor sensor is trusted like a good one.
- Ignoring ego motion, so static objects appear to move.

# Check yourself

- Radar 39.9 m with variance 0.09, camera 42.0 m with variance 9: fused range? *About 39.92 m.*
- Why can late fusion lose objects early fusion would find? *Each sensor discards weak evidence before fusion, so two weak detections that would confirm each other never meet.*
- Two tracks swap IDs where cars cross. What helps? *Adding velocity and appearance to the association cost.*
