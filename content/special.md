=== cv-basics ===
# What interviewers check

Vision roles test whether you understand convolution itself rather than only the library call: how output sizes and parameter counts follow from the kernel, why CNNs suit images, which architectures matter, how to train with little data and how to make a model small enough for real hardware.

# Images are arrays

A digital image is a grid of numbers. A greyscale image has one value per pixel, usually 0 (black) to 255 (white) stored as `uint8`. A colour image has three values per pixel, so its shape is `(height, width, 3)`. OpenCV loads the channels in **BGR** order and uses `(width, height)` for sizes, while most models expect **RGB** and NumPy indexes rows first. Before training, pixels are scaled to 0..1 and normalised with a per-channel mean and standard deviation. Use the same constants in deployment.

# Convolution

A small grid of weights, the **kernel**, slides over the image. At each position it multiplies the pixels under it by its weights and adds the results, producing one number of the output **feature map**. A kernel of all 1/9 blurs; one whose values sum to zero responds only to edges.

Pick a filter and see what it does to the image.

[[demo:conv]]

The output width for input `n`, kernel `k`, stride `s` and padding `p` is:

```
out = (n + 2p - k) // s + 1
```

A layer with `C_in` input channels and `C_out` kernels has `k × k × C_in × C_out` weights plus `C_out` biases. The count does not depend on the image size, which is the point: the same small kernel is **shared** across every position. That gives far fewer parameters than a fully connected layer and **translation equivariance**: a pattern is detected wherever it appears.

## Worked example: an edge kernel and a small network

Take a 3 × 5 image whose rows are `[0, 0, 0, 10, 10]` and the kernel with columns −1, 0, 1. Without padding the output is (5 − 3) + 1 = 3 wide and 1 high. The first window sees only zeros and gives 0. The second and third windows each give −0 + 0 + 10 = 10 per row, so 30 for three rows. The output is **[0, 30, 30]**: the kernel fires only where it straddles the edge.

Now a small classifier on a 32 × 32 × 3 input, with 3 × 3 convolutions and padding 1:

| Layer | Output | Parameters |
| --- | --- | --- |
| Conv, 16 kernels | 32 × 32 × 16 | 3 × 3 × 3 × 16 + 16 = 448 |
| Max pool 2 | 16 × 16 × 16 | 0 |
| Conv, 32 kernels | 16 × 16 × 32 | 3 × 3 × 16 × 32 + 32 = 4,640 |
| Max pool 2 | 8 × 8 × 32 | 0 |
| Global average pool | 32 | 0 |
| Fully connected, 10 | 10 | 330 |

That is 5,418 parameters in total. Flattening the 8 × 8 × 32 map instead of pooling would need 20,490 parameters in the last layer alone.

# Receptive field, pooling and normalisation

The **receptive field** is the patch of input that can influence one output. Each 3 × 3 stride-1 layer adds 2 pixels, so three layers see 7 × 7 with 27 weights per channel pair instead of 49 for one 7 × 7 kernel. Strides and pooling multiply the step of later layers: with the rule `r = r + (k − 1) × j` and `j = j × stride`, a stack of conv 3/1, conv 3/2, conv 3/1, pool 2/2 and conv 3/1 reaches 19 pixels. **Dilation** spaces the taps apart, so a 3 × 3 kernel with dilation 2 covers 5 × 5 using the same nine weights.

**Pooling** shrinks maps and adds tolerance to small shifts; it has no learnable weights. A **1 × 1 convolution** mixes channels at each pixel and is the cheap way to change their number. **Batch normalisation** rescales activations with mini-batch statistics during training and stored running averages at inference, which steadies training and allows larger learning rates; it struggles with very small batches, where group or layer normalisation are safer.

# Classic image processing

Smoothing (Gaussian, median), edges (Sobel, Canny), thresholding, morphology and contours still win when conditions are controlled, data is scarce and behaviour must be easy to validate. Networks win when lighting, clutter and appearance vary.

# Architectures to know

