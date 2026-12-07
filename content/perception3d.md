=== point-clouds ===
# What interviewers check

Perception, robotics and autonomous-driving roles expect you to handle 3D data without hand-waving: how a LiDAR measures, how points move between frames, how to find obstacles with and without deep learning, and how 3D detectors are scored.

# How a LiDAR sees

A LiDAR fires laser pulses and times their return. Half the round-trip time multiplied by the speed of light is the **range**; the beam’s known direction turns range into an x, y, z point. A spinning sensor sweeps the full circle about 10 times a second and returns a **point cloud**: an unordered set of points, each with coordinates, usually an **intensity** and a **timestamp**.

Three properties shape everything that follows:

- **Sparse with distance.** Beams are a fixed angle apart, so the gap between points grows with range. With 0.2-degree spacing the gap is about 3.5 cm at 10 m and 35 cm at 100 m.
- **Unordered and variable.** The number of points changes every sweep and their order means nothing.
- **Captured over time.** A sweep takes about 0.1 s; at 20 m/s the car moves 2 m during it.

# Frames and transforms

Every sensor reports in its own frame. To fuse or track, move everything into the **vehicle frame** with the sensor’s **extrinsic calibration**: a rotation R and translation t, packed into a 4 by 4 homogeneous matrix. Append a 1 to each point and one matrix product does the job; chaining frames is multiplying matrices.

Worked example: a LiDAR mounted 1.5 m forward and 1.8 m up, rotated 90 degrees about z. The point (10, 0, 0) rotates to (0, 10, 0) and shifts to **(1.5, 10, 1.8)**. Angular calibration errors grow with range: half a degree is about 0.5 m at 60 m.

**Motion compensation** uses each point’s timestamp and the vehicle pose at that moment to bring the whole sweep to one reference time.

# A classic pipeline

1. Motion-compensate and transform to the vehicle frame; crop a region of interest.
2. **Voxel downsample**: keep the centroid of the points in each small cube (use floor for voxel indices, so −0.1 m lands in voxel −1).
3. Remove outliers such as rain and spray (too few neighbours).
4. **Remove the ground**: RANSAC plane fit, or local height minima for slopes.
5. **Euclidean clustering**: points within a radius are connected, transitively. Grow the radius with range, because far objects are sparser.
6. Fit a box per cluster and pass it to a tracker.

It needs no training data and catches any solid object, but it cannot tell a car from a hedge.

# Learning on points

| Representation | Idea | Trade-off |
| --- | --- | --- |
| Points (PointNet, PointNet++) | Shared network per point, symmetric pooling | Exact geometry, slow neighbour search |
| Voxels | Sparse 3D convolutions | Accurate, heavier |
| Pillars | Vertical columns → 2D pseudo-image | Very fast, less vertical detail |
| Range image | Beam × azimuth grid | Dense and compact, size varies with distance |

Most detectors predict in **bird’s-eye view (BEV)**, where a car has the same size at any distance. Sizing example: 0 to 70 m by −40 to 40 m at 0.2 m pillars is a 350 × 400 grid; halving the pillar size quadruples it.

# Boxes and metrics

A 3D box has **7 numbers**: centre x, y, z, length, width, height and yaw. Predictions are matched to ground truth by **3D or BEV IoU** (KITTI) or by **centre distance** of 0.5, 1, 2 and 4 m (nuScenes), giving AP per class and **mAP**. nuScenes adds **NDS**, which includes the errors in translation, size, orientation, velocity and attributes of matched boxes.

BEV IoU, worked through: A spans x 0 to 4, y 0 to 2; B spans x 1 to 5, y 0.5 to 2.5. Overlap 3 × 1.5 = 4.5; union 8 + 8 − 4.5 = 11.5; IoU ≈ 0.39. A 1 m shift ruins IoU for a pedestrian entirely, which is why nuScenes prefers centre distance. Always report results **by distance band**.

# Common mistakes

