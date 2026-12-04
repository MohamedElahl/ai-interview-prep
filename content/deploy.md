=== quantization ===
# The idea

A trained network is millions of numbers, stored by default as 32-bit floats. Quantisation stores and computes with small integers instead, usually 8 bits. An int8 model is about 4 times smaller, moves a quarter of the data through memory, and runs on integer units that process more values per instruction. That makes it the standard step for CPUs, microcontrollers and accelerators, and 4-bit weights are what let large language models run on one GPU or a laptop. The price is a small rounding error on every value; good quantisation keeps the final accuracy drop within an agreed limit, and you always measure it.

# Affine quantisation

```
q = clip(round(x / scale) + zero_point, qmin, qmax)
x ≈ (q - zero_point) * scale
```

- `scale = (xmax - xmin) / (qmax - qmin)` is the size of one integer step.
- The **zero point** is the integer that represents 0.0 exactly. Padding and ReLU produce many exact zeros, so this matters.
- **Symmetric** (zero point 0, scale = max_abs ÷ 127) is used for weights. **Asymmetric** is used for activations such as ReLU outputs.
- **Per-channel** scales for convolution weights, **per-tensor** for activations.
- Values outside the range **saturate** to the nearest limit. Inside the range, the error is at most half a step.

Worked example: a ReLU6 output in [0, 6] mapped to int8 has scale 6 ÷ 255 ≈ 0.02353 and zero point −128. The value 3.1 gives 3.1 ÷ 0.02353 = 131.75, rounded to 132, so q = 4; it comes back as 132 × 0.02353 ≈ 3.106. The value 7.0 saturates at q = 127 and comes back as 6.0.

# Choosing the range

Weights are known, but activation ranges depend on data, so post-training quantisation runs a **calibration set** through the model. Range selection can use min and max, percentile clipping or entropy (KL) calibration. Outliers are expensive: if an activation normally lies in [0, 4] but once reached 400, a min/max range gives a step of 1.569 and errors up to 0.78 on typical values; clipping at 4 gives a step of 0.0157 and errors up to 0.0078, at the cost of saturating the rare outlier.

# Two workflows

| | Post-training (PTQ) | Quantisation-aware training (QAT) |
| --- | --- | --- |
| Needs | A few hundred calibration samples | Training data and time |
| How | Measure activation ranges, pick scales | Simulate rounding during training |
| Use when | Accuracy drop is acceptable | PTQ loses too much, or below 8 bits |

QAT rounds in the forward pass and uses the **straight-through estimator** in the backward pass, because rounding has a zero gradient almost everywhere. Fold batch normalisation into the preceding convolution first.

# Integer-only inference

int8 × int8 products reach 16,384, and a convolution sums hundreds of them, so the sum lives in an **int32 accumulator**. It is then rescaled to the output scale. On integer hardware the real factor becomes an integer multiplier and a right shift.

Worked example: input scale 0.02, weight scale 0.005, output scale 0.1 give a factor of 0.001, implemented as 33 ÷ 32768. An accumulator of 3,000 becomes (3,000 × 33 + 16,384) >> 15 = 3, which is 0.3, exactly 3,000 × 0.02 × 0.005. Tensors with different scales, such as the two inputs of a residual add, must be rescaled to a common scale before their integers are added.

# Fixed point (Q format)

In Q15 an `int16` value `v` means `v / 32768`, from −1 up to just under 1. Multiply two Q15 values in 32 bits (the product is Q30), add 16,384 for rounding, shift right by 15 and saturate. Worked example: 0.75 × (−0.5) is 24,576 × (−16,384) = −402,653,184; adding 16,384 and shifting gives −12,288, which is −0.375.

# Memory and speed arithmetic

A 25-million-weight model is 100 MB in float32 and 25 MB in int8. If each inference reads every weight once at 10 GB/s, that is 10 ms against 2.5 ms of memory traffic alone. On a 128 KB microcontroller, add up every buffer alive at once (activations, audio, features) and leave room for the stack.

# Debugging accuracy loss

1. Compare float and quantised outputs layer by layer to find the first divergence.
2. Check that the calibration set is representative of deployment.
3. Try per-channel weights and a clipped range.
4. Keep the first, last or other sensitive layers in higher precision.
5. Move to QAT.