| Model | Key idea | Used for |
| --- | --- | --- |
| VGG | Stacks of 3×3 convolutions | Simple baseline |
| ResNet | Skip connections | Default backbone |
| MobileNet | Depthwise separable convolutions | Embedded and mobile |
| EfficientNet | Balanced scaling of depth, width, resolution | Accuracy per compute |
| U-Net | Encoder-decoder with skips | Segmentation |
| Vision Transformer | Image patches as tokens | Large-scale pre-training |

A **depthwise separable** convolution splits a standard one into a per-channel spatial filter and a 1 × 1 channel mixer. For 128 channels in and out with a 3 × 3 kernel, that is 9 × 128 + 128 × 128 = 17,536 multiply-adds per pixel instead of 147,456, about 8.4 times fewer.

# Training practice

- Start from pre-trained weights. With very little data, freeze the backbone and train a new head; with more, unfreeze later blocks at a learning rate about ten times lower.
- Augment with flips, crops and colour jitter, but only where the label stays valid: no horizontal flips for text or arrows, no 180° rotation for 6 and 9.
- Split by object, scene or session, not by image, or near-duplicates leak into the test set.
- A balanced C-class classifier should start near a loss of ln C (2.30 for ten classes).

# Efficiency

At 30 frames per second the budget is about 33 ms per frame. Compute scales with the number of pixels, so moving from 224 to 160 input cuts it to about 0.51 of the original. 8-bit quantisation often gives roughly another 2×, so 80 ms might become about 20 ms; only a measurement on the target device proves it.

# Common mistakes

- Feeding BGR images to a model trained on RGB, or skipping the division by 255.
- Passing `(height, width)` to `cv2.resize`, which expects `(width, height)`.
- Adding to `uint8` arrays, which wrap around: 200 + 100 becomes 44.
- Forgetting `model.eval()`, so dropout and batch normalisation behave as in training.
- Judging a rare-defect detector by accuracy: always answering "good" scores 99.5% when 1 in 200 parts is bad. Choose the threshold by the cost of misses and false alarms.
- Augmentations that change the label.

# Check yourself

- A 64-pixel input passes through two layers with kernel 5, stride 2 and padding 2. What is the output width? *32 after the first layer and 16 after the second.*
- How many parameters does a 3 × 3 convolution from 64 to 128 channels have, with biases? *3 × 3 × 64 × 128 + 128 = 73,856.*
- Why are two 3 × 3 layers preferred to one 5 × 5? *Same 5 × 5 receptive field, 18 instead of 25 weights per channel pair and an extra non-linearity.*

=== cv-detection ===
# What interviewers check

Detection and segmentation are the core of most applied vision jobs. Expect to code IoU or NMS on a whiteboard, to explain how mAP is built from precision and recall, and to reason about what to do when a detector fails in the field. Most mistakes in real projects are not in the network but in box formats, thresholds and evaluation, so interviewers probe those.

# Tasks and boxes

**Classification** gives one label per image. **Detection** gives a box, a class and a confidence score for every object. **Semantic segmentation** gives a class per pixel, **instance segmentation** a separate mask per object, and **panoptic** segmentation both. A box is four numbers, either corners `[x1, y1, x2, y2]` or centre `[cx, cy, w, h]`; mixing the two, or using normalised labels as pixels, is a classic silent bug.

# Intersection over union

IoU is the overlap area divided by the union area. It decides whether a prediction matches a ground-truth box, usually at IoU ≥ 0.5.

Drag the dashed box and watch the IoU change.

[[demo:iou]]

## Worked example: IoU

Ground truth A = [2, 2, 6, 6] and prediction B = [4, 3, 8, 7]. Both have area 16. The overlap runs from x = 4 to 6 (2 wide) and y = 3 to 6 (3 high), so the intersection is 6 and the union 16 + 16 − 6 = 26. IoU = 6 / 26 ≈ **0.23**, a false positive at the 0.5 threshold. Always clamp negative widths and heights to zero; otherwise two distant boxes can produce a positive "overlap".

