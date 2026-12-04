const R = String.raw;

export default [
  {
    id: 'pandas-numpy', title: 'pandas and NumPy for data analysis', tracks: ['da', 'ds', 'mle'],
    uses: ['Cleaning and analysing business data in almost every data team', 'Feature preparation before model training', 'Fast numerical work on arrays and images'],
    tasks: [
      {
        id: 'np-standardise', title: 'Standardise columns with broadcasting', level: 'easy',
        prompt: `Many models want every feature on the same scale. Write \`standardise(X)\` for a 2D NumPy array:

- For each **column**, subtract its mean and divide by its standard deviation (population standard deviation, \`ddof=0\`).
- A column whose standard deviation is 0 (all values equal) becomes all zeros instead of dividing by zero.
- Use broadcasting, not Python loops over rows. Return a new float array; do not modify \`X\`.`,
        starter: R`import numpy as np

def standardise(X):
    pass

print(standardise(np.array([[1.0, 10.0], [3.0, 10.0]])))
`,
        solution: R`import numpy as np

def standardise(X):
    X = np.asarray(X, dtype=float)
    mean = X.mean(axis=0)
    std = X.std(axis=0)
    safe = np.where(std == 0, 1.0, std)
    Z = (X - mean) / safe
    Z[:, std == 0] = 0.0
    return Z
`,
        tests: [
          { name: 'Two columns', code: R`r = standardise(np.array([[1.0, 2.0], [3.0, 6.0], [5.0, 10.0]]))
assert close(r[:, 0], [-1.22474487, 0.0, 1.22474487], 1e-6), 'Column [1, 3, 5] has mean 3 and std 1.633'
assert close(r[:, 1], [-1.22474487, 0.0, 1.22474487], 1e-6), 'Scaling a column does not change its standardised values'` },
          { name: 'Constant column', code: R`r = standardise(np.array([[1.0, 7.0], [3.0, 7.0]]))
assert close(r[:, 1], [0.0, 0.0]), 'A constant column must become zeros, not NaN'
assert np.all(np.isfinite(r)), 'No NaN or inf values'` },
          { name: 'Each column has mean 0 and std 1', code: R`rng = np.random.default_rng(0)
X = rng.normal(5, 3, size=(200, 4))
r = standardise(X)
assert close(r.mean(axis=0), np.zeros(4), 1e-9) and close(r.std(axis=0), np.ones(4), 1e-9), 'Every column should end with mean 0 and std 1'` },
          { name: 'Input unchanged', code: R`X = np.array([[1.0, 2.0], [3.0, 4.0]])
standardise(X)
assert close(X, [[1.0, 2.0], [3.0, 4.0]]), 'Do not modify the input array'` }
        ]
      },
      {
        id: 'pd-monthly', title: 'Monthly revenue with groupby', level: 'medium',
        prompt: `An orders table has columns \`date\` (text such as "2025-03-14"), \`customer\`, \`amount\` and \`status\`.

Write \`monthly_revenue(df)\` that returns a new DataFrame with one row per month, sorted by month, and these columns in this order:

- \`month\`: the first 7 characters of the date, e.g. "2025-03"
- \`revenue\`: sum of \`amount\`
- \`orders\`: number of orders
- \`customers\`: number of **distinct** customers

Use only orders whose \`status\` is "paid". The index should be a plain 0, 1, 2… range.`,
        starter: R`import pandas as pd

def monthly_revenue(df):
    pass
`,
        solution: R`import pandas as pd

def monthly_revenue(df):
    paid = df[df["status"] == "paid"].copy()
    paid["month"] = paid["date"].astype(str).str[:7]
    out = (paid.groupby("month")
               .agg(revenue=("amount", "sum"), orders=("amount", "size"), customers=("customer", "nunique"))
               .reset_index()
               .sort_values("month")
               .reset_index(drop=True))
    return out[["month", "revenue", "orders", "customers"]]
`,
        tests: [
          { name: 'Basic months', code: R`import pandas as pd
df = pd.DataFrame({
    "date": ["2025-01-05", "2025-01-20", "2025-02-02", "2025-01-28"],
    "customer": ["a", "b", "a", "a"],
    "amount": [100.0, 50.0, 30.0, 20.0],
    "status": ["paid", "paid", "paid", "paid"]})
r = monthly_revenue(df)
assert list(r.columns) == ["month", "revenue", "orders", "customers"], 'Columns must be month, revenue, orders, customers'
assert r["month"].tolist() == ["2025-01", "2025-02"], 'One row per month, sorted'
assert close(r["revenue"].tolist(), [170.0, 30.0]) and r["orders"].tolist() == [3, 1], 'January: 3 orders worth 170'
assert r["customers"].tolist() == [2, 1], 'Customer a ordered twice in January but counts once'` },
          { name: 'Only paid orders', code: R`import pandas as pd
df = pd.DataFrame({
    "date": ["2025-03-01", "2025-03-02", "2025-04-01"],
    "customer": ["a", "b", "c"],
    "amount": [10.0, 99.0, 5.0],
    "status": ["paid", "refunded", "paid"]})
r = monthly_revenue(df)
assert close(r["revenue"].tolist(), [10.0, 5.0]), 'The refunded order must be excluded'` },
          { name: 'Sorted and clean index', code: R`import pandas as pd
df = pd.DataFrame({
    "date": ["2025-12-01", "2025-02-01", "2025-07-01"],
    "customer": ["a", "b", "c"], "amount": [1.0, 2.0, 3.0], "status": ["paid"] * 3})
r = monthly_revenue(df)
assert r["month"].tolist() == ["2025-02", "2025-07", "2025-12"], 'Sort by month'
assert list(r.index) == [0, 1, 2], 'Reset the index to 0, 1, 2'` }
        ]
      }
    ],
    quiz: [
      { q: 'What is the main advantage of a NumPy array over a Python list for numbers?', options: ['Fast, vectorised operations on a fixed-type block of memory', 'It can hold mixed types more easily', 'It sorts itself', 'It never uses memory'], answer: 0, why: 'Operations run in compiled code over contiguous memory.', level: 'easy' },
      { q: 'What does `arr.shape` return for a 3 by 4 array?', options: ['12', '(3, 4)', '(4, 3)', '3'], answer: 1, why: 'Rows first, then columns.', level: 'easy' },
      { q: 'What does broadcasting allow?', options: ['Sending one array to several processes over a network', 'Printing large arrays in a shortened, readable form', 'Combining arrays of different but compatible shapes without explicit copies', 'Sorting an array in place along its last axis'], answer: 2, why: 'For example, subtracting a row of column means from every row of a matrix.', level: 'easy' },
      { q: 'What is a pandas DataFrame?', options: ['A plotting library built on top of NumPy arrays', 'A database server that pandas connects to', 'A single list of values with one shared type', 'A table of labelled columns, each of which can have its own type'], answer: 3, why: 'Think of a spreadsheet with an index.', level: 'easy' },
      { q: 'Which method shows the first five rows of a DataFrame?', options: ['df.head()', 'df.top()', 'df.first5()', 'df.show()'], answer: 0, why: 'head(n) shows the first n rows.', level: 'easy' },
      { q: 'What does `df.isna().sum()` give you?', options: ['The total of all values', 'The number of missing values in each column', 'The number of rows', 'The data types'], answer: 1, why: 'A quick first check of data quality.', level: 'easy' },
      { q: 'Which pandas operation corresponds to SQL GROUP BY?', options: ['merge', 'pivot only', 'groupby', 'sort_values'], answer: 2, why: 'Split, apply an aggregation, combine.', level: 'easy' },
      { q: 'Which pandas operation corresponds to a SQL JOIN?', options: ['concat only', 'groupby', 'apply', 'merge'], answer: 3, why: 'merge joins on key columns with how = inner, left, right or outer.', level: 'easy' },
      { q: 'What is the difference between `loc` and `iloc`?', options: ['loc selects by label, iloc by integer position', 'loc is faster', 'iloc only works on columns', 'There is no difference'], answer: 0, why: 'Mixing them up is a common source of off-by-one bugs.', level: 'easy' },
      { q: 'What does `df.describe()` show for numeric columns?', options: ['Only the column names and their data types', 'Count, mean, standard deviation, minimum, quartiles and maximum', 'The correlation between every pair of columns', 'Only the number of missing values per column'], answer: 1, why: 'A fast summary of every numeric column.', level: 'easy' },
      { q: 'An array has shape (100, 3). Which expression subtracts each column’s mean?', options: ['X - X.mean()', 'X - X.mean(axis=1)', 'X - X.mean(axis=0)', 'X.mean(axis=0) - 1'], answer: 2, why: 'axis=0 averages down the rows, giving one mean per column, shape (3,), which broadcasts.', level: 'medium' },
      { q: 'Why is `df[df["age"] > 30]["city"] = "X"` a problem?', options: ['It is too slow on large frames, but still works', 'It deletes the city column for the matching rows', 'It always works, since df is filtered in place', 'It may modify a temporary copy, not df; use df.loc[df["age"] > 30, "city"] = "X"'], answer: 3, why: 'Chained indexing triggers the SettingWithCopy problem.', level: 'medium' },
      { q: 'A left merge of 1,000 orders with a customer table returns 1,180 rows. What happened?', options: ['Some customer ids appear more than once in the customer table', 'pandas added random rows to fill the gaps', 'Some orders were deleted and then re-added', 'The merge silently ran as an inner join'], answer: 0, why: 'Duplicate keys on the right multiply rows. Check uniqueness with validate="many_to_one".', level: 'medium' },
      { q: 'A "price" column has dtype object and `mean()` fails. What is the likely cause?', options: ['The column is too long for pandas to average', 'Some values are text such as "1,200" or "N/A", so the column is stored as strings', 'pandas cannot average a column that has an index', 'The index is wrong, so the values are misaligned'], answer: 1, why: 'Clean the text and convert with pd.to_numeric(errors="coerce").', level: 'medium' },
      { q: 'Why is a vectorised expression usually much faster than `df.apply` with a Python function per row?', options: ['apply runs on the GPU, which has a slow start-up', 'Vectorised code is shorter, so it parses faster', 'Vectorised code runs compiled over whole columns; apply calls Python once per row', 'They run at the same speed once the data is cached'], answer: 2, why: 'Prefer column arithmetic, str and dt accessors, and np.where.', level: 'medium' },
      { q: 'What does `df.pivot_table(index="month", columns="region", values="sales", aggfunc="sum")` produce?', options: ['A list of the distinct months in the data', 'A single number: the total of all sales', 'A merged table of months and regions side by side', 'A table with one row per month and one column per region holding summed sales'], answer: 3, why: 'Pivot tables reshape long data into a cross-tab.', level: 'medium' },
      { q: 'A date column is stored as text. What should you do before grouping by month?', options: ['Convert it with pd.to_datetime, then use the dt accessor', 'Drop it and group by the row index instead', 'Convert it to float so it can be rounded', 'Leave it as text and group by the full string'], answer: 0, why: 'Real datetimes give correct sorting, ranges and dt.month or dt.to_period("M").', level: 'medium' },
      { q: 'You fill missing ages with the mean age of the whole dataset before splitting into train and test. What is wrong?', options: ['Nothing, since the mean age barely changes overall', 'Test-set information leaks into training; compute the fill value on the training set only', 'Means cannot be used, only medians are allowed', 'Ages cannot be missing, so the rows are corrupt'], answer: 1, why: 'Every statistic used for preparation must come from training data.', level: 'medium' },
      { q: 'What does `value_counts(normalize=True)` return?', options: ['Raw counts', 'Sorted values', 'The share of each distinct value', 'The number of missing values'], answer: 2, why: 'Useful to check class balance at a glance.', level: 'medium' },
      { q: 'An array a has shape (3, 1) and b has shape (4,). What is the shape of a + b?', options: ['(3,)', '(4,)', 'An error', '(3, 4)'], answer: 3, why: 'Broadcasting stretches (3, 1) and (1, 4) to (3, 4).', level: 'medium' },
      { q: 'A float64 array of 10 million values. About how much memory does it use?', options: ['80 MB', '8 MB', '800 MB', '10 MB'], answer: 0, why: '10 million × 8 bytes = 80 million bytes.', level: 'hard' },
      { q: 'A 2 GB CSV does not fit comfortably in memory. Which approach helps most first?', options: ['Load it twice so the second read uses the cache', 'Read only needed columns (usecols), use smaller dtypes such as category, or read in chunks', 'Convert it to JSON, which pandas reads more compactly', 'Use apply on every row to process it gradually'], answer: 1, why: 'Column selection and dtypes often cut memory by several times.', level: 'hard' },
      { q: 'A "country" column with 5 distinct values over 10 million rows is stored as object strings. What does converting it to the category dtype do?', options: ['Nothing, since pandas already stores text compactly', 'It deletes rare values that appear only a few times', 'Stores small integer codes plus a table of 5 labels, cutting memory sharply', 'It sorts the column alphabetically to save space'], answer: 2, why: 'Categories are ideal for low-cardinality text.', level: 'hard' },
      { q: 'After `groupby("customer")["amount"].transform("mean")`, what is the shape of the result compared with the original column?', options: ['One row per customer, like agg would give', 'A single number: the overall mean amount', 'An empty Series, since transform needs a function', 'The same length as the original, each row holding its customer’s mean'], answer: 3, why: 'transform returns a value per original row, unlike agg.', level: 'hard' },
      { q: 'You compute a 7-day rolling mean of daily sales to use as a feature for predicting today’s sales. Which version avoids leakage?', options: ['Shift by one day first, then roll: sales.shift(1).rolling(7).mean()', 'sales.rolling(7).mean()', 'sales.rolling(7, center=True).mean()', 'sales.mean()'], answer: 0, why: 'Without the shift, the feature includes today’s value, which is the target.', level: 'hard' },
      { q: 'Two tables are joined on "email", and many matches are missed although the people are the same. What should you check first?', options: ['The dtype of the index on each of the two tables', 'Case and whitespace differences; normalise with str.strip().str.lower() before merging', 'Whether both tables have the same number of columns', 'The file encoding of the Python source code'], answer: 1, why: 'Join keys must be normalised the same way on both sides.', level: 'hard' },
      { q: 'An analysis compares averages of order value by city, and one city has 3 orders. What is the risk?', options: ['None, since an average is fair at any sample size', 'The city will be dropped by groupby automatically', 'Its average is very noisy; report counts next to averages and set a minimum sample size', 'pandas will raise an error for groups under five rows'], answer: 2, why: 'Small groups produce extreme averages by chance.', level: 'hard' },
      { q: 'What does `np.where(cond, a, b)` do on arrays?', options: ['Returns the index of the first true value only', 'Sorts a and b', 'Raises an error for arrays', 'Takes elements from a where cond is true and from b elsewhere'], answer: 3, why: 'A vectorised if-else.', level: 'hard' },
      { q: 'An order table has duplicate rows because an export ran twice. Which check finds them before analysis?', options: ['df.duplicated(subset=["order_id"]).sum()', 'df.dtypes for each column', 'df.head() on the first rows', 'df.describe() on the amount'], answer: 0, why: 'Primary-key uniqueness should be checked on every load.', level: 'hard' },
      { q: 'Why might `df.groupby("region")["sales"].mean()` silently differ from the mean you expect?', options: ['groupby cannot compute means, only sums and counts', 'Missing values are skipped by default, and rows with a missing region are dropped from the groups', 'It rounds every group mean to the nearest integer', 'It sorts the values first, which changes the mean'], answer: 1, why: 'Use dropna=False in groupby and check missing values explicitly.', level: 'hard' }
    ],
    interview: [
      { q: 'What is the difference between a NumPy array and a pandas DataFrame, and when do you use each?', level: 'easy', points: [['A NumPy array is an n-dimensional block of one data type', ['n-dimensional', 'one type', 'single type', 'same type', 'homogeneous', 'block']], ['A DataFrame is a table of labelled columns that can have different types', ['table', 'label', 'column', 'different type', 'mixed', 'index']], ['NumPy for numerical computing, matrices and images', ['numerical', 'matri', 'image', 'linear algebra', 'math']], ['pandas for tabular data: cleaning, joins, grouping, time series', ['clean', 'join', 'merge', 'group', 'time series', 'tabular']]], model: 'A NumPy array is an n-dimensional block of values of one type, which makes arithmetic over it very fast. A DataFrame is a table: labelled columns, each with its own type, plus an index, and it is built on top of NumPy. I use NumPy for numerical work such as matrix operations, images or model inputs, and pandas for tabular business data: loading files, cleaning, joining tables, grouping and time series. In practice I often clean in pandas and then pass the numeric columns to a model as a NumPy array.' },
      { q: 'How do you handle missing values in a dataset?', level: 'easy', points: [['First measure them: how many per column and whether they are random', ['measure', 'count', 'isna', 'how many', 'pattern', 'random']], ['Drop rows or columns when missingness is small or a column is mostly empty', ['drop', 'remove', 'small', 'mostly empty']], ['Impute: mean, median, mode, a constant or a model; add an indicator column', ['impute', 'median', 'mean', 'mode', 'indicator', 'fill']], ['Fit imputation on training data only to avoid leakage', ['training', 'leak', 'train only', 'fit on train']]], model: 'First I measure: how many values are missing per column, and whether they are missing at random or for a reason, for example income missing more often for one group. If a column is mostly empty, or very few rows are affected, dropping can be fine. Otherwise I impute: median for skewed numbers, the most frequent value or an "unknown" category for text, sometimes a model. I often add an indicator column saying the value was missing, because missingness itself can carry information. Any statistic used for imputation is computed on the training data only, so no information leaks from the test set.' },
      { q: 'Explain groupby in pandas with an example.', level: 'easy', points: [['Split the rows into groups by one or more keys', ['split', 'group', 'key']], ['Apply an aggregation such as sum, mean or count to each group', ['apply', 'aggregat', 'sum', 'mean', 'count']], ['Combine the results into a new table', ['combine', 'result', 'new table', 'reset_index']], ['Example: revenue per month or per customer; named aggregations', ['example', 'revenue', 'per month', 'per customer', 'agg']]], model: 'groupby follows split, apply, combine. It splits the rows into groups by one or more key columns, applies a function to each group, and combines the results into a new table. For example, to get revenue per month I group orders by month and sum the amount; with named aggregations I can get revenue, number of orders and distinct customers in one call. transform is the variant that returns one value per original row, for example each customer’s average order next to every order, which is handy for features.' },
      { q: 'What is broadcasting in NumPy, and why does it matter?', level: 'medium', points: [['Arrays of different shapes are combined by stretching dimensions of size one', ['shape', 'stretch', 'size one', 'dimension', 'compatible']], ['Shapes are compared from the right; each pair must be equal or one of them 1', ['right', 'trailing', 'equal', 'one of them']], ['It avoids Python loops and explicit copies, so it is fast and memory-efficient', ['loop', 'copy', 'fast', 'memory', 'vectori']], ['Example: subtract column means from a matrix', ['column mean', 'subtract', 'normalis', 'normaliz', 'standardis', 'standardiz', 'example']]], model: 'Broadcasting lets NumPy combine arrays of different shapes without copying data. It compares shapes from the last dimension backwards; two dimensions are compatible if they are equal or one of them is 1, and size-one dimensions are stretched virtually. For example, a 100 by 3 matrix minus its column means, which have shape 3, subtracts the right mean from every row. It matters because it replaces Python loops with compiled operations, which is much faster and uses less memory. The danger is silent mistakes: a (3, 1) array plus a (4,) array quietly becomes (3, 4), so I check shapes.' },
      { q: 'How do you join two tables in pandas, and what can go wrong?', level: 'medium', points: [['merge on key columns with how inner, left, right or outer', ['merge', 'inner', 'left', 'outer', 'key']], ['Duplicate keys multiply rows', ['duplicate', 'multipl', 'row count', 'explode', 'many']], ['Keys that do not match because of type, case or whitespace', ['type', 'case', 'whitespace', 'strip', 'lower', 'mismatch']], ['Check with row counts, validate= and indicator=True', ['validate', 'indicator', 'row count', 'check', 'assert']]], model: 'I use merge with the key columns and the right join type: inner keeps only matches, left keeps every row of the left table. Two things go wrong often. First, duplicate keys on the side that should be unique multiply rows, so a 1,000-row order table becomes 1,180 rows and revenue is overstated. Second, keys fail to match because of different types, case or extra spaces. So I normalise keys on both sides, pass validate="many_to_one" so pandas raises on duplicates, use indicator=True to count unmatched rows, and compare row counts before and after.' },
      { q: 'Walk me through cleaning a messy CSV before analysis.', level: 'medium', points: [['Inspect: shape, dtypes, head, describe, missing values', ['shape', 'dtype', 'head', 'describe', 'missing', 'inspect']], ['Fix types: numbers stored as text, dates, categories', ['type', 'to_numeric', 'datetime', 'category', 'convert']], ['Handle duplicates, inconsistent labels and outliers', ['duplicate', 'inconsistent', 'label', 'outlier', 'typo']], ['Handle missing values deliberately', ['missing', 'impute', 'drop', 'fill']], ['Reconcile totals with a trusted source and document the steps', ['reconcile', 'total', 'trusted', 'document', 'check']]], model: 'I start by looking: shape, dtypes, a few rows, describe and missing counts per column. Then I fix types: prices stored as text with commas, dates as strings, low-cardinality text as categories. I remove duplicate records using the business key, standardise inconsistent labels such as "Cairo" and "cairo ", and investigate outliers rather than deleting them automatically. Missing values get a deliberate rule per column. Finally I reconcile: do the totals match a figure the business trusts? I put these steps in a script or function, not scattered notebook cells, so the cleaning can be rerun on new data.' },
      { q: 'How do you make slow pandas code faster?', level: 'medium', points: [['Replace apply and loops with vectorised operations', ['vectori', 'apply', 'loop', 'iterrows']], ['Use efficient dtypes: category, smaller numeric types', ['dtype', 'category', 'float32', 'int32', 'memory']], ['Load only needed columns and rows; read in chunks or use a columnar format such as Parquet', ['usecols', 'chunk', 'parquet', 'columns', 'filter']], ['Profile first to find the slow step', ['profile', 'measure', 'time', 'bottleneck']]], model: 'I measure first to find the slow step. The usual culprit is row-by-row Python: iterrows or apply with a custom function. I replace it with vectorised column arithmetic, the str and dt accessors, np.where or a merge with a lookup table. Next is memory: loading only the columns I need, converting low-cardinality text to category and using smaller numeric types. For big files I read in chunks or switch to a columnar format such as Parquet. If the data still does not fit, that is the point to move the heavy work into a database or a distributed engine.' },
      { q: 'You are given a sales dataset and one hour. How would you analyse it?', level: 'hard', points: [['Clarify the question and the business metric first', ['question', 'clarify', 'metric', 'goal', 'business']], ['Check data quality quickly: missing, duplicates, ranges, date coverage', ['quality', 'missing', 'duplicate', 'range', 'coverage']], ['Aggregate by time, segment and product; look at trends and outliers', ['trend', 'segment', 'group', 'month', 'outlier', 'product']], ['Use simple charts and sanity checks; separate correlation from cause', ['chart', 'plot', 'sanity', 'cause', 'correlation']], ['Finish with a short story: findings, numbers, caveats and next steps', ['story', 'finding', 'caveat', 'next step', 'recommend']]], model: 'I would spend the first minutes agreeing on the question: growth, profitability, a drop somewhere? Then a fast quality check: missing values, duplicate orders, impossible values, and whether every month is fully covered, because a half month looks like a crash. Next I aggregate revenue and orders by month, by customer segment and by product, plot the trends, and look at the biggest changes and outliers. I sanity-check totals against a known figure. I would end with three or four findings, each with a number, a chart and its caveat, plus what I would check next, being careful not to present a correlation as a cause.' },
      { q: 'Your analysis shows average order value rose 15% this quarter. A manager wants to announce it. What do you check first?', level: 'hard', points: [['Data changes: new sources, duplicates, currency or tax treatment', ['duplicate', 'currency', 'tax', 'source', 'definition', 'pipeline']], ['Mix shift: fewer small orders or a different customer or product mix', ['mix', 'segment', 'fewer small', 'composition', 'simpson']], ['Outliers: a few very large orders driving the mean; compare the median', ['outlier', 'median', 'large order', 'skew']], ['Seasonality and comparison period', ['season', 'same quarter', 'last year', 'compar', 'period']], ['Report with counts, median and caveats', ['count', 'caveat', 'report', 'confidence']]], model: 'Before it is announced I check whether the rise is real. First, did anything change in the data: a new source, duplicated orders, a currency or tax change, or a new definition of an order? Second, mix: if many small orders disappeared, the average rises while the business shrinks, so I compare order counts and revenue too. Third, outliers: a handful of very large orders can move a mean, so I compare the median. Fourth, seasonality: compare with the same quarter last year. If it survives these checks, I report it with the order count, the median and the caveats.' },
      { q: 'How do you avoid data leakage when preparing features with pandas?', level: 'hard', points: [['Split by time or entity before computing statistics', ['split', 'before', 'time', 'entity', 'group']], ['Fit imputers, scalers and encoders on training data only', ['fit', 'training', 'scaler', 'encoder', 'imputer']], ['Use only information available at prediction time: shift rolling features', ['available', 'prediction time', 'shift', 'rolling', 'future']], ['Watch target-derived columns and duplicates across splits', ['target', 'derived', 'duplicate', 'same customer', 'proxy']], ['Use pipelines so the same steps run in training and serving', ['pipeline', 'same steps', 'serving', 'reproduc']]], model: 'I split the data first, by time for forecasting or by customer when the same customer appears many times, and only then compute anything. Imputation values, scaling statistics and category encodings are fitted on the training set and applied to the others. For time-based features I only use information available at prediction time, so a rolling average is shifted by one period. I look for columns that are really the target in disguise, such as a refund date when predicting refunds, and for duplicates crossing the split. Putting the steps in one pipeline makes training and serving behave the same.' }
    ]
  },

  {
    id: 'scraping-apis', title: 'Collecting data: web scraping and APIs', tracks: ['da', 'ds'],
    uses: ['Price and product monitoring', 'Collecting public statistics and research data', 'Integrating data from partner systems through APIs'],
    tasks: [
      {
        id: 'sc-table', title: 'Parse an HTML table', level: 'easy',
        prompt: `Write \`parse_table(html)\` that reads the **first** \`<table>\` in an HTML string and returns a list of dictionaries, one per data row.

- The first row (cells in \`<th>\` or \`<td>\`) gives the column names.
- Strip whitespace around every cell’s text.
- Skip data rows whose number of cells differs from the number of headers (they are usually broken rows).
- Use the standard library \`html.parser\`; no third-party packages.`,
        starter: R`from html.parser import HTMLParser

def parse_table(html):
    pass

print(parse_table("<table><tr><th>Name</th><th>Price</th></tr><tr><td>Pen</td><td>5</td></tr></table>"))
`,
        solution: R`from html.parser import HTMLParser

class _TableParser(HTMLParser):
    def __init__(self):
        super().__init__()
        self.depth = 0
        self.done = False
        self.rows = []
        self.row = None
        self.cell = None

    def handle_starttag(self, tag, attrs):
        if self.done:
            return
        if tag == "table":
            self.depth += 1
        elif self.depth == 1 and tag == "tr":
            self.row = []
        elif self.depth == 1 and tag in ("td", "th") and self.row is not None:
            self.cell = []

    def handle_endtag(self, tag):
        if self.done:
            return
        if tag in ("td", "th") and self.cell is not None:
            self.row.append("".join(self.cell).strip())
            self.cell = None
        elif tag == "tr" and self.row is not None:
            self.rows.append(self.row)
            self.row = None
        elif tag == "table":
            self.depth -= 1
            if self.depth == 0:
                self.done = True

    def handle_data(self, data):
        if self.cell is not None:
            self.cell.append(data)

def parse_table(html):
    p = _TableParser()
    p.feed(html)
    if not p.rows:
        return []
    header, body = p.rows[0], p.rows[1:]
    return [dict(zip(header, r)) for r in body if len(r) == len(header)]
`,
        tests: [
          { name: 'Simple table', code: R`html = "<table><tr><th>Name</th><th>Price</th></tr><tr><td>Pen</td><td>5</td></tr><tr><td>Book</td><td>40</td></tr></table>"
assert parse_table(html) == [{"Name": "Pen", "Price": "5"}, {"Name": "Book", "Price": "40"}], 'One dict per data row, keyed by the header'` },
          { name: 'Whitespace and nested tags', code: R`html = """<html><body><h1>Shop</h1>
<table>
  <tr><th> Item </th><th>Stock</th></tr>
  <tr><td>  <b>Lamp</b> </td><td>
     12 </td></tr>
</table></body></html>"""
assert parse_table(html) == [{"Item": "Lamp", "Stock": "12"}], 'Strip whitespace and keep text inside nested tags'` },
          { name: 'Broken rows are skipped', code: R`html = "<table><tr><td>a</td><td>b</td></tr><tr><td>1</td></tr><tr><td>2</td><td>3</td></tr></table>"
assert parse_table(html) == [{"a": "2", "b": "3"}], 'A row with the wrong number of cells is skipped; td header cells work too'` },
          { name: 'Only the first table', code: R`html = "<table><tr><th>x</th></tr><tr><td>1</td></tr></table><table><tr><th>y</th></tr><tr><td>2</td></tr></table>"
assert parse_table(html) == [{"x": "1"}], 'Read only the first table'
assert parse_table("<p>no table</p>") == [], 'No table gives an empty list'` }
        ]
      },
      {
        id: 'sc-paginate', title: 'Collect every page from an API, politely', level: 'medium',
        prompt: `An API returns results page by page. \`get_page(page)\` returns a dictionary \`{"items": [...], "next": <next page number or None>}\` and sometimes raises an exception for a temporary failure.

Write \`fetch_all(get_page, sleep, max_retries=3, delay=1.0)\`:

- Start at page 1 and follow \`"next"\` until it is \`None\`. Return all items in order.
- **Politeness:** call \`sleep(delay)\` before every request except the very first.
- **Retries:** if \`get_page\` raises, call \`sleep(delay * 2 ** attempt)\` (attempt = 0, 1, 2, …) and try the same page again. After \`max_retries\` failed retries for one page, let the exception propagate.

\`sleep\` is passed in so tests can record waits instead of really sleeping.`,
        starter: R`def fetch_all(get_page, sleep, max_retries=3, delay=1.0):
    pass
`,
        solution: R`def fetch_all(get_page, sleep, max_retries=3, delay=1.0):
    items, page, first = [], 1, True
    while page is not None:
        if not first:
            sleep(delay)
        first = False
        attempt = 0
        while True:
            try:
                data = get_page(page)
                break
            except Exception:
                if attempt >= max_retries:
                    raise
                sleep(delay * 2 ** attempt)
                attempt += 1
        items.extend(data["items"])
        page = data["next"]
    return items
`,
        tests: [
          { name: 'Follows pages in order', code: R`pages = {1: {"items": [1, 2], "next": 2}, 2: {"items": [3], "next": 3}, 3: {"items": [4, 5], "next": None}}
waits = []
assert fetch_all(lambda p: pages[p], waits.append) == [1, 2, 3, 4, 5], 'Collect items from every page in order'
assert waits == [1.0, 1.0], 'Sleep before every request except the first'` },
          { name: 'Retries with back-off', code: R`calls = {"n": 0}
def flaky(p):
    calls["n"] += 1
    if calls["n"] <= 2:
        raise ConnectionError("temporary")
    return {"items": ["ok"], "next": None}
waits = []
assert fetch_all(flaky, waits.append, delay=0.5) == ["ok"], 'Succeed after two failures'
assert waits == [0.5, 1.0], 'Back-off waits are delay * 2 ** attempt: 0.5, then 1.0'` },
          { name: 'Gives up after max_retries', code: R`def broken(p):
    raise TimeoutError("down")
waits = []
try:
    fetch_all(broken, waits.append, max_retries=2)
    assert False, 'Should raise after the retries are used up'
except TimeoutError:
    pass
assert waits == [1.0, 2.0], 'Two retries, then the error propagates'` },
          { name: 'Single page', code: R`waits = []
assert fetch_all(lambda p: {"items": [], "next": None}, waits.append) == [] and waits == [], 'One empty page, no waits'` }
        ]
      }
    ],
    quiz: [
      { q: 'What is web scraping?', options: ['Automatically extracting data from web pages', 'Deleting outdated pages from a website', 'Designing the layout of new web pages', 'Buying data sets from a data broker'], answer: 0, why: 'A program fetches pages and pulls out the data you need.', level: 'easy' },
      { q: 'What is an API, in data collection?', options: ['A web page designed for people to read in a browser', 'A defined interface that returns structured data, often JSON, to programs', 'A single database file that you download once', 'A chart library that draws data on a website'], answer: 1, why: 'APIs are built for programs, so they are more stable than page layouts.', level: 'easy' },
      { q: 'Which HTTP status code means "success"?', options: ['404', '500', '200', '301'], answer: 2, why: '2xx is success, 4xx a client error, 5xx a server error.', level: 'easy' },
      { q: 'What does HTTP status 404 mean?', options: ['Success', 'Server crashed', 'Redirect', 'The resource was not found'], answer: 3, why: 'A 4xx code is a problem with the request.', level: 'easy' },
      { q: 'What does HTTP 429 usually mean?', options: ['Too many requests: slow down', 'Not found: the URL is wrong', 'Success: the data is attached', 'Moved: follow the new address'], answer: 0, why: 'Respect it and back off, often using the Retry-After header.', level: 'easy' },
      { q: 'Before scraping a site, what should you check?', options: ['The site’s colours and fonts, to match its layout', 'Its terms of use, robots.txt and whether an official API or dataset exists', 'Only the page load speed of its home page', 'Nothing, since public pages may always be copied'], answer: 1, why: 'Prefer the API, respect the rules and the server.', level: 'easy' },
      { q: 'In HTML, which tag holds a table row?', options: ['<td>', '<table>', '<tr>', '<th>'], answer: 2, why: 'tr is a row; td and th are cells.', level: 'easy' },
      { q: 'What does `requests.get(url).json()` return for a JSON response?', options: ['The raw HTML of the page', 'A pandas DataFrame of rows', 'A CSV file saved to disk', 'Python dictionaries and lists'], answer: 3, why: 'The JSON body is parsed into Python objects.', level: 'easy' },
      { q: 'What is pagination in an API?', options: ['Splitting a large result set across several requests', 'Formatting JSON so it is easy to read', 'Encrypting each response before it is sent', 'Caching responses so they load faster'], answer: 0, why: 'You follow page numbers, offsets or cursors until there is no next page.', level: 'easy' },
      { q: 'Why add a delay between requests when scraping?', options: ['To make the log output easier to read', 'To avoid overloading the server and getting blocked', 'Because Python cannot send requests faster', 'Because the HTML standard requires a pause'], answer: 1, why: 'Politeness keeps the site healthy and your access alive.', level: 'easy' },
      { q: '`pd.read_html(url)` returns…', options: ['One DataFrame for the first table only', 'A string holding the raw HTML of the page', 'A list of DataFrames, one per table on the page', 'A dictionary of columns from every table'], answer: 2, why: 'Pick the right table by index or by matching text.', level: 'medium' },
      { q: 'A scraper uses the CSS selector `div.price span`. What does it select?', options: ['Every div on the page that has any class', 'Every span on the page, wherever it is', 'div elements inside spans with class "price"', 'span elements inside div elements with class "price"'], answer: 3, why: 'Selectors read left to right: ancestor, then descendant.', level: 'medium' },
      { q: 'You need 50 pages, 1 second apart. Roughly how long does a polite sequential run take?', options: ['About 50 seconds plus response times', 'About 1 second, as requests overlap', 'About 5 seconds with a fast connection', 'About 50 minutes, one per page'], answer: 0, why: 'Waits alone add up to about 49 seconds.', level: 'medium' },
      { q: 'An API call fails with a timeout. What is a sensible retry policy?', options: ['Retry immediately and keep trying until it works', 'Retry a few times with exponential back-off, then fail and log it', 'Never retry, since a timeout is always permanent', 'Retry from a new account to avoid the limit'], answer: 1, why: 'Bounded retries with growing waits handle temporary problems without hammering the server.', level: 'medium' },
      { q: 'Why save the raw HTML or JSON you downloaded before parsing it?', options: ['Data-protection law requires keeping raw pages', 'Larger files make later parsing more accurate', 'So you can fix the parser and re-run it without downloading everything again', 'Parsers cannot read pages that were not saved'], answer: 2, why: 'Separating fetching from parsing saves time and server load.', level: 'medium' },
      { q: 'A page shows prices in the browser, but the HTML you download has none. What is the likely reason?', options: ['The server is broken and sends partial pages', 'The download strips numbers to save bandwidth', 'Python cannot read numbers inside HTML tags', 'The prices are loaded later by JavaScript, often from an API you can call directly'], answer: 3, why: 'Check the browser’s network tab for the JSON request behind the page.', level: 'medium' },
      { q: 'An API returns nested JSON (orders with lists of items). Which pandas function flattens it into a table?', options: ['pd.json_normalize', 'pd.read_html', 'pd.melt', 'pd.concat'], answer: 0, why: 'json_normalize with record_path expands nested lists into rows.', level: 'medium' },
      { q: 'Where should an API key be stored in a data project?', options: ['In the notebook code, next to the request', 'In an environment variable or a secrets store, never in the repository', 'In the README, so the team can find it', 'In the URL shared with colleagues on chat'], answer: 1, why: 'Keys in code end up in version control and get leaked.', level: 'medium' },
      { q: 'A scraper broke because the site renamed a CSS class. What makes scrapers more robust?', options: ['More retries whenever a page fails to parse', 'Shorter delays so changes are caught sooner', 'Stable selectors, output validation and alerts when fields go missing', 'Using a different browser engine for each run'], answer: 2, why: 'Expect layouts to change; detect it fast.', level: 'medium' },
      { q: 'What does a cursor-based API pagination give you that page numbers do not?', options: ['Smaller responses for every page requested', 'No need for any authentication on each call', 'Faster servers, since cursors skip the database', 'Stable results even when new records are inserted while you page'], answer: 3, why: 'Offsets shift when data changes; a cursor marks your exact position.', level: 'medium' },
      { q: 'Retries use delay × 2^attempt with delay = 0.5 s. What are the first four waits?', options: ['0.5, 1, 2, 4 s', '0.5, 0.5, 0.5, 0.5 s', '1, 2, 3, 4 s', '0.5, 1, 1.5, 2 s'], answer: 0, why: 'Each wait doubles.', level: 'hard' },
      { q: 'You scrape 10,000 product pages. The site allows 1 request per second. Ten parallel workers would…', options: ['Be fine, since each worker waits its own second', 'Break the rate limit by ten times; keep the total rate at 1 per second across all workers', 'Make the data more accurate through repetition', 'Be required to finish within the site’s time limit'], answer: 1, why: 'Limits apply to you, not to each thread.', level: 'hard' },
      { q: 'A scraped "price" column contains "EGP 1,250.00", "1250" and "-". How should you clean it?', options: ['Drop the column, since mixed formats are unusable', 'Convert each value directly with float() as it is', 'Strip currency and separators, convert with errors coerced to missing, and log failures', 'Keep it as text so that no information is ever lost'], answer: 2, why: 'Explicit cleaning plus a count of failures keeps data quality visible.', level: 'hard' },
      { q: 'An API returns at most 100 items per page and the total is 12,345 items. How many requests do you need?', options: ['123', '100', '1', '124'], answer: 3, why: '12,345 / 100 = 123.45, so 124 pages.', level: 'hard' },
      { q: 'Your daily scrape suddenly returns 0 rows but no errors. What should the pipeline do?', options: ['Fail loudly: check row counts against expectations and alert', 'Write the empty file and continue', 'Retry forever', 'Delete yesterday’s data'], answer: 0, why: 'Silent empty data is worse than a crash.', level: 'hard' },
      { q: 'Why is scraping personal data such as names and phone numbers from profiles risky even if they are public?', options: ['It is slow, since profile pages load many images', 'Privacy and data-protection rules can apply to public personal data, and terms often forbid it', 'Phone numbers are hard to parse in every country', 'It is never risky once the data is publicly visible'], answer: 1, why: 'Public is not the same as free to collect and reuse.', level: 'hard' },
      { q: 'An API sometimes returns the same record on two consecutive pages while you are paging. What is the likely cause and fix?', options: ['A bug in Python’s JSON parser repeats records', 'The JSON is malformed, so records are duplicated', 'Records were inserted during offset pagination; deduplicate by id or use cursor pagination', 'Too many retries resent the same page request twice'], answer: 2, why: 'Offsets shift when the underlying data changes.', level: 'hard' },
      { q: 'You must refresh 5,000 records daily from an API that supports "updated_since". What is the most efficient design?', options: ['Download everything every day to stay complete', 'Scrape the website instead to avoid the API limit', 'Ask the vendor to email a full CSV export daily', 'Request only records updated since the last successful run and store that timestamp'], answer: 3, why: 'Incremental loads cut traffic and time.', level: 'hard' },
      { q: 'Which is the best evidence that your scraper output is correct?', options: ['Spot-checking a sample against the live pages and comparing counts and totals with an independent source', 'It ran every day this month without raising a single error', 'The output file is large and keeps growing every single day', 'The column names match the ones in the specification'], answer: 0, why: 'Running is not the same as being right.', level: 'hard' },
      { q: 'Why separate the fetch step, the parse step and the load step in a collection pipeline?', options: ['It looks cleaner in the repository and the notebooks', 'Each can be re-run, tested and monitored on its own, and a parser bug does not require refetching', 'Python requires separate modules for network code', 'It makes each request faster by reusing connections'], answer: 1, why: 'Raw data is the expensive part; keep it.', level: 'hard' }
    ],
    interview: [
      { q: 'When would you scrape a website, and when would you use an API instead?', level: 'easy', points: [['Prefer an official API or dataset when one exists', ['api', 'official', 'dataset', 'prefer']], ['APIs are stable, structured and documented', ['stable', 'structured', 'json', 'documented']], ['Scrape only when there is no API, respecting terms and robots.txt', ['terms', 'robots', 'no api', 'respect', 'legal']], ['Scrapers break when layouts change, so monitor them', ['break', 'layout', 'change', 'monitor', 'maintain']]], model: 'I always look for an official API or a downloadable dataset first. APIs return structured data, usually JSON, are documented and rarely change without notice, so they are cheaper to maintain and the provider has agreed to the access. I scrape only when there is no API and the site’s terms and robots.txt allow it, and I keep the load low. Scrapers depend on page layout, so they break when the site is redesigned; I add checks such as expected row counts and alerts, and I store the raw pages so I can fix the parser without refetching.' },
      { q: 'Explain the main HTTP status codes a data engineer should know.', level: 'easy', points: [['2xx success, such as 200 OK', ['200', 'success', '2xx']], ['3xx redirects', ['301', '302', 'redirect', '3xx']], ['4xx client errors: 400, 401/403, 404, 429 too many requests', ['400', '401', '403', '404', '429', 'client']], ['5xx server errors, which are often worth retrying', ['500', '503', 'server', '5xx', 'retry']]], model: 'Codes in the 200s mean success, 200 OK being the usual one. The 300s are redirects, which libraries normally follow. The 400s are problems with my request: 400 bad request, 401 or 403 missing or insufficient permission, 404 not found, and 429 too many requests, which means slow down, often with a Retry-After header. The 500s are server errors, such as 500 or 503, which are often temporary. For a data pipeline the practical rule is: retry 429 and 5xx with back-off, do not retry most 4xx, and log every failure with its URL.' },
      { q: 'How do you scrape responsibly?', level: 'easy', points: [['Check terms of use and robots.txt; prefer APIs', ['terms', 'robots', 'api', 'permission']], ['Rate-limit requests and add delays; identify your client', ['rate', 'delay', 'slow', 'user-agent', 'user agent', 'identify']], ['Cache and store raw pages to avoid repeated downloads', ['cache', 'raw', 'store', 'once']], ['Avoid personal data unless you have a lawful reason', ['personal', 'privacy', 'gdpr', 'lawful', 'consent']]], model: 'I check the terms of use and robots.txt and look for an API first. Then I keep my load low: a delay between requests, one connection at a time unless allowed otherwise, and a clear user agent. I cache what I download and store raw pages so I never fetch the same page twice for parsing fixes. I avoid personal data unless there is a lawful reason and a plan to protect it, because public does not mean free to collect. And I stop or slow down immediately on 429 responses or signs that I am causing trouble.' },
      { q: 'Walk me through building a scraper for a table of products on a website.', level: 'medium', points: [['Inspect the page and the network tab: is there a JSON API behind it?', ['inspect', 'network', 'json', 'developer tools', 'api']], ['Fetch politely with requests; store raw HTML', ['requests', 'fetch', 'raw', 'polite', 'delay']], ['Parse with BeautifulSoup or read_html using stable selectors', ['beautifulsoup', 'read_html', 'selector', 'parse']], ['Clean and type the fields, handle pagination', ['clean', 'type', 'pagination', 'next page', 'convert']], ['Validate counts and sample rows, then schedule and monitor', ['validate', 'count', 'sample', 'schedule', 'monitor', 'alert']]], model: 'I start in the browser’s developer tools. Often the table is filled from a JSON API, which I can call directly and skip HTML parsing. If not, I fetch the page with requests, politely, and save the raw HTML. I parse with BeautifulSoup using selectors that are unlikely to change, or with pandas read_html if it is a real table. Then I clean the fields: strip currency and thousands separators, convert types, parse dates, and follow pagination until there is no next page. Finally I validate: row counts, a few rows checked by hand, and alerts if fields go missing, before scheduling it.' },
      { q: 'How do you handle pagination and rate limits when pulling data from an API?', level: 'medium', points: [['Follow the API’s pagination: pages, offsets or cursors, until there is no next', ['page', 'offset', 'cursor', 'next', 'until']], ['Respect rate limits with delays and back-off on 429', ['rate limit', '429', 'back-off', 'backoff', 'delay', 'retry-after']], ['Retry transient errors a bounded number of times', ['retry', 'transient', 'bounded', 'timeout', '5']], ['Make it resumable and incremental: save progress, use updated_since', ['resum', 'incremental', 'progress', 'checkpoint', 'updated']]], model: 'I follow whatever pagination the API uses, page numbers, offsets or cursors, until it says there is no next page, and I prefer cursors when data changes during the run because offsets can skip or repeat records. I respect the documented rate limit with a steady delay and back off exponentially on 429 or 5xx errors, honouring Retry-After when it is given, with a cap on retries. I save progress as I go so a failed run can resume instead of starting over, and for daily refreshes I request only records updated since the last successful run.' },
      { q: 'An API returns nested JSON. How do you turn it into a clean table?', level: 'medium', points: [['Understand the structure: what is one record, which fields are lists', ['structure', 'record', 'nested', 'list', 'schema']], ['Use json_normalize with record_path and meta, or explode lists', ['json_normalize', 'record_path', 'meta', 'explode', 'flatten']], ['Choose the grain: one row per order or per item', ['grain', 'one row per', 'level', 'per item', 'per order']], ['Fix types, rename columns and validate keys and counts', ['type', 'rename', 'validate', 'key', 'count', 'unique']]], model: 'First I decide the grain of the table I want: one row per order, or one row per order item. Then I look at the JSON to find the records and which fields are nested lists. pandas json_normalize flattens nested dictionaries into dotted columns, and with record_path and meta it expands a list such as items into rows while keeping order-level fields. I rename columns, convert types such as dates and prices, and validate: the key is unique at the chosen grain, and counts match what the API reported. Anything messy goes into a separate table rather than a column full of lists.' },
      { q: 'Your scraper worked for months and now returns wrong numbers. How do you investigate?', level: 'medium', points: [['Compare a few rows with the live page to confirm the problem', ['compare', 'live', 'manual', 'confirm', 'sample']], ['Check for a layout change, new formatting or a different currency or locale', ['layout', 'redesign', 'format', 'currency', 'locale', 'selector']], ['Look at the stored raw pages from before and after', ['raw', 'before', 'after', 'diff', 'stored']], ['Fix the parser, re-parse raw data and add validation checks', ['fix', 're-parse', 'reparse', 'validation', 'check', 'alert']]], model: 'I confirm the problem by comparing a few scraped rows with the live site. Then I look at the raw pages I stored from before and after the change: usually the site was redesigned, a class name changed, or the number format changed, for example a new thousands separator or currency. I fix the parser, re-run it on the stored raw pages for the affected period, and add checks that would have caught it: value ranges, share of missing fields and row counts, with an alert when they move outside normal bounds.' },
      { q: 'Design a daily pipeline that collects competitor prices for 5,000 products.', level: 'hard', points: [['Check legality and terms; prefer feeds or APIs', ['terms', 'legal', 'api', 'feed', 'permission']], ['Scheduled, rate-limited fetching with retries; store raw responses', ['schedule', 'rate', 'retry', 'raw', 'store']], ['Separate parse and load steps; normalise product matching', ['parse', 'load', 'separate', 'match', 'product id', 'normalis', 'normaliz']], ['Validate: counts, ranges, sudden changes; alert on failure', ['validate', 'range', 'count', 'alert', 'anomal', 'sudden']], ['Store history with timestamps for analysis and dashboards', ['history', 'timestamp', 'dashboard', 'warehouse', 'table']]], model: 'First I check the terms and whether the competitor or a data provider offers a feed. Then three stages. Fetching runs on a schedule, rate-limited to stay well within polite limits, with retries and back-off, and stores every raw page with its timestamp. Parsing reads the raw pages, extracts price, currency and availability, and matches each item to our product catalogue, which is often the hardest part. Loading writes a history table with one row per product per day. Validation checks counts, price ranges and day-to-day jumps, and alerts on failures so a silent layout change cannot poison the dashboard.' },
      { q: 'How do you keep API credentials and collected data safe in a data project?', level: 'hard', points: [['Store secrets in environment variables or a secrets manager, not in code or notebooks', ['environment variable', 'secret', 'vault', 'not in code', '.env']], ['Keep secrets out of version control; rotate keys if leaked', ['git', 'version control', 'rotate', 'gitignore', 'leak']], ['Least privilege: read-only keys with narrow scopes', ['least privilege', 'read-only', 'scope', 'narrow']], ['Protect personal data: minimise, encrypt, control access, delete on schedule', ['personal', 'minimis', 'minimiz', 'encrypt', 'access', 'retention']]], model: 'Credentials never go into code or notebooks: I read them from environment variables, or a secrets manager in production, and keep local env files out of version control. If a key ever lands in a repository I rotate it at once, because history keeps it. I ask for the narrowest key possible, read-only with only the scopes I need. For the data itself I collect only what the analysis needs, avoid personal data where possible, restrict access, encrypt where it is stored, and delete it on a schedule that matches its purpose.' },
      { q: 'A stakeholder wants live data in a dashboard from an API that allows only 1,000 calls a day. How do you design it?', level: 'hard', points: [['Clarify how fresh the data really needs to be', ['fresh', 'how often', 'clarify', 'requirement', 'latency']], ['Fetch on a schedule into a cache or database; the dashboard reads the store, not the API', ['cache', 'database', 'store', 'schedule', 'not the api']], ['Budget the calls: incremental updates, batch endpoints, larger pages', ['budget', 'incremental', 'batch', 'page size', 'calls per']], ['Show the last-updated time and handle failures gracefully', ['last updated', 'timestamp', 'stale', 'fail', 'graceful']]], model: 'First I ask how fresh it must really be; "live" often means every hour. Then the dashboard must never call the API directly, because every viewer would spend the budget. A scheduled job fetches into a small database or cache, and the dashboard reads from there. I budget the calls: with 1,000 a day I can afford about 40 an hour, so I use incremental "updated since" requests, the largest page size and any batch endpoints. The dashboard shows when the data was last updated, and if a fetch fails it keeps showing the last good data with a warning.' }
    ]
  },

  {
    id: 'dashboards', title: 'Interactive dashboards with Plotly and Dash', tracks: ['da', 'ds'],
    uses: ['Business KPI and operations dashboards', 'Monitoring model performance and data quality', 'Sharing analysis with non-technical teams'],
    tasks: [
      {
        id: 'db-callback', title: 'The logic behind a dropdown callback', level: 'easy',
        prompt: `In Dash, a **callback** runs when a control changes and returns new data for a chart. Keep the logic in a plain function so it can be tested.

Write \`monthly_series(rows, region)\` where \`rows\` is a list of dictionaries with keys \`month\` ("2025-01"), \`region\` and \`sales\`:

- If \`region\` is "All", use every row; otherwise only rows of that region.
- Sum sales per month and return \`{"x": [months sorted], "y": [totals in the same order]}\`.
- A region with no rows returns \`{"x": [], "y": []}\`.`,
        starter: R`def monthly_series(rows, region):
    pass
`,
        solution: R`def monthly_series(rows, region):
    totals = {}
    for r in rows:
        if region != "All" and r["region"] != region:
            continue
        totals[r["month"]] = totals.get(r["month"], 0) + r["sales"]
    months = sorted(totals)
    return {"x": months, "y": [totals[m] for m in months]}
`,
        tests: [
          { name: 'One region', code: R`rows = [{"month": "2025-02", "region": "North", "sales": 5},
        {"month": "2025-01", "region": "North", "sales": 3},
        {"month": "2025-01", "region": "South", "sales": 7},
        {"month": "2025-01", "region": "North", "sales": 2}]
assert monthly_series(rows, "North") == {"x": ["2025-01", "2025-02"], "y": [5, 5]}, 'North: January 3 + 2, February 5, months sorted'` },
          { name: 'All regions', code: R`rows = [{"month": "2025-01", "region": "North", "sales": 3},
        {"month": "2025-01", "region": "South", "sales": 7}]
assert monthly_series(rows, "All") == {"x": ["2025-01"], "y": [10]}, '"All" adds every region together'` },
          { name: 'Unknown region', code: R`assert monthly_series([{"month": "2025-01", "region": "North", "sales": 3}], "West") == {"x": [], "y": []}, 'No matching rows gives empty lists'` }
        ]
      },
      {
        id: 'db-kpi', title: 'A KPI card with change and trend', level: 'medium',
        prompt: `A dashboard shows KPI cards such as "Revenue: 120,000 (+20.0%)". Write \`kpi_card(current, previous, flat_band=1.0)\` returning a dictionary:

- \`value\`: \`current\`
- \`change_pct\`: percentage change from \`previous\`, rounded to 1 decimal place; \`None\` if \`previous\` is 0
- \`trend\`: "up" if the change is above \`flat_band\` percent, "down" if below minus \`flat_band\`, otherwise "flat". If \`change_pct\` is \`None\`, the trend is "new".
- \`label\`: the value formatted with thousands separators and no decimals, followed by the change in brackets with a sign and one decimal, e.g. "120,000 (+20.0%)". With no previous value, just "120,000".`,
        starter: R`def kpi_card(current, previous, flat_band=1.0):
    pass
`,
        solution: R`def kpi_card(current, previous, flat_band=1.0):
    if previous == 0:
        return {"value": current, "change_pct": None, "trend": "new", "label": f"{current:,.0f}"}
    change = round((current - previous) / abs(previous) * 100, 1)
    if change > flat_band:
        trend = "up"
    elif change < -flat_band:
        trend = "down"
    else:
        trend = "flat"
    return {"value": current, "change_pct": change, "trend": trend, "label": f"{current:,.0f} ({change:+.1f}%)"}
`,
        tests: [
          { name: 'Growth', code: R`r = kpi_card(120000, 100000)
assert r["change_pct"] == 20.0 and r["trend"] == "up", 'From 100,000 to 120,000 is +20%'
assert r["label"] == "120,000 (+20.0%)", 'Label with thousands separator and signed change'` },
          { name: 'Decline and flat band', code: R`assert kpi_card(90, 100)["trend"] == "down", '-10% is down'
r = kpi_card(1005, 1000)
assert r["change_pct"] == 0.5 and r["trend"] == "flat", '+0.5% is inside the 1% flat band'
assert r["label"] == "1,005 (+0.5%)"` },
          { name: 'No previous value', code: R`r = kpi_card(500, 0)
assert r["change_pct"] is None and r["trend"] == "new" and r["label"] == "500", 'Avoid dividing by zero'` },
          { name: 'Negative change label', code: R`assert kpi_card(750, 1000)["label"] == "750 (-25.0%)", 'Show the minus sign'` }
        ]
      }
    ],
    quiz: [
      { q: 'What is a dashboard for?', options: ['Showing the key numbers a group needs to monitor or decide, at a glance', 'Storing the raw data behind every report', 'Training models on the latest business data', 'Replacing the database with one shared view'], answer: 0, why: 'A dashboard answers recurring questions quickly.', level: 'easy' },
      { q: 'What is a KPI?', options: ['A chart type that shows one number in large print', 'A key performance indicator: a number that tracks progress toward a goal', 'A database key that links two reporting tables', 'A colour palette agreed for all company charts'], answer: 1, why: 'Revenue, conversion rate and on-time delivery are typical KPIs.', level: 'easy' },
      { q: 'In Dash, what defines the page structure?', options: ['The callbacks, which build each element on load', 'The CSS file alone, which places every element', 'The layout: a tree of components such as html.Div and dcc.Graph', 'The database tables that the app reads from'], answer: 2, why: 'Layout says what is on the page; callbacks say how it changes.', level: 'easy' },
      { q: 'What is a callback in Dash?', options: ['A request to the server to reload the whole page', 'A chart style that redraws lines when hovered', 'A file format for saving a dashboard’s settings', 'A function that runs when an input component changes and updates output components'], answer: 3, why: 'Inputs and outputs are declared by component id and property.', level: 'easy' },
      { q: 'Which Plotly module creates common charts in one line from a DataFrame?', options: ['plotly.express', 'plotly.io only', 'dash.html', 'matplotlib'], answer: 0, why: 'For example px.line(df, x="month", y="sales").', level: 'easy' },
      { q: 'Which chart best shows a trend over time?', options: ['Pie chart', 'Line chart', 'Scatter of two categories', 'Table only'], answer: 1, why: 'Lines show change over an ordered axis.', level: 'easy' },
      { q: 'Which chart best compares sales across 6 regions?', options: ['Pie chart with 3D effect', 'Line chart', 'Bar chart, sorted by value', 'Map only'], answer: 2, why: 'Length on a common baseline is the easiest comparison to read.', level: 'easy' },
      { q: 'What does a dropdown filter on a dashboard usually do?', options: ['Changes the colour theme for the current viewer', 'Deletes the rows that are not selected from the data', 'Downloads a copy of the app to the viewer’s laptop', 'Lets the user choose a subset, such as one region, and updates the charts'], answer: 3, why: 'Filters are the most common input to callbacks.', level: 'easy' },
      { q: 'Why put the last-updated time on a dashboard?', options: ['So viewers know how fresh the numbers are', 'It is required by Dash', 'For decoration', 'To slow loading'], answer: 0, why: 'Stale data without a warning leads to wrong decisions.', level: 'easy' },
      { q: 'What is the main difference between Plotly charts and static Matplotlib images?', options: ['Plotly cannot draw lines', 'Plotly charts are interactive in the browser: hover, zoom and filter', 'Matplotlib is always faster to read', 'There is no difference'], answer: 1, why: 'Interactivity suits dashboards; static charts suit reports.', level: 'easy' },
      { q: 'A Dash callback declares Input("region", "value") and Output("chart", "figure"). What happens when the user picks a new region?', options: ['Nothing happens until the user refreshes the page', 'The whole page reloads with the new region in the URL', 'The callback runs with the new value and its return value replaces the chart’s figure', 'An error, since a figure cannot be a callback output'], answer: 2, why: 'Dash wires the change to the function automatically.', level: 'medium' },
      { q: 'Why keep the data logic of a callback in a separate plain function?', options: ['Dash requires it', 'It makes the app faster to load', 'Callbacks cannot call functions', 'It can be unit-tested without running the app'], answer: 3, why: 'The callback becomes a thin wrapper around tested logic.', level: 'medium' },
      { q: 'A KPI went from 200 to 250. What is the percentage change?', options: ['+25%', '+50%', '+20%', '+250%'], answer: 0, why: '(250 − 200) / 200 = 0.25.', level: 'medium' },
      { q: 'Continuing: it then goes from 250 back to 200. What is that change?', options: ['−25%', '−20%', '−50%', '0%'], answer: 1, why: '(200 − 250) / 250 = −0.2: the base changed.', level: 'medium' },
      { q: 'A dashboard loads a 5 million-row file on every callback. What is the fix?', options: ['Add more dropdowns so each callback reads less', 'Use a pie chart, which needs fewer data points', 'Pre-aggregate once, at start-up or in a database, and filter the small table in callbacks', 'Increase the callback timeout so it can finish'], answer: 2, why: 'Heavy work should not run on every click.', level: 'medium' },
      { q: 'Why is a y-axis that starts at 95 instead of 0 risky on a bar chart?', options: ['Bars cannot start above zero', 'It is slower', 'It hides labels', 'Bar length then exaggerates small differences'], answer: 3, why: 'Bars encode value by length, so they need a zero baseline.', level: 'medium' },
      { q: 'What is the purpose of dcc.Interval in a Dash app?', options: ['To trigger a callback on a timer, for example to refresh data every minute', 'To set the margins between charts on the page', 'To store passwords between browser sessions', 'To format dates on the x-axis of a time chart'], answer: 0, why: 'It is how a dashboard refreshes itself.', level: 'medium' },
      { q: 'How many KPIs should usually be at the top of an executive dashboard?', options: ['As many as possible, so nothing is missed', 'A handful, about 3 to 6, tied to the decisions the audience makes', 'Exactly 20, one for each department', 'None, since charts explain themselves'], answer: 1, why: 'Too many numbers and nothing stands out.', level: 'medium' },
      { q: 'Which is a sign that a chart is the wrong type?', options: ['It has a title that states the main message', 'It uses colour to separate the categories', 'Viewers need the legend and a ruler for values a sorted bar would show at once', 'It fits on a single screen without any scrolling'], answer: 2, why: 'Choose charts for the comparison the viewer needs.', level: 'medium' },
      { q: 'Where should a production Dash app read its data from?', options: ['The developer’s laptop, synced by hand each morning', 'A spreadsheet that is emailed to the team every week', 'Hard-coded lists written inside the app’s Python code', 'A maintained store such as a database or a data file refreshed by a scheduled job'], answer: 3, why: 'Separate the data pipeline from the app.', level: 'medium' },
      { q: 'Monthly revenue: 100, 110, 99. What are the month-on-month changes?', options: ['+10% and −10%', '+10% and −11%', '+11% and −9%', '+10% and −1%'], answer: 0, why: '110 / 100 = 1.10; 99 / 110 = 0.90.', level: 'hard' },
      { q: 'A dashboard averages a conversion rate per region by taking the mean of daily rates. Why can that be wrong?', options: ['Rates cannot be averaged at all, so the mean is undefined', 'Days with few visitors weigh as much as busy days; compute total conversions divided by total visitors', 'It is always right, since every day counts equally', 'Means are slow to compute when there are many regions'], answer: 1, why: 'Aggregate numerators and denominators, then divide.', level: 'hard' },
      { q: 'A callback both reads and writes the same component property. What problem can this cause?', options: ['Faster updates, since the value is cached', 'A smaller app, since one id serves both', 'A circular dependency that Dash may reject or that loops', 'Nothing, as Dash orders the steps itself'], answer: 2, why: 'Design the data flow as inputs to outputs; use State for values you only read.', level: 'hard' },
      { q: 'What is Dash’s State used for in a callback?', options: ['To trigger the callback whenever a value changes', 'To store secrets such as the database passwords', 'To set the colour theme shared by every component', 'To read a component’s current value without the change of that value triggering the callback'], answer: 3, why: 'For example, read a text box only when a button is clicked.', level: 'hard' },
      { q: 'An operations dashboard shows yesterday’s numbers as zero every morning until 9:00. What is the likely cause and fix?', options: ['The nightly pipeline lands late; show last-updated time, mark incomplete periods and alert on late data', 'A bug in Plotly that resets all values before 9:00 each day', 'Too many users open it at once early in the morning hours', 'The colour scale makes small values look like zero on screen'], answer: 0, why: 'Incomplete periods must be visible, not shown as real zeros.', level: 'hard' },
      { q: 'Two teams’ dashboards report different revenue for the same month. What is the best first step?', options: ['Pick the larger number, since revenue is rarely overstated', 'Write down each definition (gross or net, refunds, time zone, currency) and reconcile them to one agreed source', 'Delete one dashboard so only one number remains visible', 'Average the two figures and report that as the revenue'], answer: 1, why: 'Most disagreements are definitions, not arithmetic.', level: 'hard' },
      { q: 'A chart shows 12 lines in similar colours. What usually helps most?', options: ['Add a 3D effect so the lines separate in depth', 'Add more lines so the overall pattern is clearer', 'Highlight the 1 or 2 that matter and grey the rest, or use small multiples', 'Switch to a pie chart with one slice per line'], answer: 2, why: 'Focus the viewer on the comparison that matters.', level: 'hard' },
      { q: 'A public dashboard shows sales per sales representative, including small teams with one person. What is the risk?', options: ['None, since sales figures are not personal data', 'Charts get slower when groups are very small', 'Colours clash when one bar is much shorter', 'It may reveal an individual’s performance; aggregate or restrict access'], answer: 3, why: 'Dashboards can expose personal data through small groups.', level: 'hard' },
      { q: 'Why should a dashboard KPI show both the value and its comparison (target or previous period)?', options: ['A number without context cannot tell the viewer whether it is good or bad', 'It looks nicer and fills the card evenly', 'Dash requires a comparison for every number', 'It saves space by merging two cards into one'], answer: 0, why: '120,000 means little; +20% against last month or 90% of target means a lot.', level: 'hard' },
      { q: 'A dashboard is used by 200 people and each page view runs 6 heavy SQL queries. What scales best?', options: ['Add more dropdowns so each query is smaller', 'Pre-aggregate on a schedule and cache query results, so views read small tables', 'Ask users to visit the dashboard less often', 'Use a bigger font so fewer rows are shown'], answer: 1, why: 'Compute once, read many times.', level: 'hard' }
    ],
    interview: [
      { q: 'What makes a good dashboard?', level: 'easy', points: [['Built for a specific audience and decision', ['audience', 'decision', 'user', 'purpose', 'question']], ['A few key metrics with context: targets or previous period', ['few', 'kpi', 'context', 'target', 'previous', 'comparison']], ['The right chart for each comparison and a clear layout', ['chart', 'layout', 'bar', 'line', 'clear']], ['Trustworthy: clear definitions, freshness shown, numbers reconciled', ['definition', 'fresh', 'updated', 'reconcil', 'trust']]], model: 'A good dashboard starts from who uses it and what they decide with it. It shows a handful of key metrics at the top, each with context such as the target or the previous period, so a viewer knows at once whether things are good or bad. Below that, a few charts chosen for the comparison needed: lines for trends, sorted bars for categories, with filters for drilling down. And it must be trustworthy: every metric has a written definition, the last-updated time is visible, and the numbers reconcile with the finance or source system.' },
      { q: 'Explain how Dash works: layout and callbacks.', level: 'easy', points: [['Dash builds a web app in Python on top of Flask, React and Plotly', ['python', 'flask', 'react', 'plotly', 'web']], ['The layout is a tree of components with ids', ['layout', 'component', 'id', 'tree', 'div']], ['Callbacks map inputs (component, property) to outputs', ['callback', 'input', 'output', 'property', 'decorator']], ['Callbacks run on the server and return new values, such as a figure', ['server', 'return', 'figure', 'update']]], model: 'Dash lets you build an interactive web app in pure Python. Under the hood it uses Flask for the server, React in the browser and Plotly for charts. You describe the page as a layout: a tree of components such as divs, dropdowns and graphs, each with an id. Then you write callbacks: Python functions decorated with their inputs and outputs, given as a component id and property. When an input changes in the browser, Dash sends the new value to the server, runs the function, and puts the return value, for example a new figure, into the output component.' },
      { q: 'How do you choose the right chart?', level: 'easy', points: [['Start from the comparison or question', ['comparison', 'question', 'message', 'what you want']], ['Trends over time: line chart', ['trend', 'time', 'line']], ['Comparing categories: sorted bar chart', ['categor', 'bar', 'sorted', 'rank']], ['Distributions: histogram or box plot; relationships: scatter', ['distribution', 'histogram', 'box', 'relationship', 'scatter']], ['Avoid misleading choices: truncated bar axes, 3D, too many pie slices', ['mislead', 'truncat', 'axis', '3d', 'pie']]], model: 'I start from the comparison the viewer needs to make. Change over time is a line chart. Comparing categories is a bar chart, sorted so the ranking is obvious. A distribution is a histogram or box plot, and a relationship between two numbers is a scatter plot. Share of a whole can be a stacked bar, or a pie only with very few slices. I avoid things that mislead: bar charts that do not start at zero, 3D effects and dual axes that suggest a relationship. And I label axes and units, and put the key takeaway in the title.' },
      { q: 'How do you make a Dash app fast with large data?', level: 'medium', points: [['Do heavy processing once, not in every callback', ['once', 'start-up', 'startup', 'precompute', 'not every']], ['Pre-aggregate in a database or scheduled job', ['aggregat', 'database', 'scheduled', 'summary table', 'warehouse']], ['Cache callback results for repeated inputs', ['cache', 'memoiz', 'memoris', 'repeated']], ['Send less to the browser: fewer points, downsampling', ['downsampl', 'fewer points', 'browser', 'payload', 'less data']]], model: 'The rule is: do heavy work once, not on every click. I load and clean data at start-up or, better, have a scheduled job write pre-aggregated tables, such as daily sales per region and product, into a database, so callbacks filter small tables. I cache callback results for common inputs. I also send less to the browser: charts rarely need a million points, so I aggregate or downsample. If many people use the app, I run it with several workers behind a proper server, and measure where time goes before optimising anything else.' },
      { q: 'How do you make sure the numbers on a dashboard are correct?', level: 'medium', points: [['Write a clear definition for every metric', ['definition', 'define', 'metric', 'document']], ['Reconcile against a trusted source, such as finance figures', ['reconcil', 'trusted', 'finance', 'source of truth', 'match']], ['Automated checks in the pipeline: counts, nulls, ranges', ['check', 'test', 'count', 'null', 'range', 'automat']], ['Show freshness and mark incomplete periods', ['fresh', 'last updated', 'incomplete', 'partial']]], model: 'Every metric gets a written definition: what is counted, gross or net, which time zone, which currency. I reconcile key totals with a source the business already trusts, such as the finance system, and investigate any gap before launch. The data pipeline has automated checks: row counts, missing values, value ranges and duplicates, which stop the refresh or raise an alert. On the dashboard itself I show when the data was last updated and mark the current, incomplete period so a half month is not read as a collapse.' },
      { q: 'A manager says the dashboard is not used. What do you do?', level: 'medium', points: [['Talk to users: what decisions they make and what they actually use', ['talk', 'interview', 'user', 'decision', 'ask']], ['Check usage data: which pages and filters are used', ['usage', 'analytics', 'views', 'clicks', 'data']], ['Simplify: fewer metrics tied to decisions, faster load', ['simplif', 'fewer', 'focus', 'faster', 'remove']], ['Build trust and fit it into existing routines, such as weekly meetings', ['trust', 'routine', 'meeting', 'email', 'workflow']]], model: 'I would talk to the intended users first: what decisions do they make each week, where do they get numbers today, and what do they distrust or find slow? I would look at usage logs to see which pages are opened at all. Usually the fix is to simplify: fewer metrics, each tied to a decision, a faster page and a clear headline. Trust matters too, so I would reconcile numbers with what they already use. Finally I would fit it into a routine, for example the weekly operations meeting or a scheduled email snapshot, because a dashboard nobody opens does not change decisions.' },
      { q: 'How would you design an operations dashboard for a delivery company?', level: 'medium', points: [['Ask who uses it and what they act on', ['who', 'audience', 'act', 'decision', 'dispatcher', 'manager']], ['KPIs: on-time rate, deliveries, failures, delay causes', ['on-time', 'on time', 'deliveries', 'failed', 'delay', 'kpi']], ['Filters by region, depot and day; drill-down to problem routes', ['filter', 'region', 'depot', 'drill', 'route']], ['Refresh cadence and alerts for problems', ['refresh', 'alert', 'real-time', 'hourly', 'threshold']]], model: 'I would first ask who uses it: depot managers acting during the day need different views from the weekly management review. For a depot manager the top row would be deliveries planned, completed, failed and the on-time rate against target, refreshed every 15 minutes. Below, a chart of on-time rate by hour, failure reasons ranked, and a table of the routes running late, with filters for depot and day and a drill-down to each route. Thresholds trigger alerts so nobody has to stare at it. Management gets a separate weekly view with trends.' },
      { q: 'How do you deploy a Dash app for a team, securely?', level: 'hard', points: [['Run it with a production server, not the debug server', ['production', 'gunicorn', 'debug', 'server', 'wsgi']], ['Put it behind authentication and HTTPS', ['authentication', 'login', 'sso', 'https', 'access']], ['Keep secrets in environment variables; read-only database access', ['secret', 'environment', 'read-only', 'credentials']], ['Containerise, monitor and separate data refresh from the app', ['container', 'docker', 'monitor', 'logs', 'refresh', 'separate']]], model: 'I turn off debug mode and run the app with a production server such as gunicorn, usually in a container. It sits behind the company’s login, ideally single sign-on, and is served over HTTPS; dashboards often show sensitive numbers, so access is limited to the right group. Database credentials come from environment variables or a secrets store, with a read-only account. Data refresh runs as a separate scheduled job, not inside the app. I add logs and a health check, and monitor response times and errors so problems are caught before the users notice.' },
      { q: 'A KPI on your dashboard dropped 30% overnight. Walk me through what you do.', level: 'hard', points: [['Check whether the data is complete and the pipeline ran', ['pipeline', 'complete', 'late', 'partial', 'ran', 'fresh']], ['Check for definition or source changes', ['definition', 'source', 'change', 'schema', 'filter']], ['Drill down by segment to localise the drop', ['segment', 'drill', 'region', 'product', 'channel', 'localis', 'localiz']], ['Confirm with the business before alarming anyone, then communicate', ['confirm', 'business', 'communicat', 'stakeholder', 'context']]], model: 'Before anything else I check the data: did the pipeline run fully, is yesterday complete, did a source arrive late or did a schema or definition change, such as a new filter? Many overnight drops are data problems. If the data is complete, I drill down by region, product and channel to find where the drop is concentrated, which usually points to a cause, such as a payment outage in one channel. I confirm the finding with the people who run that part of the business, then communicate what happened, how sure we are and what we are checking next.' },
      { q: 'How would you build a dashboard that monitors a machine-learning model in production?', level: 'hard', points: [['Input data quality and drift', ['input', 'drift', 'data quality', 'distribution', 'missing']], ['Prediction distribution and confidence', ['prediction', 'confidence', 'score distribution', 'output']], ['Model quality once labels arrive, by segment', ['accuracy', 'quality', 'label', 'segment', 'performance', 'delayed']], ['Operational metrics: latency, errors, volume; alerts', ['latency', 'error', 'volume', 'alert', 'operational']], ['Business impact metrics', ['business', 'impact', 'revenue', 'kpi', 'outcome']]], model: 'I would cover four layers. Operations: request volume, latency and error rate. Inputs: missing values and drift of the key features compared with training data. Outputs: the distribution of predictions and confidence, which often moves before quality does. Quality: once true labels arrive, accuracy or the relevant metric over time and by segment, because averages hide a failing group. On top, the business metric the model is meant to move. Each panel gets a threshold and an alert, so the dashboard is for investigation and the alerts do the watching.' }
    ]
  },

  {
    id: 'model-serving', title: 'From notebook to a model service', tracks: ['ds', 'mle', 'mlops'],
    uses: ['Putting a trained model behind an API for other systems', 'Turning analysis notebooks into maintainable, tested code', 'Small internal ML services and demos'],
    tasks: [
      {
        id: 'ms-validate', title: 'Validate a prediction request', level: 'easy',
        prompt: `A prediction service must reject bad input before it reaches the model. A schema is a dictionary like:

\`\`\`
{"age": {"type": "number", "min": 0, "max": 120}, "city": {"type": "string"}}
\`\`\`

Write \`validate(body, schema)\` that returns a list of error strings (empty if the body is valid). Check fields in the order of the schema:

- Missing field: \`"<field>: required"\`
- Type \`"number"\` accepts int or float but **not** bool; type \`"string"\` accepts str. Wrong type: \`"<field>: expected <type>"\`
- If \`min\` or \`max\` is given and the number is outside: \`"<field>: out of range"\`

Unknown extra fields are ignored. Report at most one error per field.`,
        starter: R`def validate(body, schema):
    pass
`,
        solution: R`def validate(body, schema):
    errors = []
    for field, rule in schema.items():
        if field not in body:
            errors.append(f"{field}: required")
            continue
        value = body[field]
        if rule["type"] == "number":
            if isinstance(value, bool) or not isinstance(value, (int, float)):
                errors.append(f"{field}: expected number")
                continue
            if ("min" in rule and value < rule["min"]) or ("max" in rule and value > rule["max"]):
                errors.append(f"{field}: out of range")
        elif rule["type"] == "string":
            if not isinstance(value, str):
                errors.append(f"{field}: expected string")
    return errors
`,
        tests: [
          { name: 'Valid body', code: R`S = {"age": {"type": "number", "min": 0, "max": 120}, "city": {"type": "string"}}
assert validate({"age": 30, "city": "Cairo", "extra": 1}, S) == [], 'A valid body gives no errors; extra fields are ignored'` },
          { name: 'Missing and wrong types', code: R`S = {"age": {"type": "number", "min": 0, "max": 120}, "city": {"type": "string"}}
assert validate({"city": 5}, S) == ["age: required", "city: expected string"], 'Errors in schema order'
assert validate({"age": True, "city": "x"}, S) == ["age: expected number"], 'A bool is not a number'` },
          { name: 'Range', code: R`S = {"age": {"type": "number", "min": 0, "max": 120}}
assert validate({"age": -1}, S) == ["age: out of range"]
assert validate({"age": 120.0}, S) == [], 'Bounds are inclusive and floats are allowed'` }
        ]
      },
      {
        id: 'ms-handler', title: 'A safe /predict handler', level: 'medium',
        prompt: `Write the core of a \`/predict\` endpoint as a plain function \`handle_predict(raw, model, schema, version)\` that returns \`(status_code, body_dict)\`:

1. Parse \`raw\` (a JSON string). If it is not valid JSON or not a JSON object: \`(400, {"error": "invalid JSON"})\`.
2. Validate with \`validate(body, schema)\` (provided in the starter). If there are errors: \`(422, {"errors": [...]})\`.
3. Call \`model(body)\`. If it raises: \`(500, {"error": "prediction failed"})\`. Never put the exception text in the response.
4. Otherwise: \`(200, {"prediction": result, "model_version": version})\`.`,
        starter: R`import json

def validate(body, schema):
    errors = []
    for field, rule in schema.items():
        if field not in body:
            errors.append(f"{field}: required")
        elif rule["type"] == "number" and (isinstance(body[field], bool) or not isinstance(body[field], (int, float))):
            errors.append(f"{field}: expected number")
    return errors

def handle_predict(raw, model, schema, version):
    pass
`,
        solution: R`import json

def validate(body, schema):
    errors = []
    for field, rule in schema.items():
        if field not in body:
            errors.append(f"{field}: required")
        elif rule["type"] == "number" and (isinstance(body[field], bool) or not isinstance(body[field], (int, float))):
            errors.append(f"{field}: expected number")
    return errors

def handle_predict(raw, model, schema, version):
    try:
        body = json.loads(raw)
    except (ValueError, TypeError):
        return 400, {"error": "invalid JSON"}
    if not isinstance(body, dict):
        return 400, {"error": "invalid JSON"}
    errors = validate(body, schema)
    if errors:
        return 422, {"errors": errors}
    try:
        result = model(body)
    except Exception:
        return 500, {"error": "prediction failed"}
    return 200, {"prediction": result, "model_version": version}
`,
        tests: [
          { name: 'Successful prediction', code: R`S = {"x": {"type": "number"}}
assert handle_predict('{"x": 2}', lambda b: b["x"] * 10, S, "v3") == (200, {"prediction": 20, "model_version": "v3"}), 'Return 200 with the prediction and version'` },
          { name: 'Bad JSON', code: R`S = {"x": {"type": "number"}}
assert handle_predict('{"x": ', lambda b: 0, S, "v1") == (400, {"error": "invalid JSON"}), 'Broken JSON is a 400'
assert handle_predict('[1, 2]', lambda b: 0, S, "v1") == (400, {"error": "invalid JSON"}), 'A JSON list is not an object'` },
          { name: 'Validation errors', code: R`S = {"x": {"type": "number"}, "y": {"type": "number"}}
assert handle_predict('{"x": "a"}', lambda b: 0, S, "v1") == (422, {"errors": ["x: expected number", "y: required"]}), 'Invalid fields are a 422 with the list of errors'` },
          { name: 'Model failure is hidden', code: R`S = {"x": {"type": "number"}}
def boom(b):
    raise RuntimeError("secret path /models/prod.pkl")
status, body = handle_predict('{"x": 1}', boom, S, "v1")
assert status == 500 and body == {"error": "prediction failed"}, 'Return a generic 500 without the exception text'` }
        ]
      }
    ],
    quiz: [
      { q: 'Why turn notebook code into functions and modules before deploying?', options: ['So it can be tested, reused and run without a notebook', 'Notebooks are illegal in production', 'Functions are always faster', 'To make it longer'], answer: 0, why: 'Hidden cell order and global state make notebooks fragile.', level: 'easy' },
      { q: 'What does a model-serving API usually expose?', options: ['The training data, so clients can check the model', 'An endpoint such as POST /predict that takes features and returns a prediction', 'The notebook, rendered as a web page', 'Direct access to the GPU for each client'], answer: 1, why: 'Other systems call it over HTTP.', level: 'easy' },
      { q: 'Which format is most commonly used for request and response bodies of a prediction API?', options: ['CSV', 'PDF', 'JSON', 'Excel'], answer: 2, why: 'JSON is easy for any language to produce and parse.', level: 'easy' },
      { q: 'What is Flask?', options: ['A database for storing model predictions', 'A chart library for model dashboards', 'A file format for saving trained models', 'A lightweight Python web framework for building web apps and APIs'], answer: 3, why: 'You map URLs to Python functions.', level: 'easy' },
      { q: 'What does FastAPI add on top of a basic web framework?', options: ['Request validation from type hints and automatic API documentation', 'Built-in model training and tuning', 'A database engine for storing requests', 'Charts of the traffic it receives'], answer: 0, why: 'Pydantic models validate inputs and produce an OpenAPI schema.', level: 'easy' },
      { q: 'Why save the whole preprocessing pipeline with the model, not just the model?', options: ['The combined file is smaller than the model alone', 'The service must transform inputs exactly as in training, or predictions will be wrong', 'Flask can only load scikit-learn pipelines', 'The pipeline retrains faster in production'], answer: 1, why: 'Training-serving skew is a classic bug.', level: 'easy' },
      { q: 'What is a requirements file (or lock file) for?', options: ['Listing the API endpoints the service exposes', 'Storing the passwords the service needs', 'Recording exact package versions so the service runs the same everywhere', 'Logging each request the service receives'], answer: 2, why: 'A different library version can change results or break loading.', level: 'easy' },
      { q: 'What does a Docker container provide for a model service?', options: ['Higher model accuracy through isolation', 'A faster CPU than the host machine itself has', 'Automatic labels for incoming requests', 'A package of code, dependencies and runtime that runs the same on any host'], answer: 3, why: 'It ends "works on my machine" problems.', level: 'easy' },
      { q: 'Which HTTP status code fits a request with a missing required field?', options: ['422 or 400', '200 or 201', '500 or 503', '301 or 302'], answer: 0, why: 'Client mistakes are 4xx; 422 means the body was understood but invalid.', level: 'easy' },
      { q: 'What is a health-check endpoint for?', options: ['Retraining the model when accuracy drops', 'Letting the platform check the service is up and ready, and restart it if not', 'Showing charts of the model’s accuracy', 'Storing logs of every request received'], answer: 1, why: 'Load balancers and orchestrators rely on it.', level: 'easy' },
      { q: 'Why load the model once at start-up instead of inside the predict function?', options: ['JSON requests require a preloaded model', 'Loading at start-up uses less memory overall', 'Loading on every request can add seconds of latency and wastes resources', 'A preloaded model gives more accurate predictions'], answer: 2, why: 'Load once, predict many times.', level: 'medium' },
      { q: 'A model was trained with scikit-learn 1.3 and the server has 1.5. What can happen?', options: ['Nothing, since pickles are version-independent', 'Faster predictions from the newer release', 'Better accuracy from improved algorithms', 'Loading can fail or behave differently; pin the version used in training'], answer: 3, why: 'Pickled objects depend on the library version.', level: 'medium' },
      { q: 'What should a /predict response include besides the prediction?', options: ['The model version, so every result can be traced', 'A sample of the training data', 'The server’s internal file paths', 'Nothing, to keep it small'], answer: 0, why: 'Version ids make debugging and audits possible.', level: 'medium' },
      { q: 'A notebook cell uses a variable defined in a cell further down. What problem does this show?', options: ['None, since Jupyter resolves the order itself', 'Hidden state: it works only because cells ran out of order; restart and run all', 'A Python bug in how variables are scoped', 'A Jupyter bug that the next version fixes'], answer: 1, why: '"Restart and run all" is the minimum reproducibility test.', level: 'medium' },
      { q: 'What should a unit test for a prediction service check?', options: ['That the documentation pages render in the right font', 'Only that the server starts without raising an error', 'Valid input gets a well-formed prediction, invalid input a clear 4xx, known examples the expected output', 'Nothing, since a model’s outputs cannot be tested at all'], answer: 2, why: 'Test the contract, the validation and a few golden examples.', level: 'medium' },
      { q: 'Why should a 500 error response not include the full exception text?', options: ['It is too long for most HTTP clients to accept', 'JSON cannot hold the characters in a traceback', 'Clients cannot read text inside an error response', 'It can leak internals such as paths, data or secrets; log details on the server instead'], answer: 3, why: 'Clients get a generic message; logs get the details.', level: 'medium' },
      { q: 'Your service takes 50 ms per prediction on one worker. Roughly how many requests per second can one worker handle?', options: ['About 20', 'About 50', 'About 2', 'About 500'], answer: 0, why: '1 second / 0.05 s = 20.', level: 'medium' },
      { q: 'Where should the model file live in production?', options: ['Inside the Git repository with the code', 'In a model registry or versioned storage, referenced by version', 'On a developer laptop', 'In the README'], answer: 1, why: 'Large binaries do not belong in Git; versions must be traceable.', level: 'medium' },
      { q: 'What is the difference between batch and online (real-time) prediction?', options: ['Batch is always more accurate, as it sees more data', 'Online needs no saved model, as it trains per request', 'Batch scores many records on a schedule; online answers each request immediately', 'They are the same apart from the server size'], answer: 2, why: 'Many use cases, such as nightly churn scores, do not need an API at all.', level: 'medium' },
      { q: 'Which step belongs in "prepare to deploy" for a notebook project?', options: ['Adding more plots to explain the model’s results', 'Renaming the notebook to match the service’s name', 'Deleting the tests that slow down the build step', 'Pinning dependencies, moving settings to config or environment variables, adding a run command'], answer: 3, why: 'The service must start the same way on any machine.', level: 'medium' },
      { q: 'A new model version is ready. What is the safest way to release it?', options: ['Shadow or canary: try it on a small share of traffic, compare metrics, then roll out with a rollback path', 'Replace the old one at once for everyone, then watch the error rate', 'Ask a few users to try it and report anything that looks wrong', 'Release it on a quiet Friday evening when traffic is low'], answer: 0, why: 'Gradual rollouts limit the damage of surprises.', level: 'hard' },
      { q: 'Predictions in production look worse than in the notebook, though the model file is the same. What is the most likely cause?', options: ['The server is slower, so predictions time out', 'Training-serving skew: features are computed differently in the service', 'JSON rounds every number to two decimals', 'The model forgets patterns after deployment'], answer: 1, why: 'Share one feature pipeline between training and serving.', level: 'hard' },
      { q: 'A service gets 200 requests per second and each takes 50 ms. Roughly how many busy workers does it need at minimum?', options: ['1', '4', '10', '200'], answer: 2, why: '200 requests × 0.05 s = 10 worker-seconds per second; add headroom on top.', level: 'hard' },
      { q: 'Your model needs 2 seconds per request. Users call it from a web page. What design helps?', options: ['Raise the request timeout to 60 seconds for everyone', 'Retry on the client until a response arrives in time', 'Remove input validation to save time on each request', 'Run it asynchronously: accept the job, return an id, and let the client poll or receive a callback'], answer: 3, why: 'Long work should not hold a request open.', level: 'hard' },
      { q: 'How should a prediction service log requests without creating a privacy problem?', options: ['Log ids, timings, model version and summary values; mask or drop personal fields, and set a retention period', 'Log every field of every request and keep it for ever', 'Log nothing at all, so no personal data is ever stored', 'Log only the errors, each with its full request body'], answer: 0, why: 'You need traceability without collecting more than necessary.', level: 'hard' },
      { q: 'Inputs to the service slowly shift: average age rises from 35 to 48 over months. What should catch this?', options: ['Unit tests of the feature functions in the build', 'Input drift monitoring that compares live feature distributions with training data and alerts', 'A bigger server that can handle older customers', 'Restarting the container every night to reset it'], answer: 1, why: 'Drift is invisible to tests; only monitoring sees it.', level: 'hard' },
      { q: 'Why is it useful that FastAPI generates an OpenAPI schema?', options: ['It speeds up the model by caching every response', 'It retrains the model from the requests it receives', 'Clients can see and test the exact request and response format, and code can be generated from it', 'It encrypts all traffic between the client and server'], answer: 2, why: 'A clear contract between teams.', level: 'hard' },
      { q: 'A colleague pickles a model and the service unpickles files uploaded by users. What is the risk?', options: ['Slower loading when many users upload at once', 'Larger files that fill the disk over time', 'Wrong predictions, but no security problem', 'Unpickling untrusted data can run arbitrary code; never load untrusted pickles'], answer: 3, why: 'Pickle is not a safe format for untrusted input.', level: 'hard' },
      { q: 'What is the purpose of an integration test that starts the container and calls /predict?', options: ['It checks that the whole packaged service works, including dependencies and the model file', 'It replaces monitoring once the service is live', 'It measures the model’s accuracy on all the data', 'It produces example requests for the documentation'], answer: 0, why: 'Unit tests cannot see packaging mistakes.', level: 'hard' },
      { q: 'Your notebook used `df.dropna()` before training. In the service, a request with a missing field arrives. What should happen?', options: ['Predict anyway and let the model handle the NaN', 'Reject it with a clear 4xx, or apply the same documented imputation used in training', 'Crash with a 500 so the problem is noticed', 'Return 0 as a safe default prediction'], answer: 1, why: 'The service must handle missing data deliberately and consistently.', level: 'hard' }
    ],
    interview: [
      { q: 'How do you turn a notebook into production code?', level: 'easy', points: [['Restart and run all to remove hidden state', ['restart', 'run all', 'hidden state', 'order']], ['Refactor into functions and modules with clear inputs and outputs', ['function', 'module', 'refactor', 'package']], ['Add tests and code style checks', ['test', 'lint', 'style', 'pytest']], ['Move configuration out of code; pin dependencies', ['config', 'environment', 'pin', 'requirements', 'version']]], model: 'First I restart the kernel and run all cells, which exposes hidden state from cells run out of order. Then I refactor: loading, cleaning, feature building, training and prediction become functions in Python modules with clear inputs and outputs, and the notebook just calls them. I add unit tests for the tricky parts, such as feature functions and edge cases, and run a formatter and linter. Paths, thresholds and credentials move into configuration files or environment variables, and I pin the package versions. The result can run from the command line, in a scheduled job or behind an API.' },
      { q: 'What does a minimal model-serving API look like?', level: 'easy', points: [['Load the model and preprocessing once at start-up', ['load', 'start-up', 'startup', 'once']], ['A POST /predict endpoint that accepts JSON', ['post', 'predict', 'endpoint', 'json']], ['Validate the input before predicting', ['validat', 'schema', 'pydantic', 'check']], ['Return the prediction with the model version; add a health endpoint', ['version', 'health', 'return', 'response']]], model: 'At start-up the service loads the model together with its preprocessing pipeline, once. It exposes a POST /predict endpoint that accepts JSON. The body is validated against a schema, for example a Pydantic model in FastAPI, and invalid requests get a clear 422 response. Valid requests are transformed with the same pipeline as in training and passed to the model. The response contains the prediction and the model version. A separate health endpoint tells the platform the service is ready. Everything is packaged in a container with pinned dependencies.' },
      { q: 'Flask or FastAPI for a model service?', level: 'easy', points: [['Both are Python web frameworks that map routes to functions', ['route', 'framework', 'function', 'both']], ['FastAPI validates requests from type hints with Pydantic and generates docs', ['pydantic', 'type hint', 'validat', 'docs', 'openapi']], ['FastAPI supports async for many concurrent I/O-bound requests', ['async', 'concurren', 'i/o', 'await']], ['Flask is simple and widely known; choice also depends on the team', ['simple', 'familiar', 'team', 'existing', 'mature']]], model: 'Both map URLs to Python functions and either can serve a model. FastAPI gives a lot for free: request validation from type hints using Pydantic models, clear 422 errors, and automatic interactive documentation from the OpenAPI schema. It also supports async handlers, which helps when the service waits on databases or other APIs. Flask is minimal, mature and very widely known, so it is fine for a small service, especially if the team already uses it. For a new prediction API I usually choose FastAPI because validation and documentation are exactly what such a service needs.' },
      { q: 'What is training-serving skew and how do you prevent it?', level: 'medium', points: [['Features are computed differently in training and in serving', ['different', 'training', 'serving', 'feature', 'mismatch']], ['Causes: duplicated code, different libraries, different data sources or time windows', ['duplicat', 'library', 'source', 'window', 'version']], ['Prevent: one shared pipeline saved with the model, pinned versions', ['shared', 'pipeline', 'same code', 'pin', 'saved']], ['Test with golden examples and monitor live feature distributions', ['golden', 'test', 'monitor', 'distribution', 'compare']]], model: 'Training-serving skew is when the model sees features computed one way during training and another way in production. It happens when feature code is rewritten for the service, when library versions differ, or when serving uses a different data source or time window. I prevent it by saving the whole preprocessing pipeline with the model and using that same object in the service, with pinned versions. I add golden-example tests: a few known inputs whose features and predictions must match the notebook exactly. In production I monitor feature distributions against training data.' },
      { q: 'How do you version and release a new model safely?', level: 'medium', points: [['Version models in a registry with their data, code and metrics', ['registry', 'version', 'metadata', 'metric', 'lineage']], ['Validate offline against the current model on the same test set', ['offline', 'compare', 'test set', 'baseline', 'evaluat']], ['Release gradually: shadow, canary or A/B', ['shadow', 'canary', 'a/b', 'gradual', 'percent']], ['Monitor and keep a fast rollback', ['monitor', 'rollback', 'roll back', 'previous', 'revert']]], model: 'Every model is stored in a registry with a version, the data and code that produced it, and its evaluation metrics. A candidate must beat the current model on the same held-out test set, including important segments. Then I release gradually: first in shadow mode, scoring live traffic without affecting anyone, then as a canary on a small share of traffic while I compare business and technical metrics. Rollout continues only if they hold. The service always knows the previous version, so rolling back is a configuration change, not an emergency rebuild.' },
      { q: 'How do you test a model service?', level: 'medium', points: [['Unit tests for preprocessing and validation', ['unit', 'preprocess', 'feature', 'validat']], ['Contract tests: valid and invalid requests give the right status and shape', ['contract', 'status', '422', '400', 'shape', 'schema']], ['Golden examples with expected predictions', ['golden', 'expected', 'known', 'example', 'fixture']], ['Integration test of the container, plus load tests', ['integration', 'container', 'docker', 'load test', 'latency']]], model: 'I test at several levels. Unit tests cover feature functions and validation, including edge cases such as missing values and extreme numbers. Contract tests call the API with valid and invalid requests and check status codes and response shape: 200 with a prediction and version, 422 with field errors, 400 for broken JSON. Golden examples are a few fixed inputs whose predictions must not change unexpectedly between builds. An integration test starts the real container and calls the endpoint, catching packaging mistakes, and a load test checks latency at the expected traffic.' },
      { q: 'When would you use batch prediction instead of a real-time API?', level: 'medium', points: [['When predictions are not needed instantly, such as nightly scores', ['not needed', 'nightly', 'schedule', 'daily', 'instantly']], ['Batch is simpler, cheaper and easier to monitor', ['simpler', 'cheaper', 'cost', 'monitor', 'easier']], ['Real-time when the input only exists at request time or the decision is immediate', ['request time', 'immediate', 'interactive', 'fraud', 'real-time', 'real time']], ['Hybrid: precompute where possible, compute the rest online', ['hybrid', 'precompute', 'cache', 'combine']]], model: 'If the predictions can be computed ahead of time, I prefer batch: for example, nightly churn scores written to a table that the marketing tool reads in the morning. Batch is simpler, cheaper, easier to retry and to monitor, and has no latency requirements. A real-time API is needed when the input only exists at request time or the decision is immediate, such as checking a card payment for fraud or ranking search results. Often the best design is hybrid: precompute expensive features or scores in batch and compute only the last, request-specific part online.' },
      { q: 'Your prediction API is too slow under load. How do you fix it?', level: 'hard', points: [['Measure: where does the time go, at what load', ['measure', 'profile', 'latency', 'percentile', 'where']], ['Remove waste: load once, avoid per-request heavy work, cache', ['load once', 'cache', 'per-request', 'precompute']], ['Scale: more workers or replicas, batching requests', ['worker', 'replica', 'scale', 'batch', 'horizontal']], ['Make the model cheaper: smaller model, quantisation, optimised runtime', ['smaller', 'quantis', 'quantiz', 'onnx', 'runtime', 'distil']]], model: 'I measure first: latency percentiles at realistic load and a breakdown per step, such as parsing, feature lookups, preprocessing and inference. Common waste includes loading the model or reading files per request, slow database lookups for features, and Python loops in preprocessing; I fix those and cache repeated work. Then I scale: more worker processes per container, more replicas behind the load balancer, and micro-batching requests if the model runs faster on batches. If inference itself dominates, I make the model cheaper with a smaller or distilled model, quantisation or an optimised runtime, checking accuracy after each change.' },
      { q: 'What should you monitor once a model service is live?', level: 'hard', points: [['Service health: traffic, latency, error rates', ['latency', 'error', 'traffic', 'uptime', 'health']], ['Input data: missing values, schema violations, drift', ['input', 'drift', 'missing', 'schema', 'distribution']], ['Prediction distribution and confidence', ['prediction distribution', 'output', 'confidence', 'score']], ['Model quality when labels arrive, and business impact', ['label', 'accuracy', 'quality', 'business', 'impact', 'delayed']], ['Alerts with owners and runbooks', ['alert', 'owner', 'runbook', 'on-call', 'threshold']]], model: 'I monitor the service, the data and the model. Service: request rate, latency percentiles and error rates, like any API. Data: validation failures, missing values and drift of key features compared with the training set. Model outputs: the distribution of predictions and confidence, which often shifts before accuracy visibly drops. Quality: once true outcomes arrive, the model metric over time and by segment, plus the business metric it is meant to improve. Each signal has a threshold, an alert, an owner and a short runbook, so a problem leads to action rather than a forgotten chart.' },
      { q: 'Walk me through deploying a churn model that a data scientist built in a notebook.', level: 'hard', points: [['Clarify use: batch scores or real-time, who consumes them', ['batch', 'real-time', 'consum', 'use', 'who']], ['Refactor, test and save the full pipeline with a version', ['refactor', 'test', 'pipeline', 'version', 'registry']], ['Package with pinned dependencies in a container; configuration outside code', ['container', 'docker', 'pin', 'config', 'environment']], ['Release gradually and compare with the current process', ['shadow', 'canary', 'gradual', 'compare', 'a/b']], ['Monitor drift and quality; plan retraining', ['monitor', 'drift', 'retrain', 'quality', 'schedule']]], model: 'First I ask how the scores will be used. If the retention team calls customers weekly, a nightly or weekly batch job is enough; no API needed. Then I refactor the notebook into tested modules, check it reproduces the notebook’s results, and save the full preprocessing and model pipeline with a version in a registry. I package it in a container with pinned dependencies and configuration from the environment, scheduled by the team’s orchestrator. The first runs go in shadow, compared with the current way of choosing customers. Then I monitor input drift and, as churn outcomes arrive, quality, with a retraining schedule.' }
    ]
  }
];
