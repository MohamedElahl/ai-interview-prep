=== azure-ai ===
# What interviewers check

*As of December 2026. Azure product names and features change often; check the current Microsoft Learn documentation before relying on any detail.*

Roles that touch Azure expect you to know which service does what, how a model gets from a training job to a safe production endpoint, how identities replace keys, and where the money goes. Nobody expects you to remember prices or quotas. They expect a clear method and sensible defaults.

# Two platforms, one cloud

Azure has two main homes for AI work. **Azure Machine Learning** is built around the lifecycle of your own models: a **workspace** holds data assets, environments, jobs, models and endpoints, and connects to a storage account, a container registry, a key vault and Application Insights. **Microsoft Foundry**, the current name of what was Azure AI Foundry and before that Azure AI Studio, is built around applications that use deployed foundation models: a **Foundry resource** with **projects**, a **model catalogue**, model **deployments**, **Foundry Agent Service**, **evaluations** and **guardrails**. Many teams use both, and both sit inside the usual Azure structure of **subscriptions** (billing and quota boundary), **resource groups** and **regions**.

# Compute, jobs and pipelines

Development happens on a **compute instance**, a personal VM that should have idle shutdown. Training and batch work run on a **compute cluster** that scales between a minimum and a maximum number of nodes; a minimum of 0 means idle clusters cost nothing. **Serverless compute** provides a VM per job without a cluster, and **Kubernetes compute** attaches an existing AKS cluster.

A **command job** runs a script inside an **environment** (image plus packages) and logs metrics and models with MLflow. A **pipeline** chains reusable **components** such as prepare, train and evaluate. Trained models are **registered** with a version, and a **registry** shares models, components and environments across workspaces, so dev, test and prod deploy the exact same artefact.

# Serving: online and batch

A **managed online endpoint** gives a stable URL and authentication; behind it run one or more **deployments**, each with a model version, environment, VM size and instance count. You can **split traffic** (for example 90/10), **mirror** a copy of traffic to a new deployment without returning its answers, and **autoscale** on metrics or schedules. A **batch endpoint** runs scoring as an asynchronous job over files or tables on a cluster that can scale to zero, writing results to storage.

**Worked example: blended error rate.** Blue takes 80% of traffic with 1% errors; green takes 20% with 5% errors. Overall: 0.8 × 1% + 0.2 × 5% = 0.8% + 1.0% = **1.8%**. Green alone almost doubles the error rate, which is why traffic shifts happen in small steps with a rollback trigger, and why the old deployment stays until the new one has proved itself.

**Worked example: batch against always-on.** Scoring 10 million records a night at 2,000 records per second per node takes 5,000 node-seconds, about 1.4 node-hours. At an illustrative 2.00 per node-hour that is about 2.80 a night, about 84 a month. Keeping two online instances up all month for the same job would cost 720 × 2 × 2.00 = **2,880**, roughly 34 times more, because online endpoints pay for waiting.

# Foundry: models, agents and safety

To use a catalogue model, you **deploy** it in your Foundry resource. The **deployment type** decides how you pay and where processing may happen: **Standard** pay-per-token deployments with Global, Data Zone or regional processing; **Provisioned** deployments that reserve **provisioned throughput units (PTUs)** for predictable latency at steady, high volume; and **Batch** for large asynchronous request files. Availability differs by model and region.

**Worked example: pay per token or provisioned.** With made-up prices of 2.00 per million input tokens, 8.00 per million output tokens and 1,000 a month per unit handling 50,000 tokens per minute: an app using 120 million input and 20 million output tokens a month pays 120 × 2 + 20 × 8 = **400** per token. Its peak of 120,000 tokens per minute needs ceil(120,000 / 50,000) = 3 units, **3,000** a month. Pay per token wins. At 1,000 million input and 300 million output tokens it would cost 4,400, and provisioned becomes cheaper.

**Foundry Agent Service** runs agents that combine a model, instructions and tools, either declared as prompt agents or packaged as your own container (hosted agents). Every agent acts through an identity, so its tools can only reach what that identity may reach. **Evaluations** score a fixed test set for quality, such as groundedness and relevance, and for safety, before every release. At run time, **guardrails** apply **content filters** and **Prompt Shields** against user prompt attacks and document attacks, built on **Azure AI Content Safety**.

