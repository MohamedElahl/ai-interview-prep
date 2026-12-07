=== sql-core ===
# Think before you type

Every SQL question has a **grain**: what one output row stands for. One row per customer, one row per customer and month, one row per order. Decide the grain before you write a single clause, because it tells you which table to start from, what to put in `GROUP BY`, and which joins are dangerous. A join to a table that has several rows per key repeats your rows; if the amount you want to add up lives at a coarser grain than the joined rows, it gets counted several times.

The second habit is to name the edge cases out loud. Can the column be **NULL**? Can two rows **tie**? Can a group be **empty**, such as a customer with no orders or a league with no played matches? Interviewers and automated checkers both test these, and most wrong answers fail on one of them, not on syntax.

SQL runs the clauses in a fixed logical order, which explains many surprises:

1. `FROM` and the joins build the rows.
2. `WHERE` removes rows.
3. `GROUP BY` forms groups.
4. `HAVING` removes groups.
5. `SELECT` computes the output columns.
6. `ORDER BY` sorts, and `LIMIT` cuts.

So `WHERE` cannot use an aggregate, and a column alias from `SELECT` is not yet known in `WHERE`.

# Cheat sheet

| Pattern | Shape | Mistake it avoids |
| --- | --- | --- |
| Missing values | `COALESCE(discount, 0)`, `IS NULL` | `amount - NULL` is NULL; `= NULL` is never true |
| Banding | `CASE WHEN ... THEN ... ELSE ... END` | Forgetting NULL and boundary values; the first true `WHEN` wins |
| Filter rows, then groups | `WHERE` before `GROUP BY`, `HAVING` after | Using `COUNT(*)` on rows you meant to exclude |
| Keep every left row | `LEFT JOIN` with the condition in `ON`, `COUNT(o.id)` | Inner join drops empty groups; `COUNT(*)` gives 1 |
| Anti-join | `NOT EXISTS (...)` or `LEFT JOIN ... WHERE r.id IS NULL` | `NOT IN` returns nothing if the list holds a NULL |
| Self join | `employees e JOIN employees m ON m.id = e.manager_id` | Top-level people with a NULL manager |
| Two roles, one lookup | join `teams` twice as `h` and `a` | Showing only the home team’s name |
| Deduplicate | `ROW_NUMBER() OVER (PARTITION BY key ORDER BY rule, id)` then `rn = 1` | Joining back on `MIN(date)` returns both rows on a tie |
| Per-group average | correlated subquery or join | Comparing with the overall average |
| Months | `strftime('%Y-%m', d)` | `%m` alone merges years |
| Days between | `julianday(a) - julianday(b)` | Comparing dates as strings |
| Conditional totals | `SUM(CASE WHEN cond THEN x ELSE 0 END)` | Several joins just to split by year |
| Rates | `1.0 * a / b` | Integer division gives 0 |
| Fan-out | aggregate before joining a many-side table | Totals multiplied by the number of matching rows |

# NULL in three sentences

NULL means "unknown", so any comparison with it is unknown, and `WHERE` keeps only rows where the condition is true. Aggregates skip NULLs: `COUNT(col)`, `SUM`, `AVG`, `MIN` and `MAX` ignore them, while `COUNT(*)` counts rows. That makes `COUNT(*) - COUNT(col)` a quick count of missing values.

# Worked example: a football league table

Tables `teams(id, name)` and `matches(season, home_team_id, away_team_id, home_goals, away_goals)`. Three played matches: Rovers 2–0 United, United 1–1 Athletic, Athletic 0–1 Rovers, plus one unplayed match with NULL goals.

The grain is **one row per team**, but each match row describes **two** teams. So first reshape: one row per team per match, using `UNION ALL` of the home view and the away view.

```sql
WITH played AS (
  SELECT home_team_id AS team_id, home_goals AS gf, away_goals AS ga
  FROM matches WHERE home_goals IS NOT NULL
  UNION ALL
  SELECT away_team_id, away_goals, home_goals
  FROM matches WHERE home_goals IS NOT NULL
)
SELECT t.name, COUNT(*) AS played,
       SUM(CASE WHEN gf > ga THEN 3 WHEN gf = ga THEN 1 ELSE 0 END) AS points,
       SUM(gf - ga) AS goal_diff
FROM played p JOIN teams t ON t.id = p.team_id
GROUP BY t.id, t.name
ORDER BY points DESC, goal_diff DESC, t.name;
```