# Common mistakes

- A 16-bit accumulator that wraps on real data: four products of 9,000 become −29,536.
- Casting with `(int8_t)`, which wraps 200 to −56, instead of saturating.
- Truncating shifts in C where the reference rounds to nearest, giving off-by-one outputs.
- Calibrating on clean or narrow data, then deploying in noise or darkness.
- Adding integers that have different scales.
- Saying "int8 is lossless"; report the measured drop on representative data.

# Check yourself

- Why must 0.0 map exactly to an integer? *Padding and ReLU zeros would otherwise carry an error everywhere.*
- PTQ loses too much accuracy. What do you try, in order? *Better calibration and per-channel scales, mixed precision for sensitive layers, then QAT.*
- What is the symmetric int8 scale for a largest absolute value of 12.7? *12.7 ÷ 127 = 0.1.*

=== cpp-deploy ===
# Why C and C++

Production perception, robotics and embedded systems run in C or C++ for speed, memory control and predictable timing. Python trains the model; C++ serves it. In a car, a robot or a phone there may be no Python interpreter at all, and a garbage collector pausing at the wrong moment can miss a deadline. Interviewers for these roles test two things together: whether you can move a model across that boundary without changing its answers, and whether you write C++ that is safe and fast.

# The route

1. **Export** from PyTorch to ONNX (or TorchScript). Fix input shapes where you can.
2. **Check** the exported model in Python against the original.
3. **Load** in C++ with a runtime: ONNX Runtime (portable), TensorRT (NVIDIA), OpenVINO (Intel), LibTorch, TFLite.
4. **Reimplement** preprocessing and postprocessing.
5. **Verify** tensor by tensor against Python.
6. **Profile** and tune.

# An inference loop

```cpp
Ort::Env env;
Ort::Session session(env, "model.onnx", options);        // create once
std::vector<float> input(1 * 3 * 224 * 224);             // allocate once

while (camera.read(frame)) {
    preprocess(frame, input);                            // BGR->RGB, resize, HWC->CHW, normalise
    auto out = session.Run(run_opts, in_names, &tensor, 1, out_names, 1);
    postprocess(out);
}
```

Creating the session once matters. Worked example: if loading takes 800 ms and inference 15 ms, 1,000 frames take 815 s with a new session per frame and 15.8 s with one session made at start-up.

# Preprocessing parity checklist

Nine times out of ten, a C++ model that disagrees with Python is fine; the input differs.

- Channel order: OpenCV gives BGR, most models expect RGB.
- Layout: HWC in memory, CHW for the model.
- Resize interpolation and aspect-ratio handling (letterbox padding).
- Scaling to 0..1 and per-channel mean and standard deviation.
- Data type: uint8 to float32, without integer division (1 / 255 is 0 in C++).

Worked example of layouts: in an image with H = 2, W = 3, C = 3, pixel (1, 2) has its red value at HWC index (1 × 3 + 2) × 3 = 15 but at CHW index 1 × 3 + 2 = 5. Prove parity by dumping both tensors for the same image and comparing element by element.

Geometry must be undone too. A 1280 × 720 frame letterboxed to 640 × 640 is scaled by 0.5 with 140 pixels of padding above and below, so a model point (320, 300) maps back to (320 ÷ 0.5, (300 − 140) ÷ 0.5) = (640, 320).

# C++ you will be asked about

- **RAII:** a resource is released by its owner's destructor. Follow the rule of zero where you can.
- **Smart pointers:** `unique_ptr` by default, `shared_ptr` when ownership is shared.
- **Move semantics** (mark move constructors `noexcept` so containers use them) and passing by `const&` to avoid copying tensors. A 602 KB tensor passed by value to four functions at 30 fps copies about 72 MB a second.
- **No allocation in the hot loop.** Reuse buffers and `reserve` vectors.
- `const` correctness, `std::vector`, `std::array`, `std::span`.
- Undefined behaviour: out-of-bounds access, signed overflow, dangling references and views, data races.

# Memory and threads