# Identity, networking and cost

Use **Microsoft Entra ID** (formerly Azure Active Directory) everywhere. Workloads get **managed identities**, either system-assigned (deleted with the resource) or user-assigned (shareable). Permissions come from **RBAC** role assignments scoped as narrowly as possible: **Foundry User** on a project, a data reader role on one storage account. Microsoft recommends Entra ID authentication over keys, because a key grants full access without role restrictions. Secrets that must exist go in **Key Vault**.

For networking, **private endpoints** place services on private IPs in your virtual network; then disable public access. For cost: minimum 0 nodes, idle shutdown, right-sized endpoints, batch for bulk work, budgets with alerts, tags per team and environment, and early **quota** checks, because GPU quota is set per subscription, region and VM family.

| Need | Azure service |
| --- | --- |
| Train and track your own model | Azure Machine Learning jobs, pipelines, MLflow |
| Serve it per request | Managed online endpoint |
| Score large data on a schedule | Batch endpoint |
| Use a foundation model or build an agent | Microsoft Foundry deployments and Foundry Agent Service |
| Workload identity | Managed identity with RBAC |

# Common mistakes

- Treating Azure Machine Learning and Microsoft Foundry as competitors instead of tools for different parts of the job.
- Leaving compute instances running and clusters at a minimum above 0.
- Switching 100% of traffic to a new deployment at once and deleting the old one.
- Using an online endpoint for nightly bulk scoring.
- Putting API keys in code or config instead of using managed identities and roles.
- Granting Owner or Contributor where a narrow data or Foundry role is enough.
- Buying provisioned throughput for low or irregular volume.
- Discovering GPU quota limits on launch day.
- Turning content filters off because of a few false positives instead of tuning them with evidence.

# Check yourself

- Where does a nightly job that scores every customer belong, online or batch? *Batch endpoint: nobody waits, and the cluster scales to zero.*
- At a 90/10 split, blue has 1% errors and green 11%. Overall error rate? *0.9 × 1% + 0.1 × 11% = 2%.*
- Why prefer a managed identity over an API key? *No secret to leak or rotate, and access can be scoped by role and audited.*

=== aws-ai ===
# What interviewers check

*As of December 2026. AWS service names, limits and prices change often; check the current AWS documentation before relying on any detail.*

AWS-focused roles expect you to pick the right inference option for a traffic pattern, explain how a model travels from training to an approved, safely rolled-out endpoint, build generative AI features on Bedrock, and write IAM permissions that follow least privilege. Exact prices and limits are not the point; a clear method is.

# The map

**Amazon SageMaker AI** is AWS’s service for building, training and deploying your own models. It was called Amazon SageMaker until December 2024; that name now covers a wider data, analytics and AI platform, built around SageMaker Unified Studio, which includes SageMaker AI. **Amazon Bedrock** gives managed API access to foundation models from several providers, with **Knowledge Bases** for RAG, **Guardrails** for safety, and agent tooling. For your own containers there are **AWS Lambda**, **Amazon ECS with AWS Fargate** and **Amazon EKS**. **Amazon S3** holds data and model artefacts, and **IAM** decides who may do what. Organisations usually put dev, test and prod in separate **AWS accounts**.

# Training

A **training job** runs a container and your script on the instance type and count you choose, reads input channels from S3, writes the model artefact back to S3 and then shuts the instances down. It acts through an **execution role**. **Managed spot training** uses spare capacity at a lower price; instances can be reclaimed, so the job must save **checkpoints**. Large models use distributed training across instances. GPU instance types need **service quota** in the region, which should be checked well before it is needed.

# Four ways to serve with SageMaker AI

| Option | Fits | Watch out for |
| --- | --- | --- |
| Real-time | Steady, low-latency traffic | Pays for instances while idle |
| Serverless | Intermittent or unpredictable traffic | Cold starts, tighter limits |
| Asynchronous | Large payloads, long processing, queued | Results arrive later in S3 |
| Batch transform | Offline scoring of whole datasets | No endpoint; job latency |