# How detectors work

- **Two-stage (Faster R-CNN):** propose regions, then classify and refine each. Accurate, slower.
- **One-stage (YOLO, SSD, RetinaNet):** predict boxes and classes on a grid in one pass. Real-time.
- **Transformer-based (DETR):** set prediction matched one-to-one to the ground truth, with no NMS.

A modern one-stage detector has a **backbone** (features), a **neck** (combines scales, so small objects use high-resolution maps) and a **head** (boxes, objectness, classes). A head with stride `s` on an `n`-pixel image has `n / s` cells per side; for a 640 input with strides 8, 16 and 32 that is 6,400 + 1,600 + 400 = 8,400 cells, almost all of them background. **Focal loss** multiplies the cross-entropy by `(1 − p)^γ`, so an easy background cell with p = 0.99 is weighted by 0.0001 while a hard example with p = 0.3 keeps about half its loss. Box losses such as **GIoU** and **CIoU** still give a gradient when boxes do not overlap, unlike plain IoU.

# Non-maximum suppression

A detector fires several boxes per object. NMS sorts them by score, keeps the best, removes boxes whose IoU with it exceeds a threshold and repeats. With threshold 0.5, two boxes shifted by one pixel from a 10 × 10 box (IoU 0.82) are removed and a distant box survives. NMS normally runs **per class**; in crowds it can delete real neighbours, which **soft-NMS** softens by lowering scores instead of deleting.

# Metrics

For one class, sort detections by confidence, mark each true or false positive, and trace **precision** (correct / predicted) against **recall** (found / real). **AP** is the area under that curve after taking, at each recall, the best precision at that recall or higher. **mAP** averages over classes; **mAP@0.5:0.95** also averages over IoU thresholds, so it punishes loose boxes.

## Worked example: AP from five detections

Three objects; ranked detections are TP, TP, FP, TP, FP. Precision runs 1, 1, 0.67, 0.75, 0.6 and recall 1/3, 2/3, 2/3, 1, 1. The interpolated curve is 1.0 up to recall 2/3 and 0.75 from 2/3 to 1, so AP = 2/3 × 1 + 1/3 × 0.75 ≈ **0.92**. The final false positive cost nothing because all objects were already found. Compute mAP with a very low confidence threshold (about 0.001); cutting at 0.5 truncates the curve and lowers the score.

# Segmentation

U-Net, DeepLab and Mask R-CNN are the standard models. Metrics are per-class IoU and the **Dice** coefficient, `2 × overlap / (|A| + |B|)`, related by Dice = 2 IoU / (1 + IoU). Pixel accuracy is misleading when a small object sits on a large background.

# In the field

Failures cluster in small or distant objects, occlusion, rare classes, label noise and domain shift such as night or rain. Overall numbers hide them: a recall of 0.85 on 2,000 pedestrians can be 0.92 by day and 0.64 at night. Break results down by size, class and condition, look at failure images, and fix data before changing the architecture. For small objects, keep pixels: cutting a 1920-pixel frame into tiles before resizing to 640 doubles an object’s size compared with resizing the whole frame. Split data by video or location, never by frame. For applications such as parking bays, measure the quantity users see (the free-bay count per condition) and smooth it over frames, and use bay **coverage** rather than IoU when the object is bigger than the region. For detection in 3D, see the point-cloud and BEV fusion topics, where boxes gain a height and a heading.

# Common mistakes

- Mixing corner and centre formats, or not mapping letterboxed boxes back: with a 0.5 scale and 140 rows of padding, y = 200 in the input is y = 120 in the original.
- Forgetting to clamp negative overlap in IoU.
- Class-agnostic NMS deleting a person beside a bicycle, or per-class NMS keeping a "car" and a "truck" box on one vehicle.
- Missing boxes in the labels, which teach the model to ignore real objects.
- Judging by accuracy or one overall mAP instead of precision, recall and slices.

# Check yourself