A tensor is a pointer, a shape and strides. Read memory in order: a 64-byte cache line holds 16 floats, so walking a row-major 1080 × 1920 float image row by row needs about 129,600 line loads, while walking it column by column can need 16 times more. Use `size_t` for sizes and indices: the last index of a 3 × 30,000 × 30,000 tensor is 2,699,999,999, beyond the 2,147,483,647 an `int` can hold.

Do not oversubscribe cores: four sessions with eight threads each on an eight-core machine compete for time. Protect shared data with locks or atomics, or avoid sharing.

# Throughput and latency

Stages of 2, 8, 25 and 4 ms take 39 ms in sequence (25.6 fps). Running each stage on its own thread with bounded queues lets frames overlap, so throughput reaches 1,000 ÷ 25 = 40 fps, while each frame still takes about 39 ms from capture to result. Sign off on the p99 frame time over a long soak test, not the average.

# Plain C for microcontrollers

Tree models become nested `if` statements. Small networks become loops over `static const` arrays in flash: a 64 → 32 → 1 dense network is 2,113 floats, about 8.5 KB. No heap, no recursion, fixed-point arithmetic where there is no floating-point unit, and MISRA C rules.

# Tooling

CMake, warnings as errors, address, undefined-behaviour and thread sanitizers, clang-tidy, unit tests with recorded test vectors.

# Common mistakes

- Creating the session or allocating buffers inside the loop.
- Forgetting BGR to RGB, or feeding HWC to a CHW model.
- Not undoing letterbox padding and scale on the outputs.
- Keeping a pointer into a vector and then growing the vector.
- Debug build works, release build fails: usually undefined behaviour; rebuild with sanitizers.

# Check yourself

- Outputs differ from Python. Where do you look first? *Preprocessing: channel order, layout, resize, normalisation and data type.*
- Why mark a move constructor noexcept? *So std::vector moves elements when it grows instead of copying them.*
- What limits the throughput of a pipelined set of stages? *The slowest stage.*

=== cuda-gpu ===
# Why GPUs

A CPU has a few fast cores built for complicated, branching work. A GPU has thousands of simple cores that apply the same operation to many data elements at once. Matrix multiplication and convolution, the heart of neural networks, fit this perfectly. A GPU is not always faster, though: data must be copied to it and every kernel launch has a fixed cost, so small jobs can run better on the CPU.

Worked example, with illustrative speeds of 100 GFLOP/s for a CPU, 20 TFLOP/s for a GPU and a 16 GB/s link: multiplying two 1024 × 1024 matrices is about 2.15 billion operations, 21.5 ms on the CPU against 0.11 ms of GPU compute plus 0.79 ms to copy 12.6 MB. The GPU wins by a factor of about 24. For 64 × 64 matrices the CPU needs 5.2 µs, while the copies alone take 3.1 µs before the launch overhead, so the GPU gains nothing.

# The CUDA model

- **Host** is the CPU and its memory. **Device** is the GPU and its memory.
- A **kernel** is a function launched from the host that runs on the device in many **threads**.
- Threads are grouped in **blocks**; blocks form a **grid**. Threads in a block can share fast memory and synchronise.
- Each thread computes its index and handles one element, after a bounds check.

```cpp
__global__ void add(const float* a, const float* b, float* c, int n) {
    int i = blockIdx.x * blockDim.x + threadIdx.x;
    if (i < n) c[i] = a[i] + b[i];          // bounds check: the grid is rounded up
}
// host side
int threads = 256;
int blocks = (n + threads - 1) / threads;
add<<<blocks, threads>>>(d_a, d_b, d_c, n);
```

For a 1920 × 1080 image with 16 × 16 blocks you need 120 × 68 = 8,160 blocks; the last row of blocks overhangs the image by 8 rows, so 15,360 threads must do nothing.

# Warps and memory

Threads run in **warps** of 32 that execute one instruction stream. If threads of a warp take different branches, both paths run in turn. Memory levels, from fast to slow: registers, shared memory, caches, global memory, and host memory across the link.

Reads are fastest when neighbouring threads read neighbouring addresses (**coalesced**). A warp reading a[i] fetches 128 bytes for 128 useful; reading a[32i] fetches 1,024 bytes for the same 128, so only 12.5% of the traffic is useful.

Keep data on the GPU, batch transfers, and use pinned host memory for faster, asynchronous copies.