A real-time endpoint is built from a **model** (artefact plus container), an **endpoint configuration** with one or more **production variants** (model, instance type, count, traffic weight) and the **endpoint** itself. Autoscaling follows traffic, and deployment guardrails such as canary or linear traffic shifting with alarm-based rollback limit the damage of a bad release.

**Worked example: sizing with Little’s law.** At a peak of 200 requests per second and 150 ms latency, 200 × 0.15 = **30** requests are in flight on average. If one instance handles 4 concurrent requests and you plan for 75% utilisation, each instance carries 3, so you need 30 / 3 = **10** instances at peak. At night, 20 requests per second gives 3 in flight and 1 instance, but production keeps at least 2 for availability. Autoscaling between 2 and 10 follows the daily curve.

# Pipelines and the Model Registry

**SageMaker Pipelines** chains processing, training, evaluation, **condition** and registration steps and records every execution. The **Model Registry** stores **model packages** (versions) in a **model package group**, each with metrics and an approval status: `PendingManualApproval`, `Approved` or `Rejected`. A common flow: the condition step registers a version only if it beats a threshold; a reviewer or an automated check approves it; the approval event triggers CI/CD to deploy to staging and then production with a gradual traffic shift. Rollback means redeploying the previous approved version.

# Bedrock

You call foundation models through one API, usually billed per token, with options for reserved throughput and batch inference. **Knowledge Bases** ingest documents, typically from S3, chunk and embed them into a vector store and retrieve passages with citations. **Guardrails** check inputs and outputs with content filters, denied topics, word filters and sensitive-information masking. For agents, the original **Bedrock Agents** service, now called **Agents Classic**, stopped accepting new customers on 30 July 2026 and is in maintenance mode; AWS recommends **Amazon Bedrock AgentCore** for new agent work.

**Worked example: token cost.** 50,000 conversations a month, each with 8,000 input and 1,000 output tokens, at made-up prices of 3.00 and 15.00 per million: input 400 million tokens → 1,200; output 50 million → 750; total **1,950**. Trimming retrieved context by 2,000 tokens per conversation saves 100 million input tokens, **300** a month, if evaluation shows quality holds.

# Containers and identity

**Lambda** suits short, event-driven work such as validating input and calling a model API. **ECS on Fargate** runs steady container services behind a load balancer without managing servers. **EKS** suits GPU serving with custom stacks or an existing Kubernetes platform. Each gets its own role: a Lambda **execution role**, an ECS **task role**, and for EKS pods **EKS Pod Identity** or **IAM roles for service accounts**.

IAM **denies by default**; a request is allowed only if a policy allows it and **no explicit deny** matches. Least privilege means specific actions on specific resource ARNs, not `sagemaker:*` on `*`. **IAM Access Analyzer** helps find unused or broad access, and **CloudTrail** shows what was actually called. For networking, **VPC endpoints** (PrivateLink) keep traffic to S3, SageMaker AI and Bedrock off the public internet. For cost, use budgets with alerts, tags, right-sizing, spot training and the cheapest inference option that meets the latency need.

# Common mistakes

- Running a real-time endpoint for traffic that is rare or could wait; serverless, async or batch would cost far less.
- Sizing endpoints by average traffic instead of peak, or with no headroom.
- Spot training without checkpoints.
- Deploying straight from a training run with no evaluation gate, registry version or approval.
- Broad policies such as `s3:*` on `*`, shared roles across workloads, or access keys baked into images.
- Starting new agent projects on Agents Classic instead of AgentCore.
- Ignoring tokens: long prompts and retrieved context drive most Bedrock cost.
- Discovering GPU quota limits on launch day.

# Check yourself

- 400 requests per second at 200 ms; 8 concurrent per instance at 80% utilisation. Instances? *80 in flight / 6.4 = 12.5, so 13.*
- A policy allows an action and another explicitly denies it. Result? *Deny: an explicit deny always wins.*
- Large video files, 10 minutes each, a few hundred a day. Which inference option? *Asynchronous inference.*

=== gcp-ai ===
# What interviewers check