- Axis conventions mixed (z up versus y down), flipped yaw sign, degrees passed as radians.
- Transforms applied in the wrong direction or order; the extrinsic skipped, so boxes float above the road.
- Sweeps not motion-compensated; labels from a different timestamp than the points.
- One fixed clustering radius for all ranges.
- A model trained on one LiDAR and deployed on another with a different beam pattern or mounting height.

Plot the cloud with labels and predictions, from above and from the side, before changing the model.

# Check yourself

- Why are far objects hard for LiDAR? *Point spacing grows with range, so they get very few points.*
- What does PointNet’s max pooling buy? *Invariance to point order.*
- Why does nuScenes match by centre distance? *IoU punishes small objects for tiny offsets.*

=== occupancy-grids ===
# What interviewers check

Parking, robotics and drone roles ask how you build a map of free and occupied space from noisy sensors: the Bayes update in log-odds, the inverse sensor model, ray casting, moving objects and how the grid feeds a planner.

# The idea

An **occupancy grid** splits space into cells and stores for each the probability that it is occupied. It needs no object classes: a car, a kerb and a fallen branch are all occupied cells. Three states matter: **occupied**, **free** and **unknown**. Unknown is not free: a planner should avoid driving into space nobody has seen.

Memory grows fast: 20 m by 20 m at 0.1 m is 40,000 cells; halving the cell size quadruples a 2D grid and multiplies a 3D grid by eight.

# Log-odds updates

Store `l = log(p / (1 − p))`. A Bayesian update multiplies odds, so in log-odds it **adds**: `l_new = l_old + l_measurement − l_prior`, and with a 0.5 prior the prior term is 0. Read back with `p = 1 − 1 / (1 + exp(l))`.

Worked example with hit +0.85, miss −0.4, clamp [−2, 3.5]:

| Scan | Event | Log-odds | Probability |
| --- | --- | --- | --- |
| start | | 0 | 0.50 |
| 1 | hit | 0.85 | 0.70 |
| 2 | hit | 1.70 | 0.85 |
| 3 | miss | 1.30 | 0.79 |

**Clamping** keeps the map changeable: from 3.5, nine misses bring a cell below zero when a parked car leaves.

# Inverse sensor model and ray casting

One beam gives evidence for many cells: the cells it passed through are probably **free**, the hit cell is probably **occupied**, and cells behind the hit get **no update**. Bresenham’s algorithm lists the cells: from (0, 0) to (4, 2) it gives (0, 0), (1, 1), (2, 1), (3, 2), (4, 2). A beam with no return marks cells free up to a trusted range and nothing occupied.

Each sensor needs its own model: thin, strong evidence for LiDAR; wide, weak arcs for ultrasonic; smeared, moderate evidence for radar, which also produces multipath ghosts.

# Fusion and moving objects

Independent sensors combine by **adding log-odds**. Example: LiDAR p = 0.8 (log 4 ≈ 1.39) and radar p = 0.6 (log 1.5 ≈ 0.41) give 1.79, so p ≈ 0.86, or in odds 4 × 1.5 = 6 to 1. Evidence that is not independent, such as the same reflection twice, is overcounted.

A static grid leaves trails behind moving objects. Remedies: clamping and slow decay, masking tracked objects out of the static map, or **dynamic grids** that estimate velocity per cell. Everything depends on an accurate vehicle **pose**; pose errors blur and double obstacles.

# From grid to planner and to 3D

A **costmap** inflates obstacles by the robot radius plus a margin so the planner can treat the robot as a point; unknown cells get a high cost. In 3D, dense voxel arrays explode (a 100 m cube at 0.1 m is a billion voxels), so **octrees** or hashed voxels store only observed space. Learned **semantic occupancy networks** predict occupancy and class per voxel from cameras, scored with per-class voxel IoU and mIoU.

Grids complement detectors: detection and tracking give classes and velocities for prediction; the grid catches any geometry, including objects no detector was trained on.

# Common mistakes

- `[x, y]` and `[y, x]` indexing mixed, so the map is mirrored.
- Truncation instead of floor for cell indices.
- Misses as strong as hits, so thin poles vanish: in a 0.25 m cell, 2 hits and 12 misses per scan add −3.1.
- No clamp, so old obstacles never fade.
- Unknown treated as free.

