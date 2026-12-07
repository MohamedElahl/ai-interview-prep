=== pandas-numpy ===
# What interviewers check

Data roles test pandas and NumPy live: filter, group, join and clean a small table while explaining what you check. Expect concept questions on broadcasting, `loc` versus `iloc`, missing values, `agg` versus `transform`, speed and leakage.

# NumPy: fast arrays

A NumPy array holds values of **one type** in one block of memory, so arithmetic runs in compiled code: `prices * 1.14` updates a million prices without a Python loop. Know `shape`, `ndim` and `dtype`; slicing (`a[1:4]` excludes index 4); 2D indexing `m[row, col]`; and boolean masks `a[a > 10]`.

Aggregations take an `axis`, and the axis you pass is the one that disappears. For weekly sales of 3 shops over 4 weeks (shape (3, 4)), `sum(axis=1)` gives one total per shop and `mean(axis=0)` one average per week.

# Broadcasting

Arrays of different shapes combine if, comparing from the right, each pair of dimensions is equal or one is 1. A (100, 3) matrix minus its column means (shape (3,)) subtracts the right mean from every row. That is how standardisation is one line:

```python
Z = (X - X.mean(axis=0)) / X.std(axis=0)
```

Worked example: ages 20, 30, 40 have mean 30 and standard deviation 8.165, so they become −1.22, 0 and 1.22. A constant column has standard deviation 0 and must be handled explicitly, or you get NaN. Watch silent surprises: (3, 1) plus (4,) quietly becomes (3, 4).

# pandas: tables with labels

A DataFrame is a table of typed columns with an index. First look: `shape`, `head()`, `info()`, `isna().sum()`, `describe()`. Select columns with `df["col"]`, rows with conditions combined by `&` and `|` in brackets, by label with `loc` and by position with `iloc`. Assign to filtered rows only with `.loc`; chained assignment may change a copy.

# Cleaning

Typical problems: numbers stored as text ("1,250"), dates as strings, missing values and placeholders ("N/A", −1), duplicates, inconsistent labels ("Cairo", "cairo ") and outliers. Fix types with `pd.to_numeric(errors="coerce")` and `pd.to_datetime`, normalise text with `str.strip().str.lower()`, remove duplicates by the business key, and **count** what failed to convert.

Missing values: measure with `isna().mean()`, then drop or impute deliberately (median for skewed numbers, "unknown" for categories), often with an indicator column. Fit fill values on training data only.

# Grouping, joining, reshaping

`groupby` splits, applies and combines. Named aggregation is clearest:

```python
df[df.status == "paid"].groupby("month").agg(
    revenue=("amount", "sum"), orders=("amount", "size"), customers=("customer", "nunique"))
```

Worked example: paid January orders of 100, 50 and 20 from customers a, b and a give revenue 170, 3 orders and 2 customers. `transform` returns one value per original row; `pivot_table` reshapes long to wide and `melt` wide to long.

`merge` works like SQL joins. Duplicate keys on the side that should be unique multiply rows: 1,000 orders became 1,180 rows and revenue rose from 50,000 to 59,000. Use `validate="many_to_one"` and compare row counts.

# Speed and memory

Replace `apply` and `iterrows` with vectorised expressions, `np.where` and the `str` and `dt` accessors. Load only needed columns, use `category` for repeated text and smaller numeric types, read big files in chunks, and measure before optimising. A float64 array of 10 million values takes 80 MB.

# Common mistakes

- Chained assignment instead of `.loc`.
- Join explosions from duplicate keys.
- `groupby` silently dropping rows with a missing key (use `dropna=False`).
- Text sorting ("100" before "20") because numbers are stored as strings.
- Leakage: statistics or rolling features computed with future or test data (shift before rolling).

# Check yourself

- What does `sum(axis=0)` return for a (3, 4) array? *Four column totals.*
- How do you set a value on filtered rows safely? *With `df.loc[condition, column] = value`.*
- A left join increased the row count. Why? *Duplicate keys in the right table.*

=== scraping-apis ===
# What interviewers check

Data roles often collect their own data. Interviewers look for three things: respect for the source (terms, robots.txt, rate limits), robustness (timeouts, retries, validation) and a clean pipeline that separates fetching, parsing and loading.

# How the web delivers data

A request has a method (GET reads, POST sends), a URL and headers; the response has a status code, headers and a body. Status classes: **2xx** success, **3xx** redirect, **4xx** your request is wrong (404 not found, 401/403 permission, **429 too many requests**), **5xx** server failure.