*As of December 2026. Google Cloud renamed many AI products in April 2026 and names, limits and prices keep changing; check the current Google Cloud documentation before relying on any detail.*

Google Cloud roles expect you to know where training, serving and agents live, when Cloud Run, GKE or a managed endpoint is the better home for a model, when BigQuery ML is enough, and how service accounts replace keys. Expect older names in conversation: many people still say Vertex AI.

# A renamed platform

**Gemini Enterprise Agent Platform**, usually shortened to **Agent Platform**, is the current name of what was **Vertex AI** until April 2026. Most features carried over under new names: **Managed Training** for custom training jobs, **Agent Platform Pipelines**, the **Model Registry**, **endpoints** for online inference, **Batch Inference**, **Model Garden**, **Agent Studio** (formerly Vertex AI Studio) and **Agent Runtime** (formerly Agent Engine). Some SDK packages and IAM role IDs still use `aiplatform`. Around the platform sit **Cloud Run**, **GKE**, **BigQuery** with **BigQuery ML**, **Cloud Storage** and **IAM**. Resources are grouped in **projects**, which hold billing, quotas and permissions.

# Training, registry and serving

A **custom training job** runs your code in a prebuilt or custom container on the machine types and accelerators you choose, reads from Cloud Storage or BigQuery, writes the model to Cloud Storage and runs as a **service account**. Compute exists only for the job. **Spot VMs** cut cost if the code checkpoints, and hyperparameter tuning runs many trials.

Trained models are uploaded to the **Model Registry** as versions. To serve online you **deploy** a model to an **endpoint** with a machine type, optional accelerator and **minimum and maximum replicas**; one endpoint can host several models with a **traffic split**, so a new version can take 10% of traffic while clients keep the same URL. **Batch Inference** scores whole datasets from Cloud Storage or BigQuery with no endpoint at all.

**Worked example: planning a batch job.** Score 3.6 million rows within 2 hours, with one replica scoring 100 rows per second. One replica handles 100 × 7,200 = 720,000 rows in 2 hours, so you need 3,600,000 / 720,000 = **5** replicas. Run time is 3,600,000 / 500 = 7,200 s = 120 minutes. At a made-up 3.00 per replica-hour the job costs 5 × 2 × 3.00 = **30.00**. Ten replicas would finish in an hour for the same 30.00: parallelism buys time, not savings. With a quota of only 4 replicas the job takes 150 minutes and misses the deadline.

**Agent Platform Pipelines** run workflows defined with the **Kubeflow Pipelines** SDK or **TFX**, record each step’s inputs and outputs, and skip cached steps. A typical loop: train, compare with the current model, register a better version, deploy with a small traffic share through CI/CD such as Cloud Build, and use **model monitoring** to detect **skew** and **drift**, which can trigger retraining.

# Generative AI and agents

**Model Garden** lists first-party, partner and open models to try, tune and deploy, either as managed APIs or onto your own endpoints. **Agent Studio** is for designing and testing prompts and tuning, and **Agent Platform Evals** (formerly the Gen AI evaluation service) score outputs on test sets. **Agent Runtime** hosts agents in production with **Sessions** and **Memory Bank**; agents are often built with the open-source **Agent Development Kit (ADK)**. **Agent Search** (formerly Vertex AI Search), **Vector Search** and **RAG Engine** cover retrieval. Every agent runs as a service account, so its roles set what its tools can reach.

# Cloud Run and GKE

**Cloud Run** runs a container image behind an HTTPS URL, scales with requests and down to zero, and can attach a GPU. You set **concurrency**, **min and max instances**, CPU and memory. It suits spiky traffic and small teams. **GKE** gives managed Kubernetes with GPU node pools and autoscalers; pods get credentials through **Workload Identity Federation for GKE**. It suits many services, custom serving stacks and GPU sharing, for teams that can operate Kubernetes.

**Worked example: Cloud Run instances.** At 40 requests per second and 500 ms each, 40 × 0.5 = **20** requests are in flight. With concurrency 10, that is **2** instances. Overnight the service scales to zero and costs nothing, but the first morning request pays a cold start while the model loads; a minimum of 1 instance during business hours trades a little cost for steady latency.