# What matters in deep learning practice

Most engineers do not write kernels; they use libraries such as cuDNN and frameworks such as PyTorch. What you need:

- `tensor.to("cuda")`, and keeping model and data on the same device.
- GPU calls are **asynchronous**. Synchronise before timing, or you time only the launch.
- **Batching** raises throughput; it also raises latency.
- **Mixed precision (FP16 or BF16)** roughly halves activation memory and uses faster maths units (FP32 master weights are usually kept for training); FP16 training needs a loss scaler.
- **Data loading** is the usual bottleneck when utilisation is low. With 60 ms of loading and 20 ms of compute in sequence the GPU is busy 25% of the time; four parallel loader workers bring it close to 100%.
- **Out of memory:** smaller batch with gradient accumulation, mixed precision, gradient checkpointing. Mixed-precision Adam needs about 16 bytes per parameter before activations, so 16 GB for a billion parameters.

# Inference engines and batching

TensorRT compiles a model for a specific GPU: layer fusion, FP16 or INT8, and tuned kernels. ONNX Runtime can use CUDA or TensorRT as a backend. **Dynamic batching** groups requests that arrive within a short wait. Worked example with a 50 ms target, 10 ms of other steps and a 10 ms wait: batch 8 at 24 ms gives a 44 ms worst case and 333 requests per second; batch 16 at 40 ms gives 400 per second but a 60 ms worst case, which breaks the target.

# Amdahl's law

If a fraction `p` of the work is sped up `n` times, the total speed-up is `1 / ((1 - p) + p / n)`. With 30 ms of preprocessing, 60 ms of inference and 10 ms of postprocessing, a 6 times faster engine gives only 2×, and even infinitely fast inference gives 2.5×. The part left on the CPU sets the limit.

# Monitoring

`nvidia-smi` shows utilisation and memory. A profiler splits time between data loading, transfer and compute.

# Common mistakes

- Timing without synchronising.
- Rounding the number of blocks down, so the tail of the data is never processed.
- Forgetting the bounds check, so extra threads write past the end of the buffer.
- Accumulating a loss tensor with its graph, so memory grows every step.
- Moving tensors back to the CPU inside the loop (`.item()` or printing each step), which forces a synchronisation.
- Choosing the batch size by throughput alone and breaking the latency target.

# Check yourself

- Utilisation is 30% during training. What do you check first? *The input pipeline: data loading and CPU preprocessing.*
- How many blocks of 256 threads cover 1,000 elements? *⌈1000 ÷ 256⌉ = 4, with a bounds check for the 24 extra threads.*
- Why is a GPU not always faster than a CPU? *Copies, launch overheads and small or branching work can outweigh its parallel compute.*

=== ecu-deploy ===
# The environment

An ECU (electronic control unit) is an embedded computer in a vehicle. A modern car has dozens of them. Small ECUs use microcontrollers with kilobytes to a few megabytes of memory and no operating system beyond a small real-time kernel. Driver-assistance computers use multi-core processors with accelerators. Putting a model on an ECU is less about the model and more about proving that it fits, always finishes in time, talks correctly on the bus and fails safely.

# Constraints

- **Memory:** flash for code and constants, RAM for data, limited stack.
- **Timing:** tasks run on fixed cycles (for example every 10 ms). Worst-case execution time must fit.
- **No dynamic allocation** in safety-related code. No recursion. Bounded loops.
- **Numerics:** often fixed point. Overflow and saturation are designed explicitly.

Worked example: a 10 ms task may use at most 7 ms. Reading inputs (0.4 ms), features (1.2), the model (2.5), a plausibility check (0.3) and writing outputs (0.2) total 4.6 ms worst case, leaving 2.4 ms of margin. Doubling the model step to 5.0 ms would make it 7.1 ms and break the allowance.

# Scheduling

Total CPU utilisation is the sum of WCET ÷ period over all tasks. Under **rate-monotonic** scheduling the shortest period gets the highest priority, and a set of n tasks is guaranteed schedulable if utilisation is at most n × (2^(1/n) − 1): about 0.780 for three tasks and 0.757 for four. Tasks of 1 ms every 5 ms, 2 every 10 and 5 every 20 use 0.65, so they are guaranteed. Above the bound the test is inconclusive, not failed: run a response-time analysis. Obtain WCET by measurement on the target under stress, supported by static analysis, never by averaging PC runs.