- Boxes [0, 0, 4, 4] and [1, 1, 5, 5]: what is the IoU? *Overlap 9, union 23, so about 0.39.*
- What does raising the NMS IoU threshold from 0.5 to 0.9 do? *Fewer boxes are suppressed, so more duplicates survive.*
- mAP@0.5 is 0.80 but mAP@0.5:0.95 is 0.35. What does that mean? *Objects are found but boxes are loose; work on localisation.*

=== cv-geometry ===
# What interviewers check

Automotive, robotics and AR roles need geometry as well as deep learning. Interviewers check that you can connect a formula to a picture: project a point, explain what calibration estimates, say when a homography is valid and why stitched images ghost. Surround view, calibration drift and stitching come up often, usually with a number to compute on the spot.

# The pinhole model

A camera maps a 3-D point to a pixel by drawing a ray through a tiny hole. Depth is lost: every point along the ray lands on the same pixel. For a point `(X, Y, Z)` in camera coordinates:

```
u = f * X / Z + cx
v = f * Y / Z + cy
```

The **intrinsics** are the focal length `f` in pixels, the principal point `(cx, cy)` and the distortion coefficients; together `f`, `cx` and `cy` form the matrix `K`. The focal length in pixels is `f_mm × image_width_px / sensor_width_mm`, and the horizontal field of view is `2 · atan(W / 2f)`. The **extrinsics** are a rotation `R` and translation `t` that move a world point into the camera frame, `Xc = R · Xw + t`, where `t = −R · C` and `C` is the camera centre. Apply the extrinsics first, then `K`, and reject points with `Z ≤ 0`.

## Worked example: projecting

A camera has f = 1000, (cx, cy) = (640, 360), R = identity and centre C = (0, 0, −2), so t = (0, 0, 2). The world point (1, 0.5, 8) becomes (1, 0.5, 10) in the camera frame and projects to u = 100 + 640 = **740**, v = 50 + 360 = **410**. Doubling the depth would halve the offsets from the centre. Running the model backwards gives monocular distance from known size: a car 1.5 m tall that is 60 pixels tall with f = 800 is 800 × 1.5 / 60 = 20 m away.

# Distortion, fisheye and calibration

Real lenses bend straight lines. A common radial model scales a normalised point by `1 + k1·r² + k2·r⁴`; with k1 = −0.2 a point near the centre moves a fraction of a pixel while one at r = 0.5 moves 20 pixels at f = 800. **Fisheye** lenses see 180° or more and need their own model, for example equidistant `r = f · θ`; a pinhole model cannot even represent a ray at 90°.

**Calibration** photographs a checkerboard of known size from many angles, detects its corners and solves for intrinsics, distortion and each view’s pose. Quality is judged by the **reprojection error**, the root-mean-square distance between detected corners and where the model puts them; well under a pixel is good, but only if the images covered the whole frame, corners included. Changing the lens or focus changes the intrinsics; knocking the mount changes the extrinsics.

# Homography and stitching

A **homography** is a 3 × 3 matrix, defined up to scale, mapping points between two views of a **plane**, or between two views from a camera that only rotates. It has 8 degrees of freedom, so 4 point pairs define it. Apply it in homogeneous coordinates and divide by the third value: H = [[1, 0, 0], [0, 1, 0], [0.001, 0, 1]] maps (100, 50) to (100, 50, 1.1), so (90.9, 45.5).

Off the plane, objects at different depths shift differently, **parallax**, and one homography leaves ghosts. The feature pipeline is: detect keypoints (SIFT, ORB or learned), match them, estimate H with **RANSAC**, warp onto a common surface (plane, cylinder or bowl), choose a seam, compensate exposure and blend.

## Worked example: how many RANSAC draws

RANSAC fits H to random sets of 4 matches and keeps the one with the most inliers. If a fraction w of matches is correct, a sample is clean with probability w⁴, and the number of draws for 99% confidence is `N = ln(0.01) / ln(1 − w⁴)`. At w = 0.5, w⁴ = 0.0625 and N = −4.61 / −0.0645 ≈ **72**. At w = 0.8 only **9** draws are needed. A low inlier ratio after RANSAC is itself a warning: repeated textures or a non-planar scene.