# BigQuery ML

**BigQuery ML** trains models with `CREATE MODEL`, checks them with `ML.EVALUATE` and scores with `ML.PREDICT`, all in SQL and without moving data. It fits regression, classification, clustering and forecasting on warehouse data used by analysts. A **remote model** points at an Agent Platform endpoint through a connection, so SQL can drive inference by larger models. Watch for training–serving skew: a feature computed differently at scoring time runs without error and silently returns worse predictions.

# Identity, networking and cost

An IAM policy binds a **principal** to a **role** on a **resource**. Prefer predefined or custom roles to the basic Owner, Editor and Viewer. Workloads run as dedicated **service accounts**; avoid downloadable keys by using attached service accounts, Workload Identity Federation for GKE, and Workload Identity Federation for external CI. **VPC Service Controls** put services inside a perimeter that blocks data copying even with valid credentials, and **Private Service Connect** keeps traffic private. For cost, use budgets with alerts, labels, scale to zero where possible, batch over online, Spot VMs for training, committed use discounts for steady load, and early accelerator **quota** checks.

| Need | Google Cloud option |
| --- | --- |
| Managed model serving with traffic splits | Agent Platform endpoint |
| Any container, spiky traffic | Cloud Run |
| Full Kubernetes control, shared GPUs | GKE |
| Whole-dataset scoring | Batch Inference |
| Simple models next to warehouse data | BigQuery ML |

# Common mistakes

- Treating Vertex AI and Agent Platform as different products, or following an old tutorial without checking current names.
- Online endpoints for work that could be batch.
- Minimum 0 replicas on a latency-critical service, or high minimums in dev.
- Service account keys in CI or containers instead of federation.
- Basic roles such as Editor for workloads; one service account shared by everything.
- Promising batch deadlines without checking accelerator quota.
- Changing a feature definition in the scoring query of a BigQuery ML model.

# Check yourself

- What is Agent Runtime? *The service that hosts agents in production; formerly Agent Engine.*
- 80 requests per second at 500 ms with concurrency 10: how many Cloud Run instances? *40 in flight / 10 = 4.*
- How should a GKE pod get credentials for Cloud Storage? *Workload Identity Federation for GKE, with a narrow role on that bucket.*

=== cloud-ai-choice ===
# What interviewers check

*As of December 2026. Cloud products are renamed, extended and repriced often; the mappings below were checked against each provider’s documentation at that date. All prices in this topic are made up for practice.*

Design interviews rarely ask "which cloud is best". They ask you to translate a design between providers, choose a serving shape from requirements, estimate capacity and cost with stated assumptions, and explain how you would keep it secure and portable enough. The skill is a method, not memorised prices.

# One architecture, three vocabularies

The three big providers offer the same building blocks under different names. Concepts transfer; limits, regions and features do not, so always check the current docs.

| Need | Azure | AWS | Google Cloud |
| --- | --- | --- | --- |
| ML platform for your own models | Azure Machine Learning | Amazon SageMaker AI | Gemini Enterprise Agent Platform (formerly Vertex AI) |
| Foundation models and agents | Microsoft Foundry | Amazon Bedrock, Bedrock AgentCore | Model Garden, Agent Runtime |
| Managed Kubernetes | AKS | EKS | GKE |
| Serverless containers or functions | Container Apps, Functions | Lambda, ECS on Fargate | Cloud Run |
| Object storage | Blob Storage | S3 | Cloud Storage |
| Workload identity | Managed identity | IAM role | Service account |
| Secrets | Key Vault | Secrets Manager | Secret Manager |
| Private access | Private Link | PrivateLink, VPC endpoints | Private Service Connect |

# Choosing a serving shape

There are four shapes. A **hosted model API** (Foundry, Bedrock, Model Garden) is billed per token and needs no servers. A **managed endpoint** hosts your own model with scaling, versions and traffic splits. **Containers on Kubernetes** give the most control, GPU sharing and portability, with the most operations work. **Serverless** options charge per use and scale to zero, at the cost of cold starts and tighter limits. Ask in order: does anyone wait for each answer (if not, use batch); what is the traffic shape; how strict is first-request latency; what hardware does the model need; and what can the team operate.