Trace it: Rovers won twice, 6 points, goal difference +3. Athletic drew and lost 0–1: 1 point, −1. United lost 0–2 and drew: 1 point, −2. Athletic is above United on goal difference. The unplayed match never enters `played`. Without that filter it would add a game to `played` for both teams, scored as a loss, because `NULL = NULL` is not true.

# Worked example: averages from a fitness tracker

Table `daily_activity(user_id, day, steps)`. Steps are NULL on days the tracker was not worn, and a sync bug stored one day twice.

| user | rows |
| --- | --- |
| 1 | 9000, 7000, NULL |
| 3 | 20000, 1000, 3000, 3000 (the last is a duplicate) |

- `AVG(steps)` for user 1 is (9,000 + 7,000) / 2 = **8,000**, because the NULL is skipped. Replacing it with 0 would give 5,333 and wrongly treat a missing day as a lazy one.
- For user 3, the duplicate drags the average to 27,000 / 4 = 6,750. Removing exact copies first with `SELECT DISTINCT user_id, day, steps` gives 24,000 / 3 = **8,000**.

The same numbers, three different answers: the business rule decides which one is right, and you should say which rule you used.

# Common mistakes

- Writing `WHERE x = NULL`, which returns nothing; use `IS NULL`.
- Putting a condition on the right-hand table in `WHERE` after a `LEFT JOIN`, which silently turns it into an inner join.
- `NOT IN` against a subquery that can return NULL.
- `COUNT(*)` after a `LEFT JOIN`, which counts the empty match as 1.
- Integer division: `SUM(wins) / COUNT(*)` is 0 for most groups in SQLite; multiply by `1.0` first.
- Summing an order-level amount after joining to an item-level table.
- Mixing `AND` and `OR` without brackets: `AND` binds first.
- Grouping by a name that is not unique, such as two leagues called "Premiership" in different countries; group by the id.

# Habits that save interviews

- Say the grain out loud and check the primary key of each table.
- Test with one customer who has no rows, one NULL and one tie.
- Compare row counts before and after each join.
- Build in steps with CTEs, then read the result back: does it make business sense?

# Check yourself

- A column holds 10, NULL, 20. What do `COUNT(*)`, `COUNT(col)` and `AVG(col)` return? *3, 2 and 15.*
- Users A (two orders) and B (none) are left joined to orders and grouped. What does `COUNT(*)` give for B, and what should you write instead? *1; use `COUNT(o.id)`, which gives 0.*
- Why does `WHERE id NOT IN (1, NULL)` return no rows? *Every comparison with NULL is unknown, so the condition is never true; use `NOT EXISTS`.*

=== sql-analytics ===
# Window functions in one picture

An aggregate with `GROUP BY` collapses many rows into one. A **window function** keeps every row and adds a value computed over a related set of rows, its window:

```sql
function(...) OVER (PARTITION BY group ORDER BY order frame)
```

So the first question for any analytics task is: do I want **fewer rows** (aggregate) or **the same rows with an extra column** (window)? "Total goals per team" is an aggregate. "Each match with the team’s running points" or "each user’s best day, with the whole row" needs a window.

Every window needs three decisions, and strong answers say them aloud:

1. **PARTITION BY**: which rows belong together (one team, one user, one sensor). Forget it and the calculation runs across everybody.
2. **ORDER BY**: the order inside the group (match date, day, timestamp).
3. **Tie rule and frame**: what happens when two rows share the order value, and exactly which rows the calculation covers.

Windows are computed after `WHERE`, `GROUP BY` and `HAVING`, so you cannot filter on them in the same query. Wrap the query in a CTE or subquery and filter outside: `WHERE rn = 1`.

# Cheat sheet

| Pattern | Shape | Mistake it avoids |
| --- | --- | --- |
| One row per group | `ROW_NUMBER()` with a tie-break, keep `rn = 1` | Arbitrary winner on ties |
| Nth highest value | `DENSE_RANK()` | `RANK` skips places after ties |
| Top N including ties | `RANK() <= N` | `ROW_NUMBER` cuts a tie at the border |
| Filter on a window | wrap in a CTE or subquery | Window functions cannot sit in `WHERE` |
| Running total | `SUM(x) OVER (ORDER BY d ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)` | Default `RANGE` frame gives tied rows the same total |
| Moving average | `AVG(x) OVER (ORDER BY d ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` | Partial windows at the start |
| Previous or next row | `LAG(x)`, `LEAD(x)` with `PARTITION BY` | Mixing readings from different sensors |
| Share of total | `x / SUM(x) OVER (PARTITION BY g)` | A second query for the total |
| Equal-sized buckets | `NTILE(n)` | Uneven sizes: the first buckets get the extra rows |
| Median | `ROW_NUMBER` and `COUNT` per group, average the middle one or two | `AVG` is not the median; NULLs shift positions |
| Year over year | join on the shifted month | `LAG(12)` breaks when months are missing |
| Cohort retention | `LEFT JOIN` activity in the target month, `COUNT(DISTINCT)` | Cohorts with no returners vanish; heavy users counted many times |
| Funnel | first time per step with `MIN(CASE ...)`, then compare times | Counting steps without checking their order |
| Sessions | `LAG`, flag gaps above the timeout, running `SUM` of flags | Grouping by calendar day |
| Streaks (gaps and islands) | row number minus row number within the state, group by that | Duplicate days inflate the streak |