**APIs** return structured data, usually JSON, for programs; they are documented and stable. **Scraping** extracts data from HTML pages made for people, and breaks when the layout changes. Always look for an API, a data feed or a downloadable dataset first, and open the browser’s network tab: many pages load their data from a JSON API you can call directly.

# Parsing HTML

HTML is a tree: `<table>` holds `<tr>` rows of `<td>` or `<th>` cells; elements carry classes and ids. BeautifulSoup finds elements with `find`, `find_all` or CSS selectors (`div.product span.price`); `pd.read_html` returns every table on a page as a list of DataFrames. Select fields **inside each record** (each product card) so a missing field cannot shift names onto the wrong prices.

# Calling APIs

```python
r = requests.get(url, params={"page": page}, headers=auth, timeout=10)
r.raise_for_status()
data = r.json()
```

Always set a timeout, read keys from environment variables, and follow pagination (page numbers, offsets or cursors) until there is no next page; cursors stay correct when records are added while you page. Nested JSON is flattened with `pd.json_normalize`; choose the grain first, for example one row per order item.

Worked example: 341 items at 25 per page need 14 requests. Two orders with 2 and 1 items flatten to 3 rows.

# Politeness and retries

Respect terms and robots.txt, add a delay between requests, identify your client, cache raw responses and avoid personal data without a lawful reason. Politeness is about the total rate: ten parallel workers each waiting 2 seconds hit a site ten times as often as one.

Retry only temporary failures (timeouts, 429, 5xx), a few times, with exponential back-off: `delay × 2^attempt`, for example 1, 2 and 4 seconds, honouring Retry-After. Do not retry 400 or 404.

Timing example: 120 pages, 2-second delay and 0.5-second responses take about 119 × 2 + 120 × 0.5 ≈ 298 seconds.

# Cleaning and validating

Scraped values are text: remove currency and thousands separators, convert with `errors="coerce"`, parse dates with an explicit format (03/04 means different things in different countries) and count failures. Validate every run: row counts, share of missing fields, value ranges, duplicates. A jump from 0.4% to 38% missing prices means the layout changed; stop before loading, fix the selector and re-parse the stored raw pages.

# Pipelines

Fetch (store raw responses with timestamps), parse, validate, load, alert. Daily refreshes should be incremental: with 200,000 records, 1,500 daily changes and 100 per page, an `updated_since` request needs 15 calls instead of 2,000. Save the last-success timestamp only after the load succeeds, and run a periodic full reconciliation.

# Common mistakes

- Scraping when an API or feed exists.
- No timeout, no retry limit, or retrying 404s.
- Hard-coded API keys in notebooks.
- Trusting a run because it raised no errors.
- Parallel scrapers that multiply the load on one site.

# Check yourself

- What does 429 mean? *Too many requests: back off.*
- Why store raw pages? *To fix the parser and re-parse without downloading again.*
- Why are cursors safer than offsets? *Offsets shift when data changes during paging.*

=== dashboards ===
# What interviewers check

Analyst and data-science roles build dashboards. Interviewers ask what makes a good one, how to choose charts, how Dash callbacks work, why two dashboards disagree and how to make a slow dashboard fast. Strong answers start from the audience and the decision.

# Purpose and KPIs

A dashboard shows the few numbers a group needs to monitor or decide, kept up to date. Ask who uses it, which decisions they make and how often. Each KPI needs context: a target, the previous period or the same period last year.

Worked example: revenue 120,000 (+20% on last week), orders 1,500 (+7.1%), average order value 120,000 / 1,500 = 80 (+12% on 71.4). Showing orders and order value next to revenue explains where growth came from.

# Choosing charts

Lines for trends over time, sorted bars for comparing categories, histograms or box plots for distributions, scatter plots for relationships, stacked bars (or a pie with very few slices) for parts of a whole. Bars start at zero: scores of 96 and 98 on an axis starting at 95 look three times apart. Put the message in the title and label units.

# Plotly and Dash

`plotly.express` builds interactive charts from long-format DataFrames: `px.line(df, x="month", y="sales", color="region")`. A figure is data (traces) plus layout, so a callback can return a new one.

Dash builds a web app in Python. The **layout** is a tree of components with ids; a **callback** maps inputs (component, property) to outputs:

```python
@app.callback(Output("chart", "figure"), Input("region", "value"))
def update(region):
    s = monthly_series(rows, region)
    return px.line(x=s["x"], y=s["y"])
```

Only the outputs update. `State` reads a value without triggering; `dcc.Interval` triggers on a timer. Keep data logic in plain, tested functions.