# Check yourself

- What is the log-odds of 0.5? *Zero.*
- What do cells behind a hit receive? *Nothing; they are hidden.*
- Two independent sensors each say 0.75. Fused? *Odds 3 × 3 = 9, so 0.9.*

=== open-vocab ===
# What interviewers check

Vision-language models are entering perception: searching logs with text, finding rare objects, labelling help and open-vocabulary 3D detection. Interviewers want the mechanism, the evaluation (base versus novel classes) and an honest view of the failure modes.

# One space for images and text

A **contrastive vision-language model** has an image encoder and a text encoder that output vectors in one shared space. Trained on huge numbers of image and caption pairs, it learns to put each image close to its own caption and far from the others, measured by **cosine similarity**.

Toy example with unit vectors: image (0.6, 0.8, 0); "a car" (0.8, 0.6, 0); "a tree" (0, 0.6, 0.8). Similarities: 0.96 and 0.48, so the image is a car.

# Contrastive training

For a batch of N pairs, compute the N by N similarity matrix divided by a **temperature**. The correct pairs are on the diagonal. Cross-entropy over each row (image to text) and each column (text to image), averaged, is the loss. Every other caption in the batch is a negative, so larger batches help. Near-duplicate captions are **false negatives** and hurt.

Worked example: two orthogonal pairs at temperature 1 give rows (1, 0); the correct probability is e / (e + 1) ≈ 0.73, so the loss is −log 0.73 ≈ 0.31.

# Zero-shot classification

Write a prompt per class ("a photo of a cyclist"), embed the prompts and the image, and take the highest similarity or a softmax. Temperature turns small gaps into confident predictions: similarities 0.31 and 0.28 at temperature 0.01 become logits 31 and 28, and e³ ≈ 20, so the top class gets about 0.95. Prompt wording matters; **prompt ensembles** average several templates, and ambiguous words ("crane") need context.

# Open-vocabulary detection and grounding

An **open-vocabulary detector** proposes regions, embeds each, and scores it against the **text embeddings** of whatever classes you name at test time. It trains with boxes for **base** classes plus image-caption data or distillation, and is judged on **novel** classes without boxes. Example: base AP 48, novel AP 22, while a closed-set detector scores 51 on base and **zero** on novel. **Visual grounding** finds the region a phrase refers to.

# Language in 3D

To give a LiDAR point language features: project it into each calibrated camera, read the dense feature at that pixel, reject **occluded** views by comparing the point’s depth with the depth map (a point at 10 m behind a van at 6 m must not take the van’s feature), and average the rest. Text queries then score every point by cosine similarity. A 3D network can be **distilled** to predict these features from points alone. In trimodal systems, the camera brings semantics through language, LiDAR brings geometry and radar brings velocity and bad-weather robustness.

# Failure modes

- Weak spatial reasoning: counting, left and right, exact positions.
- Prompt sensitivity and ambiguous words.
- Domain gap: night, rain, fisheye and aerial views.
- Small and far objects with few pixels.
- Poorly calibrated confidence on rare cases: never the only safety-relevant detector.

Debug by slicing results by class, size, distance, condition and prompt wording. Example: a "bicycle" query found 90% by day but 35% at night; prompts lifted night recall to 52% and a LiDAR geometry prior to 70%.

# Using it in a data pipeline

Embed sampled frames into a vector index, query with text, pre-label with an open-vocabulary detector, let humans verify, and train a fast closed-set detector. Keep a fully human-labelled test set so the final model is not judged by the teacher’s blind spots.

# Check yourself

- What makes a detector open-vocabulary? *Its classes are text prompts scored against region embeddings.*
- Why report novel classes separately? *Base-class scores come largely from box supervision.*
- Why check occlusion when lifting features to 3D? *Projection alone gives a hidden point the occluder’s feature.*

=== bev-fusion ===
# What interviewers check