# Surround view in a vehicle

Four fisheye cameras, each calibrated for intrinsics and then for extrinsics at the end of the production line, are projected onto a ground plane or bowl. Because the cameras are fixed to the car, the mapping from every output pixel to a source pixel is computed once as a **lookup table**: a 10 m × 10 m canvas at 100 pixels per metre has a million entries and must be filled 30 times a second. Mapping each output pixel back to its source avoids holes.

The ground-plane assumption stretches anything tall. For a camera at height H, a point at height h and distance d lands at `d × H / (H − h)`: with H = 1 m, a post top 0.5 m high and 2 m away appears at 4 m, and anything higher than the camera never reaches the ground at all. Exposure differences show as seams; frame-to-frame jitter shows as flicker.

# Where learning helps

Networks can predict a flexible warp (a mesh or flow field) trained without labels by making the overlap regions agree, or a seam and blending mask with a U-Net. A practical real-time design keeps calibrated geometry for global alignment and adds a small network for local refinement, often predicting the flow at low resolution and scaling the vectors up. For depth beyond the ground plane, stereo uses `Z = f × B / disparity`, whose error grows with distance; the 3D topics on point clouds and BEV fusion take this further with LiDAR and learned depth.

# Common mistakes

- Dividing by Z without checking it is positive, which mirrors points behind the camera into view.
- Treating `t` as the camera position, or applying intrinsics before extrinsics.
- Correcting distortion twice on a stream that is already rectified.
- Calling parallax a calibration error: if the ground aligns, the plane model is working.
- Forgetting the canvas offset after warping, so content at negative coordinates is cut off.
- Calibrating with the board only near the image centre.

# Check yourself

- How many point pairs define a homography, and why? *Four: 8 unknowns and 2 equations per pair.*
- A 1° yaw error with f = 640: how far does a central point move? *640 × tan 1° ≈ 11 pixels.*
- Camera 2 m high, a post 1 m tall 3 m away: where does its top land in the top-down view? *3 × 2 / (2 − 1) = 6 m.*

=== nlp ===
# What interviewers check

Even with large language models everywhere, interviewers expect the classic toolbox: how text becomes numbers, why TF-IDF plus logistic regression is still a strong baseline, how embeddings and attention work, how generated text is scored, and how to fine-tune cheaply. The follow-up is nearly always "how would you know it works?", so connect every method to a metric and a baseline.

# Text to numbers

A model needs numbers, so text is first **tokenised** into words or sub-words and mapped to indices in a **vocabulary**. The oldest representation is **bag of words**: count how often each vocabulary word appears in a document. It is fast and transparent but ignores order, so "dog bites man" and "man bites dog" look identical.

**TF-IDF** reweights the counts. Term frequency says how often a word appears in this document; inverse document frequency, `ln(N / df)`, says how rare it is across the collection. A word in every document gets IDF 0. Sub-word tokenisers such as BPE build their vocabulary by repeatedly merging the most frequent adjacent pair, so rare and unseen words are assembled from known pieces; English averages about 1.3 tokens per word, and less-covered languages use more.

## Worked example: TF-IDF

Three documents: d1 "radar measures speed radar", d2 "camera measures colour", d3 "radar and camera". In d1, "radar" has TF 2/4 and appears in 2 documents, so TF-IDF = 0.5 × ln 1.5 ≈ **0.20**. "speed" has TF 1/4 but appears only in d1, so 0.25 × ln 3 ≈ **0.27**. The word that appears once but nowhere else describes d1 best.

# Meaning and context