# Ranking in one table

Goals 12, 10, 10, 8. `ROW_NUMBER` gives 1, 2, 3, 4 (the tie is split by whatever tie-break you add). `RANK` gives 1, 2, 2, 4. `DENSE_RANK` gives 1, 2, 2, 3. Choose by the business rule: exactly one row per group, everyone tied for a place, or the second-highest distinct value.

# Worked example: running points through a season

`matches(match_date, home_team, away_team, home_goals, away_goals)`. Rovers beat United 2–1, then drew 1–1 away at United, then lost 0–3 at home to United.

Each match row describes two teams, so first build one row per team per match with `UNION ALL`, scoring 3, 1 or 0 from that team’s point of view. Then:

```sql
SUM(points) OVER (PARTITION BY team ORDER BY match_date
                  ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW)
```

| team | match | points | running |
| --- | --- | --- | --- |
| Rovers | 1 | 3 | 3 |
| Rovers | 2 | 1 | 4 |
| Rovers | 3 | 0 | 4 |
| United | 1 | 0 | 0 |
| United | 2 | 1 | 1 |
| United | 3 | 3 | 4 |

Without `PARTITION BY team` the running total would mix both teams; without the home and away union, United would only get points for its home matches.

# Worked example: frames and moving averages on step counts

Steps on days 1 to 5: 4000, 6000, 8000, 2000, 10000.

- Running total: 4000, 10000, 18000, 20000, 30000.
- Three-row moving average (`2 PRECEDING AND CURRENT ROW`): 4000, 5000, 6000, 5333.3, 6666.7. The first two values average one and two rows, so either accept partial windows or hide the first two days.
- If day 2 were NULL, the day-3 average would be (4000 + 8000) / 2 = 6000, because `AVG` skips NULLs even inside a window.

Now the frame trap. Revenue rows (d1, 10), (d2, 5), (d2, 7), (d3, 4). `SUM(rev) OVER (ORDER BY day)` gives 10, **22, 22**, 26, because the default frame is `RANGE` up to the current **value** and both d2 rows are included together. With a tie-break and a `ROWS` frame you get 10, 15, 22, 26. Neither is wrong; they answer different questions, so choose the frame on purpose.

# Gaps and islands in one paragraph

For a team’s results in date order, compute `ROW_NUMBER() OVER (PARTITION BY team ORDER BY d)` minus `ROW_NUMBER() OVER (PARTITION BY team, unbeaten ORDER BY d)`. Inside a run of consecutive unbeaten matches that difference is constant, and it changes after every defeat. Group by team and that difference, count, and take the maximum: the longest unbeaten run. The same trick gives login streaks when you subtract the row number from the date.

# Common mistakes

- No `PARTITION BY`: the window mixes customers, teams or sensors.
- `ROW_NUMBER` without a tie-break: a different winner on each run.
- `RANK` where `DENSE_RANK` was meant, so "second place" disappears after a tie.
- Relying on the default frame when the order column repeats.
- `LAST_VALUE` with the default frame, which returns the current row; widen the frame to `UNBOUNDED FOLLOWING`.
- `LAG(x, 12)` for year over year on a table with missing months.
- Filtering on a window result in `WHERE` instead of an outer query.

# Habits

- Always state the `PARTITION BY`, the `ORDER BY` and the tie rule.
- Decide the frame explicitly when the order column can repeat.
- Test on shuffled input, ties, a single-row group, NULLs and a year boundary.

# Check yourself

- Salaries 100, 100, 90: what are their `RANK` and `DENSE_RANK` values? *RANK 1, 1, 3; DENSE_RANK 1, 1, 2.*
- Why can’t you write `WHERE ROW_NUMBER() OVER (...) = 1`? *Window functions are computed after WHERE; filter in an outer query.*
- A team’s goals are 2, 0, 3. What does `goals - LAG(goals) OVER (ORDER BY d)` return? *NULL, −2, 3.*