# Software architecture

| | AUTOSAR Classic | AUTOSAR Adaptive |
| --- | --- | --- |
| Hardware | Microcontrollers | High-performance processors |
| Style | Static, signal-based | Service-oriented, dynamic |
| OS | OSEK-style real-time OS | POSIX (Linux, QNX) |
| Typical use | Body, powertrain, sensors | Perception, planning, connectivity |

In Classic, application code lives in software components with **runnables**, connected through the run-time environment (RTE).

# Communication

- **CAN / CAN FD:** frames of up to 8 or 64 bytes. The lowest identifier wins arbitration. Signals are defined by start bit, length, byte order, scale and offset in DBC files.
- **Automotive Ethernet / SOME/IP:** for high-data-rate sensors and services.
- **LIN, FlexRay** for specific uses.

Worked example: a 16-bit signal with scale 0.05 and offset −40 decodes raw 3000 as 3000 × 0.05 − 40 = 110 and encodes 80 as (80 + 40) ÷ 0.05 = 2400. A 12-bit signed raw value of 0xF9C is 3996 − 4096 = −100, so −10.0 at scale 0.1; without sign extension it would wrongly read 399.6.

Bus load matters too. Illustratively, 2,000 frames per second of about 125 bits each fill half of a 500 kbit/s bus. Protect safety-relevant messages with an **alive counter** and a checksum (end-to-end protection), and handle the counter wrapping from its maximum back to 0.

# The test ladder

MIL (model in the loop), SIL (software), PIL (processor), HIL (hardware), then vehicle. Recorded drives are replayed for regression testing: 500 hours at 20 times real time on 10 PCs takes 2.5 hours in SIL, but 250 hours on two real-time HIL rigs, so HIL is kept for timing-critical and selected scenarios.

# Standards

- **MISRA C / C++:** coding rules, with documented deviations.
- **Automotive SPICE (ASPICE):** process capability, traceability.
- **ISO 26262:** functional safety, ASIL A to D.
- **ISO 21448 (SOTIF):** safety of the intended function, important for ML performance limits such as heavy rain.
- **ISO/SAE 21434:** cybersecurity.

# Putting a model on an ECU

1. Fit the budget: small model, quantised or fixed point.
2. Convert to C. Verify back to back against the reference.
3. Wrap as a software component with defined inputs, outputs and timing.
4. Measure WCET, stack and memory on target.
5. Add input plausibility checks, output monitoring, debouncing and a safe state.

Debouncing turns flickering raw outputs into a stable decision, at the cost of delay. With 50 ms cycles, requiring 20 consecutive "blocked" outputs delays a real warning by 1 s; requiring 10 halves that but may let through too many false reports. Pick the value that meets both requirements, using logged data as evidence.

# Common mistakes

- Missing sign extension or the wrong byte order when unpacking signals.
- Accumulators and timers that overflow: a uint16_t timer wraps from 65,535 to 0.
- Large local arrays that overflow a small task stack.
- Reading a variable shared with an interrupt without protection, or without `volatile`.
- Floating-point maths on a chip without an FPU.
- Judging timing by averages instead of the worst case on the target.

# Check yourself

- Why is the bound test "inconclusive" above n × (2^(1/n) − 1)? *It is a sufficient condition only; a response-time analysis may still show the set is schedulable.*
- What does an unchanged alive counter tell a receiver? *The sender has stopped updating, so the data is stale even if it looks valid.*
- Where does final WCET evidence come from? *Measurement on the target hardware under worst-case conditions, backed by analysis.*

=== cloud-deploy ===
# What interviewers check

Cloud deployment questions test whether you can turn a model into a service that stays up, scales with traffic, costs what it should and is safe to change. The ideas below are the same on every provider. Provider-specific services, names and set-up steps are covered in the **Cloud AI platforms** module (one topic per major provider, plus a topic on choosing between them), so this summary stays neutral.

# The building blocks