# Data and performance

Read from a maintained store refreshed by a scheduled job; do heavy work there, not in callbacks. Worked example: callbacks grouping 5 million rows took about 4 seconds; a nightly summary of day × region × category has at most 365 × 6 × 20 = 43,800 rows and filters in about 20 ms. Cache repeated queries and plot aggregated or downsampled data. Show the last-updated time and mark incomplete periods.

# Correct aggregation

Never average rates from groups of different sizes: sum numerators and denominators, then divide. Monday 10 of 100 visitors bought (10%) and Tuesday 38 of 1,900 (2%); the average of rates is 6%, the true rate 48 / 2,000 = 2.4%.

Choose fair comparisons: retail has strong weekly patterns, so a Saturday is compared with previous Saturdays, not with Friday.

# Trust and deployment

Write a definition for every metric (gross or net, refunds, time zone, currency) and reconcile key totals with a trusted source; most disagreements between dashboards are definitions. In production run Dash with a proper server, behind authentication and HTTPS, with read-only credentials from environment variables, and keep data refresh as a separate job.

# Common mistakes

- Too many charts and KPIs, so nothing stands out.
- Averages of averages and rates.
- Truncated bar axes and pies with many slices.
- Heavy processing in callbacks.
- No freshness label; partial periods shown as drops.

# Check yourself

- 200 to 250 is +25%; 250 back to 200 is? *−20%.*
- Why keep callback logic in a plain function? *So it can be unit-tested without the app.*
- Two dashboards disagree on revenue. First step? *Compare and reconcile the definitions.*

=== model-serving ===
# What interviewers check

Data scientists and ML engineers are asked how a notebook model reaches production: refactoring, saving the pipeline, building an API or batch job, testing, packaging, releasing and monitoring. Start every answer with how the predictions will be used.

# From notebook to code

Notebooks hide state (cells run out of order), copy code between cells and have no tests. "Restart and run all" is the first check. Then four steps: refactor into functions and modules with tests; version control and review; prepare to deploy (pin dependencies, move paths and settings to configuration); deploy as a service or a scheduled job.

Use the **same** feature function in training and serving. Worked example: `prepare_features` drops rows with age ≤ 0 and turns income 52,000 into 52.0; a unit test checks exactly that.

# Save the whole pipeline

Save preprocessing and model together, with version, training data, metrics and library versions. Re-implementing preprocessing causes training-serving skew: training scaled income with mean 50,000 and standard deviation 20,000, so 60,000 should become 0.5; a service using the day’s statistics (70,000 and 10,000) produced −1.0, silently. Pin library versions, and never unpickle files from untrusted sources.

# The API

Load the pipeline once at start-up. `POST /predict` accepts JSON, validates it (FastAPI does this from type hints with Pydantic and generates documentation; Flask is minimal and widely known) and returns the prediction with the model version. `GET /health` reports readiness. Status codes: 200 success, 400 invalid JSON, 422 valid JSON with invalid fields, 500 internal failure with a generic message and details only in server logs.

# Testing

Unit tests for features and validation; contract tests for status codes and response shape; golden examples whose predictions must not change unexpectedly (an integer-division bug moved one from 0.242 to 0.247 and the build failed); an integration test of the running container; a load test at expected traffic.

# Packaging and capacity

A container image holds code, pinned dependencies, the model (or how to fetch it) and the start command; configuration comes from environment variables and secrets from a store. One worker handles about 1 / latency requests per second: at 50 ms that is 20. For a peak of 240 requests per second at 70% target utilisation you need about 18 workers.

# Batch or real-time

If predictions are not needed instantly, a scheduled batch job is simpler, cheaper and easier to monitor: score all customers weekly and write a list. Real-time APIs are for decisions at request time, such as payment fraud checks. Hybrids precompute what they can.

# Releasing and monitoring

Validate offline against the current model, then shadow mode, then a canary on a small share of traffic, then full rollout, with the previous version ready for rollback. Monitor the service (traffic, latency, errors), the data (validation failures, drift from training) and the model (prediction distribution, quality when labels arrive, business impact), each with an alert and an owner.

# Common mistakes

- Loading the model per request.
- Duplicated feature code between training and serving.
- Returning exception text in 500 responses.
- Capacity planned for average instead of peak traffic.
- Building an API when a weekly batch would do.

# Check yourself

- Which status for `{"age": "forty"}`? *422.*
- What does a golden example protect against? *Unexpected changes in predictions between builds.*
- What does shadow mode do? *Scores live traffic without using the results, for comparison.*