# Capacity from traffic

**Little’s law** says requests in flight equal arrival rate times latency. Divide by the concurrent requests one instance handles and by a target utilisation such as 70%, then round up. Size from the peak, keep at least two instances where availability matters, and sum **replica-hours** over the day to estimate cost.

**Worked example: a daily curve.** Latency 200 ms, 4 concurrent requests per instance, minimum 1 instance. Eight night hours at 5 requests per second need 1 instance (1 in flight); ten day hours at 60 need 3 (12 in flight); six evening hours at 30 need 2 (6 in flight). That is 8 + 30 + 12 = **50** replica-hours a day, against 72 for a fixed fleet of 3. At an illustrative 1.00 per replica-hour, that is 1,500 against 2,160 a month.

# GPUs and quotas

GPU capacity is limited per account, region and GPU type, availability varies by region, and the model plus its working memory (for LLMs, the KV cache) must fit. Request quota early in a primary and a backup region that both meet residency rules, reserve capacity only for windows that must not fail, use spot capacity with checkpoints for training, and consider quantisation, smaller models or a hosted API to avoid scarce GPUs. Capping GPUs per region spreads risk but must respect data residency when routing.

# Cost drivers and controls

The big drivers are idle accelerator hours, tokens on hosted APIs, storage copies, data transfer between regions or clouds, and logging volume. Controls exist on every cloud: tags or labels and budgets with alerts; scale to zero and idle shutdown; right-sizing; batch or serverless where they fit; commitments only for load you keep busy; and fewer tokens through shorter prompts, fewer retrieved passages, caching and routing, always checked against an evaluation set.

**Worked example: always-on or serverless.** Twelve quiet hours at 0 requests per second and twelve at 10, 200 ms each. Always-on at a made-up 1.00 per instance-hour keeps at least 1 instance: 24 instance-hours a day, **720** a month. Serverless at 2.00 per million requests plus 0.0001 per compute-second: 432,000 requests a day cost 0.864, and 86,400 compute-seconds cost 8.64, so 9.504 a day, **285.12** a month. At a steady 50 requests per second the answer flips: 2,160 always-on against 2,851.20 serverless. The traffic shape decides, not the provider.

# Security everywhere

Five rules carry across clouds: workload identities with no long-lived keys; least privilege with one identity per workload and environment; secrets in a managed store; private endpoints with public access disabled; and audit logs plus guardrails and evaluations for generative AI. AI adds its own risks: prompt injection through user input or retrieved documents, retrieval that ignores user permissions, unpinned models and images, and cost attacks, which call for rate limits and usage alerts.

# MLOps across clouds and lock-in

Standardise what should behave the same: container images with a common serving interface, a neutral tracking and registry tool such as MLflow, infrastructure as code, and shared evaluation sets and metrics. Use each cloud’s managed services inside that frame. Treat **lock-in as a cost to weigh**: managed services save time now; data, identity design and proprietary services such as agent runtimes and vector stores are what make moving hard later. Keep a short exit plan rather than paying for full portability you may never use. For resilience, two regions on one cloud usually give most of the benefit of multi-cloud with far less complexity.

# Common mistakes

- Assuming equivalent services have the same limits, features or regional availability.
- Quoting exact prices from memory instead of stating illustrative unit prices and showing the method.
- Sizing from average traffic with no headroom; ignoring cold starts for latency-critical paths.
- Requesting GPU quota in launch week.
- Committing to reserved capacity for bursty or rare workloads.
- Multi-cloud "for resilience" without the people to operate it.
- Moving a prompt to another provider’s model without re-running the evaluation set.
- Shared admin identities and long-lived keys across environments.

# Check yourself

- Name the managed Kubernetes services of Azure, AWS and Google Cloud. *AKS, EKS and GKE.*
- 120 requests per second at 250 ms, 4 concurrent per instance at 75% utilisation: how many instances? *30 in flight / 3 = 10.*
- When does serverless beat always-on? *When traffic is low or intermittent enough that idle instance-hours cost more than per-use charges.*