- **Container:** your code, dependencies and system libraries in one image.
- **Registry:** where images are stored and versioned.
- **Orchestrator (Kubernetes):** runs containers, restarts them, scales them, routes traffic.
- **Managed ML endpoint:** upload a model and get an autoscaled URL with monitoring built in.
- **Serverless:** functions or containers that scale to zero and bill per request.

# A minimal model service

```python
from fastapi import FastAPI
app = FastAPI()
model = load_model()                 # once, at start-up

@app.get("/health")
def health(): return {"ok": True}

@app.post("/predict")
def predict(item: Item): return {"score": float(model.predict(item.features))}
```

```dockerfile
FROM python:3.12-slim
COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt
COPY . .
CMD ["uvicorn", "app:app", "--host", "0.0.0.0", "--port", "8080"]
```

Order matters: dependencies first, code last, so a code change rebuilds a 2 MB layer in seconds instead of reinstalling a 900 MB one. Bind to 0.0.0.0, pin versions instead of `latest`, and keep the service **stateless** so any replica can answer any request.

# Choosing where to run

| Option | Good for | Watch out for |
| --- | --- | --- |
| Serverless | Low or spiky traffic, small models | Cold starts, limits, GPUs |
| Managed endpoint | Getting live fast, built-in scaling | Unit cost, less control |
| Kubernetes | Many services, GPUs, full control | Needs operating skills |
| Batch job | Predictions that can wait | Not for interactive use |

Worked example with made-up prices: an always-on endpoint at 0.50 an hour costs about 365 a month; serverless at 0.0001 per request breaks even at 3,650,000 requests a month. An internal tool with 600 requests a month pays 0.06 serverless; a service with 10 million pays 1,000 serverless and should stay always-on.

# Scaling

- **Horizontal:** more replicas. `desired = ceil(current * metric / target)`.
- **Vertical:** bigger machines.
- Scale on a metric that tracks load: requests per second, queue length, GPU utilisation.
- Readiness probes keep traffic away until the model is loaded; minimum replicas hide cold starts.

Worked example: four pods at 90% CPU with a 60% target become ceil(6.0) = 6; six pods at 30% would drop to 3 but stay at the minimum of 4. For slow work, use a **queue**: with 10 jobs arriving per second and 8 workers finishing one each per second, 1,200 jobs are waiting after 10 minutes. Scale workers on queue length.

Memory must be sized too: two worker processes, each with its own 1.5 GB model and 0.3 GB of runtime, plus 0.4 GB of server overhead, need 4.0 GB. A 2 GB limit ends in OOMKilled restarts.

# Reliability and release

Load balancer, health checks, rate limiting, timeouts and retries with capped exponential back-off and jitter. Give every dependency a timeout and a fallback: capping a feature lookup at 40 ms keeps a 100 ms budget intact even when that lookup sometimes takes 300 ms. Availability targets translate into minutes: 99.9% over 30 days allows 43.2 minutes of downtime, and two 99.9% services in series give about 99.8%.

Release with rolling, blue-green or canary deployments and keep rollback to one step. Define infrastructure as code and deploy through CI/CD. Drain in-flight requests when a pod is stopped, and make job-creating calls idempotent so retries do not double-charge.

# Cost

Right-size, autoscale, scale to zero. Spot or preemptible capacity for training and batch work. Cheaper models: quantise, distil, batch, cache. Worked example with an illustrative 3.00 per GPU-hour: two always-on GPUs at 8% utilisation cost 4,380 a month for a million predictions, 4.38 per thousand; one batched GPU halves it, and switching off at night halves it again.

# Security

Secrets in a secret manager, least-privilege roles, private networking, authentication on every endpoint, no personal data in logs.

# Common mistakes

- Loading the model inside the request handler.
- Keeping session state in one replica’s memory.
- Scaling a GPU service on CPU, or a queue worker on anything but queue length.
- Retrying immediately and in lock-step, which multiplies load on a struggling dependency.
- Planning pods for ten times the traffic and forgetting the database connections and quotas they share.

# Check yourself

- Why scale a queue worker on queue length? *CPU can look normal while the backlog, and the waiting time, keep growing.*
- What does a readiness probe protect against? *Traffic reaching a pod before its model has loaded.*
- Where are provider-specific services covered? *In the Cloud AI platforms module.*