Count vectors treat "good" and "great" as unrelated. **Word embeddings** (word2vec, GloVe) learn one dense vector per word from the contexts it appears in, so similar words are close. Closeness is measured with **cosine similarity**, `a·b / (|a| |b|)`, which ignores length: for car = [2, 1, 0] and vehicle = [2, 1, 1] it is 5 / (√5 √6) ≈ 0.91, against 0.14 for car and banana = [0, 1, 3]. Classic embeddings give "bank" one vector in every sentence; **contextual** models such as BERT produce a vector per token in its sentence. **Sentence embeddings** give one vector per passage for search, clustering and retrieval.

# Attention

In a transformer each token builds a weighted average of all tokens’ values, with weights `softmax(q·k / √d)`. The division by √d stops large dot products saturating the softmax. For q = [1, 0] and keys [1, 0], [0, 1], [1, 1] with d = 2, the scores 0.707, 0 and 0.707 give weights 0.40, 0.20 and 0.40. A **causal mask** hides later tokens so a decoder can generate left to right; padding is hidden with an attention mask. The score matrix grows with the square of the sequence length, so 4 times longer input means 16 times more scores. **Encoders** (BERT-style) suit classification and tagging; **decoders** suit generation.

# Tasks and baselines

| Task | Strong simple baseline | Modern approach |
| --- | --- | --- |
| Classification | TF-IDF + logistic regression | Fine-tuned encoder or LLM prompt |
| Named entities | CRF | Fine-tuned encoder |
| Summarisation | Extractive (TextRank) | Seq2seq or LLM |
| Translation | | Seq2seq transformer or LLM |

For classification and tagging, report precision, recall and F1 per class; accuracy hides a rare class. With 1% spam, always answering "not spam" scores 99% accuracy and 0% spam recall.

# Metrics for generated text

**BLEU** measures n-gram precision against references and comes from translation. **ROUGE-1** and **ROUGE-2** measure word and bigram recall, and **ROUGE-L** uses the longest common subsequence; they are standard for summarisation.

## Worked example: ROUGE

Reference "the cat sat on the mat", candidate "the cat lay on the mat". Five of the six reference words are matched (counting "the" twice), so ROUGE-1 recall is 0.83. Three of the five reference bigrams are matched ("the cat", "on the", "the mat"), so ROUGE-2 recall is 0.60. The longest common subsequence has 5 words, so ROUGE-L recall is 0.83. A correct paraphrase with different words scores far lower, and a fluent summary with an invented price can score high, so add a faithfulness check by people or a judge model.

# Fine-tuning with limited compute

Start from a pre-trained model, format data with one consistent prompt template, and use **LoRA**: freeze the base and train two small matrices per adapted weight. Rank 8 on a 1,024 × 1,024 matrix adds 16,384 parameters; on the query and value projections of 24 layers that is 786,432, about 0.2% of a 350-million-parameter model, instead of gigabytes of optimiser state for full fine-tuning. Use a low learning rate and early stopping, and always compare with the untuned base model on held-out data. For facts that change weekly, retrieval is usually better than fine-tuning; fine-tuning suits style and format.

# In production

Start with the cheapest sensible baseline, then escalate. For a ticket router, route only confident predictions automatically and choose the threshold from the cost of manual routing against the cost of a mistake; agent corrections become free training labels. For long documents, chunk with overlap and combine chunk scores, rather than truncating by accident. Monitor drift as vocabulary changes. Languages such as Arabic add rich morphology, optional diacritics, dialects and mixed scripts, so check tokeniser coverage and evaluate per dialect.

# Common mistakes

- Fitting the vectoriser or IDF on all data before splitting.
- Near-duplicate texts in training and test: 95% overall can be 92.9% on the clean part.
- Truncating away the part of the text that carries the label.
- A different tokeniser or prompt template at inference than in training.
- Trusting ROUGE or accuracy alone.

# Check yourself

- Cosine similarity of [3, 4] and [4, 3]? *24 / 25 = 0.96.*
- Why divide attention scores by √d? *To stop the softmax saturating, which would give tiny gradients.*
- How many parameters does LoRA rank 4 add to a 1,000 × 1,000 matrix? *2 × 1,000 × 4 = 8,000.*