Fusion questions test whether you understand both the geometry (calibration, timing, frames) and the learning (BEV representations, attention), and whether you design for sensor failure.

# Why three sensors

| Sensor | Strength | Weakness |
| --- | --- | --- |
| Camera | Appearance, classes, signs, lights | Depth, darkness, glare |
| LiDAR | Precise 3D geometry | Sparse at range, heavy rain and fog, dirt |
| Radar | Radial velocity, all weather | Coarse angles, ghost reflections |

Worked example: a cyclist at dusk in rain. The camera says "cyclist, 2 degrees left, about 38 m"; LiDAR says 9 points at 45.2 m; radar says closing at 1.8 m/s. Fused, every attribute comes from the sensor best at it, and the camera’s 7 m depth error disappears. Fusion also gives **redundancy** when a sensor fails.

# Calibration and timing

**Intrinsics** (K: focal lengths, principal point, distortion) map camera coordinates to pixels; **extrinsics** give each sensor’s pose. Projection: transform with the extrinsic, drop points with non-positive depth, multiply by K, divide by depth, keep points inside the image.

Worked example: fx = fy = 1,000, cx = 960, cy = 540; the camera-frame point (2, −0.5, 20) lands at u = 1,000 × 2 / 20 + 960 = **1,060**, v = 1,000 × −0.5 / 20 + 540 = **515**. A 0.2-degree yaw error is about 3.5 pixels at any range, which is half a pedestrian at 80 m.

Timing matters as much: 40 ms apart at 30 m/s is 1.2 m. Use hardware triggering, per-point timestamps, one clock and motion compensation.

# Bird’s-eye view

**BEV fusion** puts every branch onto one top-down grid (for example 100 m by 100 m at 0.5 m: 40,000 cells), combines them and runs detection and segmentation heads. It is metric, LiDAR and radar map in directly, and planning is top-down.

Cameras must be **lifted**. Depth-based methods (lift-splat) predict a depth distribution per pixel and place its feature along the ray; an unsure distribution smears the feature, which is why camera-only BEV is weak in depth. Attention-based methods let BEV queries project into the images and attend to nearby features.

# Cross-attention

`weights = softmax(Q Kᵀ / √d)`, `out = weights V`. Queries come from one source (BEV cells, LiDAR proposals), keys and values from another (camera tokens). Example: scores (2, 1, 0) give weights 0.67, 0.24, 0.09. Full attention from 40,000 cells to 30,000 tokens is 1.2 billion scores per head, so **deformable attention** samples only a few locations near each query’s projected point.

# Radar and robustness

Radar velocity is **radial**: a car crossing in front shows almost none. Radar is usually encoded as point features in BEV or associated with objects. Its value appears where the others degrade: in one ablation it added 1 mAP point in clear weather and 11 in heavy rain.

Networks over-rely on the easiest sensor, so train with **modality dropout** and corruptions (dirt, rain, glare, calibration jitter), monitor sensor health at run time, and evaluate each failure case separately.

# Fusion levels

| Level | Pros | Cons |
| --- | --- | --- |
| Early (raw) | Most information | Most sensitive to calibration and timing |
| Mid (BEV features) | Best accuracy, learns interactions | One large model, harder to validate |
| Late (object lists) | Modular, testable, swappable | Loses information |

Production stacks often pair a learned BEV fusion with a simpler, independent safety path.

# Common mistakes

- Extrinsics used in the wrong direction; camera y-down versus vehicle z-up mixed.
- Fisheye images not undistorted; points behind the camera not removed.
- Timestamps from different clocks or taken at packet arrival.

The **overlay test** finds most of these: project LiDAR onto the image. Offsets that grow with distance mean rotation error; constant offsets mean translation; offsets only on moving objects mean timing (1 m behind cars at 15 m/s is about 67 ms).

# Check yourself

- Why BEV? *Metric space shared by all sensors and by the planner.*
- Why deformable attention? *Full cross-attention between BEV cells and image tokens is far too expensive.*
- How do you make fusion robust to a dead sensor? *Modality dropout, corruption training, health monitoring and per-failure evaluation.*
