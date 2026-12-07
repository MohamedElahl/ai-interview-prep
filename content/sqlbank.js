const R = String.raw;

export default [
  {
    id: 'sql-core', title: 'SQL practice: filtering, grouping and joins', group: 'coding',
    uses: [
      'Finance and operations teams build monthly revenue and refund reports from payment tables, where one wrong join or NULL turns a total into a misleading number',
      'Growth and support analysts find customers who never ordered, who returned too much, or who signed up twice, then hand those lists to marketing and customer care'
    ],
    tasks: [
      // ---------- easy ----------
      {
        id: 'sq-net-amount', title: 'Net order value', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`orders(id, customer, amount, discount)\`. \`discount\` is NULL when no discount was given.

The net value of an order is \`amount - discount\`, where a missing discount counts as 0. Return \`id\` and the net value as \`net\` for orders with **net >= 100**. Order by \`id\`.`,
        setup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER, discount INTEGER);
INSERT INTO orders VALUES
 (1,'Mona',120,NULL),(2,'Omar',150,30),(3,'Sara',90,NULL),(4,'Ali',200,50),(5,'Nour',130,40);`,
        hiddenSetup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer TEXT, amount INTEGER, discount INTEGER);
INSERT INTO orders VALUES
 (1,'A',100,NULL),(2,'B',100,1),(3,'C',99,NULL),(4,'D',300,200),(5,'E',250,NULL),(6,'F',100,0);`,
        starter: R`SELECT id, amount AS net
FROM orders
ORDER BY id;`,
        solution: R`SELECT id, amount - COALESCE(discount, 0) AS net
FROM orders
WHERE amount - COALESCE(discount, 0) >= 100
ORDER BY id;`
      },
      {
        id: 'sq-payment-band', title: 'Payment size bands', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`payments(id, user_id, amount)\`.

Label each payment in a column \`band\`: \`'unknown'\` when the amount is missing, \`'small'\` when below 20, \`'medium'\` from 20 up to but not including 100, and \`'large'\` for 100 or more. Return \`id\` and \`band\`, ordered by \`id\`.`,
        setup: R`CREATE TABLE payments(id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL);
INSERT INTO payments VALUES
 (1,1,5.5),(2,1,20),(3,2,45),(4,3,100),(5,3,250.75),(6,2,19.99);`,
        hiddenSetup: R`CREATE TABLE payments(id INTEGER PRIMARY KEY, user_id INTEGER, amount REAL);
INSERT INTO payments VALUES
 (1,1,0),(2,1,19.99),(3,2,20),(4,3,99.99),(5,3,100),(6,2,NULL),(7,4,NULL),(8,4,1000);`,
        starter: R`SELECT id, amount AS band
FROM payments
ORDER BY id;`,
        solution: R`SELECT id,
       CASE WHEN amount IS NULL THEN 'unknown'
            WHEN amount < 20 THEN 'small'
            WHEN amount < 100 THEN 'medium'
            ELSE 'large' END AS band
FROM payments
ORDER BY id;`
      },
      {
        id: 'sq-loyal-customers', title: 'Customers with repeat paid orders', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`orders(id, customer_id, status, amount)\`. Status is \`'paid'\` or \`'refunded'\`.

For customers with **at least 2 paid orders**, return \`customer_id\`, the number of paid orders as \`paid_orders\` and their total as \`paid_total\`. Refunded orders are ignored everywhere. Order by \`paid_total\` highest first, then \`customer_id\`.`,
        setup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'paid',50),(2,1,'paid',70),(3,2,'paid',120),(4,2,'refunded',30),(5,3,'paid',20),
 (6,3,'paid',10),(7,3,'paid',90),(8,4,'refunded',60),(9,4,'refunded',40);`,
        hiddenSetup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,5,'paid',10),(2,5,'refunded',10),(3,6,'paid',10),(4,6,'paid',10),(5,7,'paid',40),(6,7,'paid',40),
 (7,8,'paid',100),(8,9,'paid',5),(9,9,'paid',5),(10,9,'paid',5),(11,10,'paid',20),(12,10,'paid',20);`,
        starter: R`SELECT customer_id, COUNT(*) AS paid_orders, SUM(amount) AS paid_total
FROM orders
GROUP BY customer_id;`,
        solution: R`SELECT customer_id, COUNT(*) AS paid_orders, SUM(amount) AS paid_total
FROM orders
WHERE status = 'paid'
GROUP BY customer_id
HAVING COUNT(*) >= 2
ORDER BY paid_total DESC, customer_id;`
      },
      {
        id: 'sq-daily-buyers', title: 'Unique buyers per day', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`events(id, user_id, event, ts)\` where \`ts\` is text like \`'2024-03-01 09:10:00'\`.

For each calendar day that has at least one \`'purchase'\` event, return \`day\` (as \`'YYYY-MM-DD'\`) and the number of **different users** who purchased that day as \`buyers\`. Order by \`day\`.`,
        setup: R`CREATE TABLE events(id INTEGER PRIMARY KEY, user_id INTEGER, event TEXT, ts TEXT);
INSERT INTO events VALUES
 (1,1,'view','2024-03-01 09:00:00'),(2,1,'purchase','2024-03-01 09:10:00'),(3,1,'purchase','2024-03-01 18:00:00'),
 (4,2,'purchase','2024-03-01 11:00:00'),(5,2,'view','2024-03-02 08:00:00'),(6,3,'purchase','2024-03-02 23:59:59'),
 (7,3,'view','2024-03-03 10:00:00');`,
        hiddenSetup: R`CREATE TABLE events(id INTEGER PRIMARY KEY, user_id INTEGER, event TEXT, ts TEXT);
INSERT INTO events VALUES
 (1,1,'purchase','2024-12-31 23:59:59'),(2,1,'purchase','2024-12-31 10:00:00'),(3,1,'purchase','2024-12-31 11:00:00'),
 (4,2,'purchase','2025-01-01 00:00:00'),(5,3,'view','2025-01-01 09:00:00'),(6,2,'purchase','2025-01-01 12:00:00'),
 (7,4,'purchase','2025-01-01 13:00:00'),(8,5,'view','2025-01-02 13:00:00');`,
        starter: R`SELECT ts AS day, COUNT(*) AS buyers
FROM events
GROUP BY ts;`,
        solution: R`SELECT date(ts) AS day, COUNT(DISTINCT user_id) AS buyers
FROM events
WHERE event = 'purchase'
GROUP BY date(ts)
ORDER BY day;`
      },
      {
        id: 'sq-orders-per-user', title: 'Orders per user, including none', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Tables \`users(id, name)\` and \`orders(id, user_id, amount)\`.

Return **every** user with \`name\` and the number of their orders as \`n_orders\` (0 when they have none). Order by \`n_orders\` highest first, then \`name\`.`,
        setup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER, amount INTEGER);
INSERT INTO users VALUES (1,'Mona'),(2,'Omar'),(3,'Sara'),(4,'Ali');
INSERT INTO orders VALUES (1,1,10),(2,1,20),(3,2,15),(4,4,5),(5,4,5),(6,4,5);`,
        hiddenSetup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER, amount INTEGER);
INSERT INTO users VALUES (1,'Bea'),(2,'Cal'),(3,'Dov'),(4,'Eli'),(5,'Abe');
INSERT INTO orders VALUES (1,1,10),(2,2,15),(3,NULL,99),(4,2,5),(5,1,7);`,
        starter: R`SELECT u.name, COUNT(*) AS n_orders
FROM users u
JOIN orders o ON o.user_id = u.id
GROUP BY u.name;`,
        solution: R`SELECT u.name, COUNT(o.id) AS n_orders
FROM users u
LEFT JOIN orders o ON o.user_id = u.id
GROUP BY u.id, u.name
ORDER BY n_orders DESC, u.name;`
      },
      // ---------- medium ----------
      {
        id: 'sq-unsold-products', title: 'Products that never sold', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Tables \`products(id, name)\` and \`order_items(id, order_id, product_id, qty)\`. In real data \`product_id\` is sometimes NULL (an item that was deleted from the catalogue).

Return \`id\` and \`name\` of products that appear in **no** order item. Order by \`id\`.`,
        setup: R`CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE order_items(id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1,'Pen'),(2,'Notebook'),(3,'Stapler'),(4,'Marker');
INSERT INTO order_items VALUES (1,100,1,2),(2,101,1,1),(3,101,2,5);`,
        hiddenSetup: R`CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE order_items(id INTEGER PRIMARY KEY, order_id INTEGER, product_id INTEGER, qty INTEGER);
INSERT INTO products VALUES (1,'Lamp'),(2,'Desk'),(3,'Chair'),(4,'Shelf');
INSERT INTO order_items VALUES (1,100,2,1),(2,101,NULL,3),(3,102,4,2),(4,103,4,1);`,
        starter: R`SELECT id, name
FROM products
ORDER BY id;`,
        solution: R`SELECT p.id, p.name
FROM products p
WHERE NOT EXISTS (SELECT 1 FROM order_items i WHERE i.product_id = p.id)
ORDER BY p.id;`
      },
      {
        id: 'sq-above-manager', title: 'Paid more than their manager', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`employees(id, name, manager_id, salary)\`. \`manager_id\` points to another row of the same table and is NULL for people with no manager.

Return employees who earn **strictly more** than their manager: \`name\`, \`manager_name\`, \`salary\` and \`manager_salary\`. Order by \`name\`.`,
        setup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER, salary INTEGER);
INSERT INTO employees VALUES
 (1,'Hana',NULL,90),(2,'Omar',1,70),(3,'Sara',1,95),(4,'Ali',2,80),(5,'Nour',2,70);`,
        hiddenSetup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, manager_id INTEGER, salary INTEGER);
INSERT INTO employees VALUES
 (1,'Zed',NULL,100),(2,'Amy',1,100),(3,'Bob',1,120),(4,'Cat',3,120),(5,'Dan',3,130),(6,'Eli',7,50),(7,'Fay',NULL,NULL);`,
        starter: R`SELECT name, salary
FROM employees
ORDER BY name;`,
        solution: R`SELECT e.name, m.name AS manager_name, e.salary, m.salary AS manager_salary
FROM employees e
JOIN employees m ON m.id = e.manager_id
WHERE e.salary > m.salary
ORDER BY e.name;`
      },
      {
        id: 'sq-dedup-signups', title: 'One account per email', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`users_raw(id, email, signed_up)\` holds duplicate sign-ups. Emails that differ only by letter case are the same address.

Keep **one row per address**: the earliest \`signed_up\` (a text date); if two share the earliest date, keep the one with the smaller \`id\`. Return \`id\`, \`email\` in lower case, and \`signed_up\`. Order by \`id\`.`,
        setup: R`CREATE TABLE users_raw(id INTEGER PRIMARY KEY, email TEXT, signed_up TEXT);
INSERT INTO users_raw VALUES
 (1,'ana@x.com','2024-01-05'),(2,'Ana@x.com','2024-01-03'),(3,'bo@x.com','2024-02-01'),
 (4,'bo@x.com','2024-02-09'),(5,'cy@x.com','2024-02-11');`,
        hiddenSetup: R`CREATE TABLE users_raw(id INTEGER PRIMARY KEY, email TEXT, signed_up TEXT);
INSERT INTO users_raw VALUES
 (1,'Dee@x.com','2024-05-01'),(2,'dee@x.com','2024-05-01'),(3,'dee@x.com','2024-06-01'),
 (4,'eve@x.com','2024-05-02'),(5,'EVE@X.COM','2024-05-02'),(6,'fay@x.com','2024-01-01');`,
        starter: R`SELECT id, email, signed_up
FROM users_raw
ORDER BY id;`,
        solution: R`SELECT id, email, signed_up
FROM (
  SELECT id, LOWER(email) AS email, signed_up,
         ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY signed_up, id) AS rn
  FROM users_raw
) t
WHERE rn = 1
ORDER BY id;`
      },
      {
        id: 'sq-above-dept-average', title: 'Above their own department average', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`employees(id, name, dept, salary)\`. Some salaries are NULL (not yet recorded).

Return \`name\`, \`dept\` and \`salary\` of employees paid **strictly more than the average of their own department** (NULL salaries are ignored by the average). Order by \`dept\`, then \`salary\` highest first, then \`name\`.`,
        setup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
 (1,'Mona','ML',42000),(2,'Omar','ML',55000),(3,'Sara','Data',38000),
 (4,'Ali','Data',39000),(5,'Nour','ML',56000),(6,'Hany','Platform',47000);`,
        hiddenSetup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
 (1,'A','X',10),(2,'B','X',30),(3,'C','X',NULL),(4,'D','X',30),(5,'E','Y',50),(6,'F','Y',50),(7,'G','Z',10),
 (8,'H','W',5),(9,'I','W',15),(10,'J','W',15),(11,'K','W',100);`,
        starter: R`SELECT name, dept, salary
FROM employees
WHERE salary > (SELECT AVG(salary) FROM employees)
ORDER BY dept, salary DESC, name;`,
        solution: R`SELECT e.name, e.dept, e.salary
FROM employees e
WHERE e.salary > (SELECT AVG(x.salary) FROM employees x WHERE x.dept = e.dept)
ORDER BY e.dept, e.salary DESC, e.name;`
      },
      {
        id: 'sq-monthly-revenue', title: 'Revenue per month', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`payments(id, paid_at, amount, status)\` where \`paid_at\` is text such as \`'2024-01-15'\` or \`'2024-03-31 23:59:59'\`.

Count only payments with status \`'success'\`. For each month that has at least one, return \`month\` (as \`'YYYY-MM'\`), \`revenue\` (sum of amount) and \`n_payments\`. Order by \`month\`.`,
        setup: R`CREATE TABLE payments(id INTEGER PRIMARY KEY, paid_at TEXT, amount INTEGER, status TEXT);
INSERT INTO payments VALUES
 (1,'2024-01-15',100,'success'),(2,'2024-01-20',50,'failed'),(3,'2024-02-02',70,'success'),
 (4,'2024-02-28',30,'success'),(5,'2024-03-05',40,'failed');`,
        hiddenSetup: R`CREATE TABLE payments(id INTEGER PRIMARY KEY, paid_at TEXT, amount INTEGER, status TEXT);
INSERT INTO payments VALUES
 (1,'2023-12-31 23:59:59',100,'success'),(2,'2024-12-01 08:00:00',200,'success'),(3,'2024-01-01 00:00:00',10,'success'),
 (4,'2024-12-15',60,'failed'),(5,'2023-12-02',5,'success'),(6,'2024-03-31 23:59:59',20,'failed');`,
        starter: R`SELECT paid_at AS month, SUM(amount) AS revenue, COUNT(*) AS n_payments
FROM payments
GROUP BY paid_at;`,
        solution: R`SELECT strftime('%Y-%m', paid_at) AS month, SUM(amount) AS revenue, COUNT(*) AS n_payments
FROM payments
WHERE status = 'success'
GROUP BY strftime('%Y-%m', paid_at)
ORDER BY month;`
      },
      // ---------- hard ----------
      {
        id: 'sq-return-rate', title: 'Return rate per customer', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`orders(id, customer_id, status, amount)\`. Status is \`'delivered'\`, \`'returned'\` or sometimes NULL (not yet known).

For customers with **at least 3 orders** (of any status), return \`customer_id\`, \`n_orders\`, \`n_returned\` and \`return_rate\` = returned orders divided by all orders, rounded to 2 decimals. Order by \`return_rate\` highest first, then \`customer_id\`.`,
        setup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'delivered',10),(2,1,'returned',10),(3,1,'delivered',10),(4,1,'delivered',10),
 (5,2,'returned',20),(6,2,'returned',20),(7,2,'delivered',20),
 (8,3,'returned',5),(9,3,'delivered',5),
 (10,4,'delivered',5),(11,4,'delivered',5),(12,4,'delivered',5);`,
        hiddenSetup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, status TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'returned',9),(2,1,'delivered',9),(3,1,NULL,9),
 (4,2,'returned',9),(5,2,'delivered',9),(6,2,'delivered',9),(7,2,'delivered',9),(8,2,'returned',9),(9,2,'delivered',9),
 (10,3,'returned',9),(11,3,'returned',9),(12,3,'returned',9),
 (13,4,'delivered',9),(14,4,'delivered',9);`,
        starter: R`SELECT customer_id, COUNT(*) AS n_orders
FROM orders
GROUP BY customer_id;`,
        solution: R`SELECT customer_id,
       COUNT(*) AS n_orders,
       SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) AS n_returned,
       ROUND(1.0 * SUM(CASE WHEN status = 'returned' THEN 1 ELSE 0 END) / COUNT(*), 2) AS return_rate
FROM orders
GROUP BY customer_id
HAVING COUNT(*) >= 3
ORDER BY return_rate DESC, customer_id;`
      },
      {
        id: 'sq-bought-all-books', title: 'Bought every book', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Tables \`products(id, name, category)\` and \`purchases(id, customer_id, product_id)\`. A customer can buy the same product more than once.

Return \`customer_id\` for customers who have bought **every** product in the category \`'Books'\` at least once. Order by \`customer_id\`.`,
        setup: R`CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE purchases(id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES (1,'Novel','Books'),(2,'Atlas','Books'),(3,'Poems','Books'),(4,'Lamp','Home'),(5,'Mug','Home');
INSERT INTO purchases VALUES
 (1,1,1),(2,1,2),(3,1,3),(4,2,1),(5,2,2),(6,2,4),(7,2,5),(8,3,1),(9,3,1),(10,3,1),
 (11,4,1),(12,4,2),(13,4,3),(14,4,3);`,
        hiddenSetup: R`CREATE TABLE products(id INTEGER PRIMARY KEY, name TEXT, category TEXT);
CREATE TABLE purchases(id INTEGER PRIMARY KEY, customer_id INTEGER, product_id INTEGER);
INSERT INTO products VALUES (1,'A','Books'),(2,'B','Books'),(3,'C','Books'),(4,'D','Books'),(5,'E','Home'),(6,'F','Toys');
INSERT INTO purchases VALUES
 (1,1,1),(2,1,2),(3,1,3),(4,1,4),(5,2,1),(6,2,2),(7,2,3),(8,2,5),(9,2,6),
 (10,3,1),(11,3,2),(12,3,3),(13,3,4),(14,3,4),(15,4,5),(16,4,6);`,
        starter: R`SELECT DISTINCT customer_id
FROM purchases
ORDER BY customer_id;`,
        solution: R`SELECT pu.customer_id
FROM purchases pu
JOIN products p ON p.id = pu.product_id
WHERE p.category = 'Books'
GROUP BY pu.customer_id
HAVING COUNT(DISTINCT p.id) = (SELECT COUNT(*) FROM products WHERE category = 'Books')
ORDER BY pu.customer_id;`
      },
      {
        id: 'sq-paid-totals', title: 'Paid total for every user', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Tables \`users(id, name)\` and \`orders(id, user_id, amount, status)\`. Status is \`'paid'\` or \`'refunded'\`; \`amount\` can be NULL.

Return **every** user with \`name\` and \`paid_total\`, the sum of the amounts of their **paid** orders (0 when they have none, or when all those amounts are NULL). Order by \`paid_total\` highest first, then \`name\`.`,
        setup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO users VALUES (1,'Mona'),(2,'Omar'),(3,'Sara'),(4,'Ali');
INSERT INTO orders VALUES (1,1,50,'paid'),(2,1,30,'refunded'),(3,2,40,'refunded'),(4,4,20,'paid'),(5,4,30,'paid');`,
        hiddenSetup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE orders(id INTEGER PRIMARY KEY, user_id INTEGER, amount INTEGER, status TEXT);
INSERT INTO users VALUES (1,'Bea'),(2,'Cal'),(3,'Dov'),(4,'Eli');
INSERT INTO orders VALUES (1,1,100,'paid'),(2,1,NULL,'paid'),(3,2,NULL,'paid'),(4,2,50,'refunded'),(5,3,10,'paid'),(6,3,15,'paid');`,
        starter: R`SELECT u.name, SUM(o.amount) AS paid_total
FROM users u
JOIN orders o ON o.user_id = u.id
GROUP BY u.name;`,
        solution: R`SELECT u.name, COALESCE(SUM(o.amount), 0) AS paid_total
FROM users u
LEFT JOIN orders o ON o.user_id = u.id AND o.status = 'paid'
GROUP BY u.id, u.name
ORDER BY paid_total DESC, u.name;`
      },
      {
        id: 'sq-overdue-invoices', title: 'Overdue invoices', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`invoices(id, customer, issued, paid_on)\` with dates as text \`'YYYY-MM-DD'\`. \`paid_on\` is NULL while the invoice is unpaid.

Take **'2024-06-30'** as today. Return unpaid invoices issued **more than 30 days** before today: \`id\` and \`days_open\` (whole days between \`issued\` and today). Order by \`days_open\` highest first, then \`id\`.`,
        setup: R`CREATE TABLE invoices(id INTEGER PRIMARY KEY, customer TEXT, issued TEXT, paid_on TEXT);
INSERT INTO invoices VALUES
 (1,'A','2024-04-15',NULL),(2,'B','2024-05-20','2024-06-01'),(3,'C','2024-06-01',NULL),
 (4,'D','2024-05-30',NULL),(5,'E','2024-03-01',NULL);`,
        hiddenSetup: R`CREATE TABLE invoices(id INTEGER PRIMARY KEY, customer TEXT, issued TEXT, paid_on TEXT);
INSERT INTO invoices VALUES
 (1,'A','2024-05-31',NULL),(2,'B','2024-05-30',NULL),(3,'C','2024-02-15',NULL),(4,'D','2024-02-15','2024-03-01'),
 (5,'E','2024-05-30',NULL),(6,'F','2023-12-31',NULL),(7,'G','2024-06-30',NULL);`,
        starter: R`SELECT id, issued AS days_open
FROM invoices
WHERE paid_on IS NULL;`,
        solution: R`SELECT id, CAST(julianday('2024-06-30') - julianday(issued) AS INTEGER) AS days_open
FROM invoices
WHERE paid_on IS NULL
  AND julianday('2024-06-30') - julianday(issued) > 30
ORDER BY days_open DESC, id;`
      },
      {
        id: 'sq-grew-vs-2023', title: 'Customers who grew year on year', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`orders(id, customer_id, order_date, amount)\` with dates as text \`'YYYY-MM-DD'\`; data spans several years.

Return customers whose **2024 total is greater than their 2023 total**, treating a year with no orders as 0. Columns: \`customer_id\`, \`total_2023\`, \`total_2024\`. Other years are ignored. Order by \`customer_id\`.`,
        setup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2023-03-01',60),(2,1,'2023-11-10',40),(3,1,'2024-02-01',150),(4,2,'2023-05-05',80),(5,2,'2024-05-05',50),
 (6,3,'2024-07-07',60),(7,4,'2023-09-09',90),(8,5,'2022-01-01',500),(9,5,'2024-01-01',10);`,
        hiddenSetup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, order_date TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2023-01-01',100),(2,1,'2024-12-31',100),(3,2,'2023-06-01',50),(4,2,'2024-06-01',70),(5,3,'2025-02-01',999),
 (6,4,'2024-03-03',5),(7,5,'2023-12-31',200),(8,5,'2024-01-01',100),(9,5,'2025-01-01',900),(10,6,'2022-05-05',1);`,
        starter: R`SELECT customer_id, SUM(amount) AS total_2024
FROM orders
GROUP BY customer_id;`,
        solution: R`SELECT customer_id,
       SUM(CASE WHEN strftime('%Y', order_date) = '2023' THEN amount ELSE 0 END) AS total_2023,
       SUM(CASE WHEN strftime('%Y', order_date) = '2024' THEN amount ELSE 0 END) AS total_2024
FROM orders
GROUP BY customer_id
HAVING total_2024 > total_2023
ORDER BY customer_id;`
      },
      // ---------- football and fitness tracker ----------
      {
        id: 'sq-goals-per-league', title: 'Goals per league and season', level: 'easy', lang: 'sql', ordered: true,
        prompt: `A football database has \`countries(id, name)\`, \`leagues(id, country_id, name)\` and \`matches(id, league_id, season, home_goals, away_goals)\`. Matches that have not been played yet have NULL goals.

For every league and season with at least one played match, return \`country\`, \`league\`, \`season\`, the number of played matches as \`matches\`, the total goals as \`goals\`, and the goals per match rounded to 2 decimals as \`avg_goals\`. Order by \`country\`, \`league\`, \`season\`.`,
        setup: R`CREATE TABLE countries(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE leagues(id INTEGER PRIMARY KEY, country_id INTEGER, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, league_id INTEGER, season TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO countries VALUES (1,'England'),(2,'Spain');
INSERT INTO leagues VALUES (1,1,'Premier League'),(2,2,'La Liga');
INSERT INTO matches VALUES
 (1,1,'2015/2016',2,1),(2,1,'2015/2016',0,0),(3,1,'2016/2017',3,2),
 (4,2,'2015/2016',1,1),(5,2,'2015/2016',4,0),(6,2,'2016/2017',NULL,NULL),(7,2,'2016/2017',2,2);`,
        hiddenSetup: R`CREATE TABLE countries(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE leagues(id INTEGER PRIMARY KEY, country_id INTEGER, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, league_id INTEGER, season TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO countries VALUES (1,'Belgium'),(2,'Scotland'),(3,'Poland');
INSERT INTO leagues VALUES (1,1,'First Division'),(2,2,'Premiership'),(3,2,'Championship'),(4,3,'Premiership');
INSERT INTO matches VALUES
 (1,1,'2014/2015',3,0),(2,1,'2014/2015',1,1),(3,1,'2015/2016',NULL,NULL),
 (4,2,'2014/2015',2,0),(5,2,'2014/2015',0,0),(6,2,'2014/2015',1,0),
 (7,3,'2014/2015',NULL,NULL),(8,3,'2015/2016',0,0),
 (9,4,'2014/2015',5,2),(10,4,'2014/2015',NULL,NULL);`,
        starter: R`SELECT l.name AS league, m.season, COUNT(*) AS matches,
       SUM(m.home_goals + m.away_goals) AS goals
FROM matches m
JOIN leagues l ON l.id = m.league_id
GROUP BY l.name, m.season
ORDER BY league, m.season;`,
        solution: R`SELECT c.name AS country, l.name AS league, m.season,
       COUNT(*) AS matches,
       SUM(m.home_goals + m.away_goals) AS goals,
       ROUND(1.0 * SUM(m.home_goals + m.away_goals) / COUNT(*), 2) AS avg_goals
FROM matches m
JOIN leagues l ON l.id = m.league_id
JOIN countries c ON c.id = l.country_id
WHERE m.home_goals IS NOT NULL AND m.away_goals IS NOT NULL
GROUP BY l.id, m.season
ORDER BY country, league, m.season;`
      },
      {
        id: 'sq-home-win-rate', title: 'Home win rate per league', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Tables \`leagues(id, name)\` and \`matches(id, league_id, home_goals, away_goals)\`. Unplayed matches have NULL goals; a draw is not a home win.

For each league with at least one played match, return \`league\`, the number of played matches as \`played\`, and the percentage of played matches won by the home team, rounded to 1 decimal, as \`home_win_pct\`. Order by \`home_win_pct\` descending, then \`league\`.`,
        setup: R`CREATE TABLE leagues(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, league_id INTEGER, home_goals INTEGER, away_goals INTEGER);
INSERT INTO leagues VALUES (1,'North'),(2,'South'),(3,'West');
INSERT INTO matches VALUES
 (1,1,2,0),(2,1,1,1),(3,1,0,2),(4,1,3,1),
 (5,2,1,0),(6,2,2,1),(7,2,0,0),
 (8,3,NULL,NULL);`,
        hiddenSetup: R`CREATE TABLE leagues(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, league_id INTEGER, home_goals INTEGER, away_goals INTEGER);
INSERT INTO leagues VALUES (1,'Delta'),(2,'Alpha'),(3,'Gamma'),(4,'Beta');
INSERT INTO matches VALUES
 (1,1,1,0),(2,1,0,1),(3,1,NULL,NULL),
 (4,2,2,2),(5,2,3,0),(6,2,NULL,NULL),(7,2,NULL,NULL),
 (8,3,0,0),(9,3,1,1),(10,3,0,0),
 (11,4,4,1),(12,4,1,3),(13,4,2,0);`,
        starter: R`SELECT l.name AS league, COUNT(*) AS played,
       ROUND(100 * SUM(CASE WHEN m.home_goals >= m.away_goals THEN 1 ELSE 0 END) / COUNT(*), 1) AS home_win_pct
FROM leagues l
JOIN matches m ON m.league_id = l.id
GROUP BY l.id
ORDER BY home_win_pct DESC, league;`,
        solution: R`SELECT l.name AS league, COUNT(*) AS played,
       ROUND(100.0 * SUM(CASE WHEN m.home_goals > m.away_goals THEN 1 ELSE 0 END) / COUNT(*), 1) AS home_win_pct
FROM leagues l
JOIN matches m ON m.league_id = l.id
WHERE m.home_goals IS NOT NULL AND m.away_goals IS NOT NULL
GROUP BY l.id, l.name
ORDER BY home_win_pct DESC, league;`
      },
      {
        id: 'sq-active-users', title: 'Consistently active tracker users', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`daily_activity(user_id, day, steps)\` from a fitness tracker. \`steps\` is NULL on days the tracker was not worn. A sync bug sometimes stores the same day twice as identical rows; count such a day once.

Return \`user_id\`, the number of days with recorded steps as \`days\`, and the average steps over those days rounded to the nearest whole number as \`avg_steps\`, for users with **at least 3** recorded days and an average of **at least 8000**. Order by \`avg_steps\` descending, then \`user_id\`.`,
        setup: R`CREATE TABLE daily_activity(user_id INTEGER, day TEXT, steps INTEGER);
INSERT INTO daily_activity VALUES
 (1,'2016-04-12',9000),(1,'2016-04-13',7000),(1,'2016-04-14',8000),(1,'2016-04-15',NULL),
 (2,'2016-04-12',12000),(2,'2016-04-13',11000),
 (3,'2016-04-12',6000),(3,'2016-04-13',7000),(3,'2016-04-14',8000),
 (4,'2016-04-12',10000),(4,'2016-04-13',9000),(4,'2016-04-14',11000);`,
        hiddenSetup: R`CREATE TABLE daily_activity(user_id INTEGER, day TEXT, steps INTEGER);
INSERT INTO daily_activity VALUES
 (1,'2016-05-01',9000),(1,'2016-05-01',9000),(1,'2016-05-02',9000),(1,'2016-05-03',NULL),(1,'2016-05-04',NULL),
 (2,'2016-05-01',8000),(2,'2016-05-02',NULL),(2,'2016-05-03',8000),(2,'2016-05-04',8000),
 (3,'2016-05-01',20000),(3,'2016-05-02',1000),(3,'2016-05-03',3000),(3,'2016-05-03',3000),
 (4,'2016-05-01',8500),(4,'2016-05-02',9500),(4,'2016-05-03',7000),
 (5,'2016-05-01',8333),(5,'2016-05-02',8333),(5,'2016-05-03',8334);`,
        starter: R`SELECT user_id, COUNT(*) AS days, ROUND(AVG(steps)) AS avg_steps
FROM daily_activity
GROUP BY user_id
HAVING COUNT(*) >= 3 AND AVG(steps) >= 8000
ORDER BY avg_steps DESC, user_id;`,
        solution: R`WITH d AS (
  SELECT DISTINCT user_id, day, steps
  FROM daily_activity
  WHERE steps IS NOT NULL
)
SELECT user_id, COUNT(*) AS days, ROUND(AVG(steps)) AS avg_steps
FROM d
GROUP BY user_id
HAVING COUNT(*) >= 3 AND AVG(steps) >= 8000
ORDER BY avg_steps DESC, user_id;`
      },
      {
        id: 'sq-league-table', title: 'Build a league table', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Tables \`teams(id, name)\` and \`matches(id, season, home_team_id, away_team_id, home_goals, away_goals)\`. Unplayed matches have NULL goals.

Build the table for season **'2015/2016'**: a win gives 3 points, a draw 1, a loss 0. For every team that played at least one match that season, return \`team\` (its name), \`played\`, \`points\`, and \`goal_diff\` (goals scored minus goals conceded). Count both home and away matches. Order by \`points\` descending, then \`goal_diff\` descending, then \`team\`.`,
        setup: R`CREATE TABLE teams(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, season TEXT, home_team_id INTEGER, away_team_id INTEGER, home_goals INTEGER, away_goals INTEGER);
INSERT INTO teams VALUES (1,'Rovers'),(2,'United'),(3,'Athletic'),(4,'City');
INSERT INTO matches VALUES
 (1,'2015/2016',1,2,2,0),(2,'2015/2016',2,3,1,1),(3,'2015/2016',3,1,0,1),
 (4,'2015/2016',1,3,NULL,NULL),(5,'2014/2015',4,1,5,0);`,
        hiddenSetup: R`CREATE TABLE teams(id INTEGER PRIMARY KEY, name TEXT);
CREATE TABLE matches(id INTEGER PRIMARY KEY, season TEXT, home_team_id INTEGER, away_team_id INTEGER, home_goals INTEGER, away_goals INTEGER);
INSERT INTO teams VALUES (1,'Wanderers'),(2,'Albion'),(3,'Town'),(4,'Harbour'),(5,'Forest');
INSERT INTO matches VALUES
 (1,'2015/2016',1,2,1,0),(2,'2015/2016',3,1,2,2),(3,'2015/2016',2,3,3,0),
 (4,'2015/2016',3,4,0,0),(5,'2015/2016',2,4,NULL,NULL),(6,'2015/2016',1,3,0,1),
 (7,'2016/2017',5,1,4,0),(8,'2015/2016',5,4,NULL,NULL);`,
        starter: R`SELECT t.name AS team, COUNT(*) AS played,
       SUM(CASE WHEN m.home_goals > m.away_goals THEN 3
                WHEN m.home_goals = m.away_goals THEN 1 ELSE 0 END) AS points,
       SUM(m.home_goals - m.away_goals) AS goal_diff
FROM matches m
JOIN teams t ON t.id = m.home_team_id
WHERE m.season = '2015/2016'
GROUP BY t.id
ORDER BY points DESC, goal_diff DESC, team;`,
        solution: R`WITH played AS (
  SELECT home_team_id AS team_id, home_goals AS gf, away_goals AS ga
  FROM matches
  WHERE season = '2015/2016' AND home_goals IS NOT NULL AND away_goals IS NOT NULL
  UNION ALL
  SELECT away_team_id, away_goals, home_goals
  FROM matches
  WHERE season = '2015/2016' AND home_goals IS NOT NULL AND away_goals IS NOT NULL
)
SELECT t.name AS team, COUNT(*) AS played,
       SUM(CASE WHEN p.gf > p.ga THEN 3 WHEN p.gf = p.ga THEN 1 ELSE 0 END) AS points,
       SUM(p.gf - p.ga) AS goal_diff
FROM played p
JOIN teams t ON t.id = p.team_id
GROUP BY t.id, t.name
ORDER BY points DESC, goal_diff DESC, team;`
      }
    ],
    quiz: [
      { q: 'Which clause filters groups after aggregation?', options: ['WHERE', 'HAVING', 'ORDER BY', 'DISTINCT'], answer: 1, why: 'WHERE removes rows before grouping; HAVING keeps or drops whole groups using aggregate values.', level: 'easy' },
      { q: 'A column holds 4, NULL and 8. What does COUNT(column) return?', options: ['3', '1', '2', 'NULL'], answer: 2, why: 'COUNT(column) counts only non-NULL values, so it returns 2; COUNT(*) would return 3.', level: 'easy' },
      { q: 'How do you select rows where `coupon` is missing?', options: ['WHERE coupon = NULL', 'WHERE coupon == 0', 'WHERE coupon IS NULL', 'WHERE coupon = \'\''], answer: 2, why: 'NULL equals nothing, not even itself, so the test must be IS NULL.', level: 'easy' },
      { q: 'Which join keeps every row of the left table even without a match?', options: ['LEFT JOIN', 'INNER JOIN', 'CROSS JOIN', 'JOIN ... USING'], answer: 0, why: 'A LEFT JOIN fills the right-hand columns with NULL when nothing matches.', level: 'easy' },
      { q: 'A column holds 10, NULL and 30. What does AVG(column) return?', options: ['13.33', '20', '40', 'NULL'], answer: 1, why: 'AVG skips NULLs, so it is (10 + 30) / 2 = 20.', level: 'medium' },
      { q: 'Rows have status \'paid\', \'refunded\' and NULL. What does `WHERE status <> \'paid\'` return?', options: ['The refunded and NULL rows', 'Only the refunded rows', 'Only the NULL rows', 'No rows'], answer: 1, why: 'Comparing NULL with anything is unknown, so the NULL row is dropped as well.', level: 'medium' },
      { q: '`WHERE id NOT IN (SELECT user_id FROM orders)` returns nothing, although some users have no orders. What is the likely cause?', options: ['user_id contains a NULL', 'The table has no index', 'NOT IN needs a GROUP BY', 'The subquery returned too many rows'], answer: 0, why: '`x NOT IN (1, NULL)` is never true; use NOT EXISTS or filter the NULLs out.', level: 'medium' },
      { q: 'You LEFT JOIN users to orders, then add `WHERE o.status = \'paid\'`. What happens to users without paid orders?', options: ['They stay, with NULLs in the order columns', 'They disappear, so it acts like an inner join', 'They stay, but with a paid total of 0', 'The query fails, since WHERE needs an alias'], answer: 1, why: 'WHERE removes rows whose right side is NULL; put the condition in the ON clause to keep them.', level: 'medium' },
      { q: 'You join orders to order_items and then run SUM(orders.amount) grouped by customer. The totals look far too high. Why?', options: ['SUM adds NULL item amounts as zero', 'Each order repeats once per item, so its amount is added several times', 'GROUP BY counts each customer twice after a join', 'The join compares integer keys as text'], answer: 1, why: 'Joining to a many-side table multiplies the rows; aggregate before joining or sum a per-order value.', level: 'hard' },
      { q: 'You need one row per lower-cased email, keeping the earliest sign-up, and a deterministic winner on ties. Which approach works?', options: ['SELECT DISTINCT email', 'ROW_NUMBER() OVER (PARTITION BY LOWER(email) ORDER BY signed_up, id) and keep rn = 1', 'GROUP BY email with MIN(signed_up) and join back on the date', 'ORDER BY signed_up LIMIT 1'], answer: 1, why: 'ROW_NUMBER gives exactly one winner per group; joining back on a MIN date returns both rows when dates tie.', level: 'hard' },
      { q: 'users has 2 rows: A with 2 orders, B with none. `SELECT u.id, COUNT(*) FROM users u LEFT JOIN orders o ON o.user_id = u.id GROUP BY u.id` gives B a count of…', options: ['0', 'NULL', '1', 'An error'], answer: 2, why: 'The unmatched row still exists once, and COUNT(*) counts it; use COUNT(o.id) to get 0.', level: 'hard' },
      { q: 'Two years of payments are grouped with `GROUP BY strftime(\'%m\', paid_at)`. What goes wrong?', options: ['Nothing, it is the standard month', 'January of both years merges into one row', 'SQLite rejects the format', 'December is sorted first'], answer: 1, why: '%m is the month number only, so the same month in different years collapses; use %Y-%m.', level: 'hard' },
      { q: 'Which keyword removes duplicate rows from a result?', options: ['UNIQUE', 'GROUP', 'LIMIT', 'DISTINCT'], answer: 3, why: 'SELECT DISTINCT keeps one copy of each identical row.', level: 'easy' },
      { q: '`WHERE year BETWEEN 2010 AND 2014` includes…', options: ['2010 to 2014', 'Only 2011 to 2013', '2010 to 2013', '2011 to 2014'], answer: 0, why: 'BETWEEN includes both ends.', level: 'easy' },
      { q: '`WHERE name LIKE \'GDP%\'` matches…', options: ['Text that ends with GDP', 'Text that starts with GDP', 'Only the exact text GDP%', 'Text that contains a percent sign'], answer: 1, why: '% stands for any characters, or none.', level: 'easy' },
      { q: 'What does an INNER JOIN return?', options: ['Every row of the left table', 'Every combination of rows', 'Only rows that have a match in both tables', 'Only rows without a match'], answer: 2, why: 'Unmatched rows on either side are dropped.', level: 'easy' },
      { q: 'Which expression counts the different non-NULL values in a column?', options: ['COUNT(*)', 'SUM(col)', 'COUNT(col IS NULL)', 'COUNT(DISTINCT col)'], answer: 3, why: 'COUNT(*) counts rows; DISTINCT inside COUNT removes repeats.', level: 'easy' },
      { q: 'What does `LIMIT 5` do?', options: ['Returns at most the first 5 rows of the result', 'Keeps rows where a value is below 5', 'Groups the rows into 5 groups', 'Skips the first 5 rows'], answer: 0, why: 'Combine it with ORDER BY so "first" is well defined.', level: 'easy' },
      { q: 'For steps = 12000, what does `CASE WHEN steps >= 5000 THEN \'moderate\' WHEN steps >= 10000 THEN \'active\' ELSE \'low\' END` return?', options: ['\'active\'', '\'moderate\'', '\'low\'', 'NULL'], answer: 1, why: 'The first true WHEN wins, so put the strictest condition first.', level: 'medium' },
      { q: 'A table has 5 rows and `discount_code` is NULL in 2 of them. What does `COUNT(*) - COUNT(discount_code)` return?', options: ['3', '5', '2', '0'], answer: 2, why: 'COUNT(*) = 5 and COUNT(discount_code) = 3, so the difference counts the missing values.', level: 'medium' },
      { q: 'Column x holds 1, 2 and 2. What does `ROUND(AVG(x), 1)` return in SQLite?', options: ['1.6', '2', '1.66', '1.7'], answer: 3, why: '5 / 3 ≈ 1.667, which rounds to 1.7.', level: 'medium' },
      { q: 'What does `WHERE country = \'Spain\' OR country = \'Italy\' AND season = \'2015/2016\'` return?', options: ['All Spanish matches plus Italian matches from 2015/2016', 'Spanish and Italian matches from 2015/2016 only', 'No rows', 'Only Italian matches'], answer: 0, why: 'AND binds before OR; put brackets around the OR to filter both countries by season.', level: 'medium' },
      { q: 'What is a CTE, written with WITH?', options: ['A permanent table stored in the database', 'A named subquery the main query uses like a table', 'An index that speeds up the main query', 'A view that every later query can reuse'], answer: 1, why: 'CTEs break a long query into readable, named steps.', level: 'medium' },
      { q: 'You want the number of home matches for every team, including teams with none. Which query shape?', options: ['teams INNER JOIN matches, then COUNT(*)', 'matches LEFT JOIN teams, then COUNT(*)', 'teams LEFT JOIN matches, then COUNT(m.id)', 'teams CROSS JOIN matches'], answer: 2, why: 'Start from the table whose rows must all appear and count a column from the other side.', level: 'medium' },
      { q: '`SUM(active) / COUNT(*)` on integer columns returns 0 for every user. Why, and what is the fix?', options: ['SUM ignores zeros; use COUNT', 'COUNT(*) includes NULLs; use COUNT(active)', 'The column must be text', 'Integer division truncates; use 1.0 * SUM(active) / COUNT(*)'], answer: 3, why: 'In SQLite an integer divided by an integer gives an integer.', level: 'hard' },
      { q: 'Table a has 4 rows and table b has 5. How many rows does `SELECT * FROM a CROSS JOIN b` return?', options: ['20', '9', '5', '4'], answer: 0, why: 'A cross join pairs every row of a with every row of b.', level: 'hard' },
      { q: 'A tracker stores 0 steps on days it was not worn. What goes wrong with AVG(steps) per user?', options: ['Nothing, since AVG skips zeros as well as NULLs', 'Unworn days pull the average down; treat them as NULL', 'AVG returns NULL whenever a zero is present', 'Unworn days push the average up, since 0 is excluded'], answer: 1, why: 'AVG skips NULLs but counts zeros as real values.', level: 'hard' },
      { q: 'What does `WHERE e.salary > (SELECT AVG(salary) FROM emp e2 WHERE e2.dept = e.dept)` return?', options: ['Employees paid above the company average', 'One row per department', 'Employees paid above their own department’s average', 'An error, because subqueries cannot refer to the outer table'], answer: 2, why: 'A correlated subquery is evaluated for each outer row with that row’s department.', level: 'hard' },
      { q: 'You need the names of both teams in each match, and `matches` stores home_team_id and away_team_id. How?', options: ['Join teams once on both ids with OR', 'Use UNION on the two ids', 'Use GROUP BY on both ids', 'Join teams twice with different aliases, once on each id'], answer: 3, why: 'Each alias is a separate copy of the lookup table, one per role.', level: 'hard' },
      { q: 'What does `GROUP BY email HAVING COUNT(*) > 1` find?', options: ['Emails that appear in more than one row', 'Rows with an empty email', 'The single most common email', 'Emails that appear exactly once'], answer: 0, why: 'It is the quickest duplicate check on a key.', level: 'hard' }
    ],
    interview: [
      { q: 'What is the difference between WHERE and HAVING?', level: 'easy', points: [['WHERE filters rows before grouping', ['before', 'row']], ['HAVING filters groups after aggregation', ['after', 'group', 'aggregat']], ['Aggregates are only allowed in HAVING, not WHERE', ['count', 'sum', 'aggregate function']], ['Filtering early with WHERE is cheaper', ['cheaper', 'faster', 'fewer rows', 'efficien']]], model: 'WHERE filters individual rows before any grouping happens, so it cannot see aggregates such as COUNT or SUM. HAVING filters the groups after aggregation, so it can say keep only departments with more than five people. In practice I put every condition I can in WHERE, because it removes rows early and the grouping has less to do, and I keep HAVING for conditions that need an aggregate. A typical query keeps paid orders in WHERE, groups by customer, then uses HAVING COUNT of at least two.' },
      { q: 'How do you find customers who have never placed an order, and what can go wrong?', level: 'medium', points: [['LEFT JOIN then filter where the right key IS NULL, or NOT EXISTS', ['left join', 'is null', 'not exists', 'anti']], ['NOT IN fails when the subquery contains a NULL', ['not in', 'null']], ['Put extra conditions on the right table in ON, not WHERE', ['on clause', 'on ', 'where']], ['Check the join key for duplicates and orphans', ['duplicate', 'orphan', 'unique']]], model: 'I would use an anti-join: either LEFT JOIN orders and keep rows where the order id IS NULL, or WHERE NOT EXISTS with a correlated subquery. I avoid NOT IN because a single NULL in the subquery makes the whole condition unknown and the query returns nothing. If I need to restrict to, say, paid orders, that condition belongs in the ON clause, otherwise the WHERE turns the left join back into an inner join. Finally I sanity check the answer: customers with orders plus customers without should equal the customer count.' },
      { q: 'A table has duplicate rows for the same email. How do you keep exactly one per email, and how do you choose the winner?', level: 'medium', points: [['Define the duplicate key, for example lower-cased email', ['lower', 'key', 'normalis', 'normaliz', 'case']], ['ROW_NUMBER over a partition by that key', ['row_number', 'partition']], ['A rule for the winner: earliest, latest or best row', ['earliest', 'latest', 'order by', 'newest', 'oldest']], ['A tie-break such as id so the result is deterministic', ['tie', 'deterministic', 'id']]], model: 'First I decide what counts as a duplicate, for example the lower-cased and trimmed email. Then I use ROW_NUMBER partitioned by that key and ordered by the rule that picks the winner, such as the earliest sign-up. I always add a tie-break like the primary key, otherwise two rows with the same date make the result non-deterministic. I keep rows where the row number is one. I avoid grouping with MIN and joining back, because ties return both rows. Before deleting anything I would check how many rows are affected.' },
      { q: 'A revenue report doubled after a colleague added a join to bring in a product category. How do you debug it?', level: 'hard', points: [['Suspect fan-out: the join key is not unique on one side', ['fan-out', 'fan out', 'multipl', 'duplicat', 'not unique']], ['Compare row counts and sums before and after the join', ['count', 'compare', 'before and after']], ['Find the keys that appear more than once with GROUP BY HAVING', ['having', 'group by', 'more than once']], ['Fix: aggregate first, deduplicate the lookup, or choose the right grain', ['aggregate first', 'subquery', 'cte', 'dedup', 'grain']]], model: 'That smells like fan-out: the new join key is not unique, so each order row now appears once per matching category row and its amount is summed several times. I would compare the row count and the sum before and after the join, then look for keys that appear more than once in the lookup table with GROUP BY and HAVING COUNT above one. The fix depends on the cause: deduplicate the lookup table, aggregate the orders to the grain I need before joining, or join on a more specific key. Afterwards I add a check that the total matches the source table.' },
      { q: 'In what order does SQL logically process the clauses of a query, and why does it matter?', level: 'easy', points: [['FROM and JOIN first, then WHERE', ['from', 'join', 'where', 'first']], ['Then GROUP BY and HAVING', ['group by', 'having']], ['Then SELECT, then ORDER BY and LIMIT', ['select', 'order by', 'limit']], ['It explains why a SELECT alias cannot be used in WHERE but can be used in ORDER BY', ['alias', 'cannot', 'where', 'order by']]], model: 'Logically a query runs FROM and JOIN first to build the rows, then WHERE filters them, GROUP BY forms groups, HAVING filters the groups, SELECT computes the output columns, and finally ORDER BY sorts and LIMIT cuts. The order of writing is different from the order of evaluation. This explains common errors: an alias defined in SELECT does not exist yet when WHERE runs, so filtering on it fails, while ORDER BY runs after SELECT and can use it. It also explains why aggregates belong in HAVING rather than WHERE.' },
      { q: 'What is the difference between an INNER JOIN and a LEFT JOIN? Give an example.', level: 'easy', points: [['INNER JOIN keeps only rows with a match on both sides', ['inner', 'only', 'match', 'both']], ['LEFT JOIN keeps every row of the left table', ['left', 'every row', 'all rows', 'keep']], ['Unmatched right-side columns become NULL', ['null', 'unmatched', 'missing']], ['Example: customers with their order count, including customers with none', ['example', 'customer', 'order', 'zero', 'none']]], model: 'An inner join returns only the rows where the join condition matches in both tables. A left join returns every row of the left table, and for rows with no match the right-hand columns are NULL. For example, listing every customer with their number of orders needs a left join from customers to orders, counting the order id, so customers without orders appear with zero. An inner join would silently drop them. I choose the join by asking which rows must survive, and I check row counts after joining.' },
      { q: 'How do NULLs behave in comparisons, aggregates and COUNT, and what bugs do they cause?', level: 'medium', points: [['Any comparison with NULL is unknown, so = NULL never matches; use IS NULL', ['unknown', 'is null', '= null', 'comparison']], ['Aggregates such as SUM and AVG ignore NULLs', ['ignore', 'sum', 'avg', 'aggregate']], ['COUNT(*) counts rows, COUNT(column) skips NULLs', ['count(*)', 'count(column)', 'count of a column', 'skip']], ['Use COALESCE deliberately and remember NOT IN with NULLs', ['coalesce', 'not in', 'default']]], model: 'NULL means unknown, so comparing anything with NULL gives unknown rather than true, which is why WHERE x = NULL returns nothing and I must write IS NULL. Aggregates skip NULLs: AVG of 10, NULL and 20 is 15, not 10. COUNT star counts rows while COUNT of a column counts only non-null values, which is a handy check for missing data. The classic bugs are NOT IN against a list containing a NULL, which returns no rows, and filters such as status <> cancelled that silently drop rows whose status is NULL. I use COALESCE only where a default is genuinely correct.' },
      { q: 'When would you use a subquery, a CTE or a temporary table?', level: 'medium', points: [['Subqueries for small, single-use filters or values', ['subquery', 'single', 'in ', 'exists']], ['CTEs to name steps and make long queries readable, including recursion', ['cte', 'with', 'readab', 'name', 'recursive']], ['Temporary tables to reuse or index a large intermediate result', ['temporary', 'temp table', 'reuse', 'index', 'materiali']], ['Check the plan: some engines inline CTEs, others materialise them', ['plan', 'explain', 'inline', 'optimis', 'optimiz']]], model: 'A subquery is fine for a small, single-use piece such as a list of ids in an EXISTS check. When a query has several steps, I use CTEs: each WITH block has a name, so the logic reads top to bottom and is easy to test step by step, and recursive CTEs handle hierarchies. If a large intermediate result is reused several times or needs an index, a temporary table can be faster. Engines differ: some inline CTEs, others compute them once, so for performance-sensitive queries I read the query plan rather than guess.' },
      { q: 'A query that used to take two seconds now takes two minutes. How do you investigate?', level: 'hard', points: [['Read the execution plan with EXPLAIN', ['explain', 'plan', 'execution']], ['Look for full scans, missing or unused indexes, and bad join orders', ['scan', 'index', 'join order', 'nested loop']], ['Check what changed: data volume, statistics, query text, schema', ['changed', 'volume', 'statistic', 'schema', 'grew']], ['Fix: add or adjust indexes, filter earlier, avoid functions on indexed columns', ['add index', 'filter early', 'function', 'sargable', 'rewrite']], ['Measure before and after on realistic data', ['measure', 'before and after', 'benchmark', 'realistic']]], model: 'First I ask what changed: more data, new code, a schema change, or stale statistics. Then I read the execution plan with EXPLAIN to see where time goes: a full table scan where an index was expected, a join done in a bad order, or a sort spilling to disk. A frequent cause is wrapping an indexed column in a function, such as a date function in the WHERE clause, which stops the index being used; rewriting it as a range fixes that. I filter as early as possible, add or adjust an index for the hot predicate, refresh statistics, and measure before and after on realistic volumes.' },
      { q: 'Design the tables for an online shop’s orders so that reporting is accurate. What do you watch for?', level: 'hard', points: [['Separate customers, products, orders and order items with clear keys', ['customer', 'product', 'order item', 'key', 'primary']], ['Store the price paid on the order item, not only on the product', ['price paid', 'price at', 'snapshot', 'historical']], ['Define the grain of each table and enforce uniqueness and foreign keys', ['grain', 'unique', 'foreign key', 'constraint']], ['Keep statuses and timestamps for refunds and cancellations, with time zones', ['status', 'refund', 'cancel', 'timestamp', 'time zone']]], model: 'I would have customers, products, orders with one row per order, and order items with one row per product line, each with a primary key and foreign keys between them. The price and quantity actually paid go on the order item, because product prices change and reports must reflect what was charged. I write down the grain of every table so nobody joins at the wrong level and double counts. Orders keep a status and timestamps for placed, paid, refunded and cancelled, stored in UTC, so revenue can be defined clearly as gross or net. Constraints catch duplicates before they reach a report.' }
    ]
  },

  {
    id: 'sql-analytics', title: 'SQL practice: window functions and analytics', group: 'coding',
    uses: [
      'Product analytics teams compute retention cohorts, funnels and sessions from raw event logs to see where users drop off',
      'Finance and IoT teams use running totals, moving averages and year-over-year change to track revenue trends and spot faulty sensors'
    ],
    tasks: [
      // ---------- easy ----------
      {
        id: 'sq-latest-order', title: 'Latest order per customer', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`orders(id, customer_id, ordered_at, amount)\` with \`ordered_at\` as text \`'YYYY-MM-DD'\`.

For each customer return the **most recent** order: \`customer_id\`, \`order_id\` (the order's id) and \`amount\`. If two orders share the latest date, take the one with the higher id. Order by \`customer_id\`.`,
        setup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_at TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2024-01-01',10),(2,1,'2024-02-01',20),(3,2,'2024-01-15',5),(4,3,'2024-03-01',7),(5,3,'2024-01-01',9);`,
        hiddenSetup: R`CREATE TABLE orders(id INTEGER PRIMARY KEY, customer_id INTEGER, ordered_at TEXT, amount INTEGER);
INSERT INTO orders VALUES
 (1,1,'2024-05-01',10),(2,1,'2024-05-01',20),(3,2,'2024-04-01',5),(4,2,'2024-06-01',6),(5,2,'2024-06-01',7),(6,3,'2024-01-01',1);`,
        starter: R`SELECT customer_id, id AS order_id, amount
FROM orders
ORDER BY customer_id;`,
        solution: R`SELECT customer_id, id AS order_id, amount
FROM (
  SELECT *, ROW_NUMBER() OVER (PARTITION BY customer_id ORDER BY ordered_at DESC, id DESC) AS rn
  FROM orders
) t
WHERE rn = 1
ORDER BY customer_id;`
      },
      {
        id: 'sq-second-salary-tier', title: 'Second-highest salary per department', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`employees(id, name, dept, salary)\`.

Within each department, find the employees who have the **second-highest distinct salary** (people on the same salary share the same place). Return \`dept\`, \`name\`, \`salary\`. Order by \`dept\`, then \`name\`.`,
        setup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
 (1,'Mona','ML',42000),(2,'Omar','ML',55000),(3,'Sara','Data',38000),
 (4,'Ali','Data',39000),(5,'Nour','ML',56000),(6,'Hany','Platform',47000);`,
        hiddenSetup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, name TEXT, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
 (1,'A','X',100),(2,'B','X',100),(3,'C','X',90),(4,'D','X',90),(5,'E','X',80),(6,'F','Y',50),
 (7,'G','Z',70),(8,'H','Z',60),(9,'I','Z',60),(10,'J','W',10),(11,'K','W',10);`,
        starter: R`SELECT dept, name, salary
FROM employees
ORDER BY dept, name;`,
        solution: R`SELECT dept, name, salary
FROM (
  SELECT dept, name, salary, DENSE_RANK() OVER (PARTITION BY dept ORDER BY salary DESC) AS r
  FROM employees
) t
WHERE r = 2
ORDER BY dept, name;`
      },
      {
        id: 'sq-running-revenue', title: 'Running revenue total', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`daily_sales(day, revenue)\` with one row per day (\`day\` as text \`'YYYY-MM-DD'\`). Rows may be stored in any order and revenue can be negative on refund days.

Return \`day\`, \`revenue\` and \`running_total\`, the sum of revenue from the first day up to and including that day. Order by \`day\`.`,
        setup: R`CREATE TABLE daily_sales(day TEXT PRIMARY KEY, revenue INTEGER);
INSERT INTO daily_sales VALUES ('2024-05-01',100),('2024-05-02',150),('2024-05-03',80),('2024-05-04',120);`,
        hiddenSetup: R`CREATE TABLE daily_sales(day TEXT PRIMARY KEY, revenue INTEGER);
INSERT INTO daily_sales VALUES ('2024-05-03',-30),('2024-05-01',50),('2024-05-05',200),('2024-05-02',10),('2024-05-04',0);`,
        starter: R`SELECT day, revenue
FROM daily_sales
ORDER BY day;`,
        solution: R`SELECT day, revenue,
       SUM(revenue) OVER (ORDER BY day ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS running_total
FROM daily_sales
ORDER BY day;`
      },
      {
        id: 'sq-temp-change', title: 'Temperature change between readings', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`readings(sensor_id, ts, temp)\` with \`ts\` as text \`'YYYY-MM-DD HH:MM'\`. Rows are stored in no particular order.

Return \`sensor_id\`, \`ts\`, \`temp\` and \`change\`: the temperature minus the **same sensor's** previous reading (NULL for its first reading). Order by \`sensor_id\`, then \`ts\`.`,
        setup: R`CREATE TABLE readings(sensor_id INTEGER, ts TEXT, temp REAL);
INSERT INTO readings VALUES
 (1,'2024-06-01 10:00',20.0),(2,'2024-06-01 10:00',18.0),(1,'2024-06-01 11:00',21.5),
 (2,'2024-06-01 11:00',19.0),(1,'2024-06-01 12:00',21.0);`,
        hiddenSetup: R`CREATE TABLE readings(sensor_id INTEGER, ts TEXT, temp REAL);
INSERT INTO readings VALUES
 (3,'2024-06-01 09:00',30.0),(1,'2024-06-01 12:00',25.0),(2,'2024-06-01 10:00',10.0),(1,'2024-06-01 10:00',20.0),
 (2,'2024-06-01 11:00',12.5),(3,'2024-06-01 10:00',29.0),(1,'2024-06-01 11:00',22.0),(4,'2024-06-01 08:00',5.0);`,
        starter: R`SELECT sensor_id, ts, temp, temp AS change
FROM readings
ORDER BY sensor_id, ts;`,
        solution: R`SELECT sensor_id, ts, temp,
       temp - LAG(temp) OVER (PARTITION BY sensor_id ORDER BY ts) AS change
FROM readings
ORDER BY sensor_id, ts;`
      },
      {
        id: 'sq-category-share', title: 'Revenue share per category', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`sales(id, category, amount)\`.

For each category return \`category\`, \`revenue\` (sum of amount) and \`pct\`: its share of the grand total in percent, rounded to 1 decimal. Order by \`revenue\` highest first, then \`category\`.`,
        setup: R`CREATE TABLE sales(id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'Books',100),(2,'Books',200),(3,'Toys',200),(4,'Games',300),(5,'Games',200);`,
        hiddenSetup: R`CREATE TABLE sales(id INTEGER PRIMARY KEY, category TEXT, amount INTEGER);
INSERT INTO sales VALUES (1,'B',100),(2,'A',100),(3,'C',100),(4,'D',0),(5,'D',0);`,
        starter: R`SELECT category, SUM(amount) AS revenue
FROM sales
GROUP BY category;`,
        solution: R`SELECT category, SUM(amount) AS revenue,
       ROUND(100.0 * SUM(amount) / SUM(SUM(amount)) OVER (), 1) AS pct
FROM sales
GROUP BY category
ORDER BY revenue DESC, category;`
      },
      // ---------- medium ----------
      {
        id: 'sq-top2-products', title: 'Top two products per category', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`product_sales(product, category, units)\`.

Return the **top 2 places** per category by \`units\`: \`category\`, \`product\`, \`units\`. Products tied on units share a place, and a tie for 2nd place includes everyone tied; after a tie for 1st, the next place is 3rd (standard competition ranking). Order by \`category\`, then \`units\` highest first, then \`product\`.`,
        setup: R`CREATE TABLE product_sales(product TEXT, category TEXT, units INTEGER);
INSERT INTO product_sales VALUES
 ('Car','Toys',50),('Doll','Toys',40),('Ball','Toys',30),('Chess','Games',70),('Ludo','Games',60),('Go','Games',20),
 ('Novel','Books',90),('Atlas','Books',90),('Comic','Books',10);`,
        hiddenSetup: R`CREATE TABLE product_sales(product TEXT, category TEXT, units INTEGER);
INSERT INTO product_sales VALUES
 ('p1','A',10),('p2','A',8),('p3','A',8),('p4','A',5),('q1','B',5),('r1','C',9),('r2','C',9),('r3','C',9),
 ('s1','D',7),('s2','D',7),('s3','D',3);`,
        starter: R`SELECT category, product, units
FROM product_sales
ORDER BY category, units DESC, product;`,
        solution: R`SELECT category, product, units
FROM (
  SELECT *, RANK() OVER (PARTITION BY category ORDER BY units DESC) AS r
  FROM product_sales
) t
WHERE r <= 2
ORDER BY category, units DESC, product;`
      },
      {
        id: 'sq-moving-average', title: 'Three-day moving average', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`daily_visits(day, visits)\` with one row per day, stored in any order.

Return \`day\` and \`avg_3\`: the average of \`visits\` over that day and the two rows before it, rounded to 2 decimals. Only include days that **have two earlier rows** (a full 3-row window). Order by \`day\`.`,
        setup: R`CREATE TABLE daily_visits(day TEXT PRIMARY KEY, visits INTEGER);
INSERT INTO daily_visits VALUES
 ('2024-07-01',100),('2024-07-02',120),('2024-07-03',90),('2024-07-04',130),('2024-07-05',110),('2024-07-06',150);`,
        hiddenSetup: R`CREATE TABLE daily_visits(day TEXT PRIMARY KEY, visits INTEGER);
INSERT INTO daily_visits VALUES
 ('2024-07-04',10),('2024-07-01',40),('2024-07-03',20),('2024-07-02',0);`,
        starter: R`SELECT day, visits AS avg_3
FROM daily_visits
ORDER BY day;`,
        solution: R`SELECT day, avg_3
FROM (
  SELECT day,
         ROUND(AVG(visits) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW), 2) AS avg_3,
         ROW_NUMBER() OVER (ORDER BY day) AS rn
  FROM daily_visits
) t
WHERE rn >= 3
ORDER BY day;`
      },
      {
        id: 'sq-plan-changes', title: 'Plan changes', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`plan_history(user_id, changed_at, plan)\`: each row is the plan a user was on from that date (\`changed_at\` as text \`'YYYY-MM-DD'\`). The same plan is sometimes recorded twice in a row.

Return real changes only: rows whose plan differs from that user's previous plan. Columns: \`user_id\`, \`changed_at\`, \`from_plan\`, \`to_plan\`. A user's first row is not a change. Order by \`user_id\`, then \`changed_at\`.`,
        setup: R`CREATE TABLE plan_history(user_id INTEGER, changed_at TEXT, plan TEXT);
INSERT INTO plan_history VALUES
 (1,'2024-01-01','free'),(1,'2024-03-01','pro'),(1,'2024-06-01','pro'),(1,'2024-09-01','team'),
 (2,'2024-02-01','free'),(3,'2024-01-10','free'),(3,'2024-02-10','pro');`,
        hiddenSetup: R`CREATE TABLE plan_history(user_id INTEGER, changed_at TEXT, plan TEXT);
INSERT INTO plan_history VALUES
 (5,'2024-08-01','free'),(4,'2024-03-01','team'),(4,'2024-01-01','pro'),(4,'2024-05-01','pro'),(4,'2024-07-01','free'),
 (5,'2024-02-01','free'),(6,'2024-04-04','pro');`,
        starter: R`SELECT user_id, changed_at, plan AS to_plan
FROM plan_history
ORDER BY user_id, changed_at;`,
        solution: R`SELECT user_id, changed_at, from_plan, plan AS to_plan
FROM (
  SELECT user_id, changed_at, plan,
         LAG(plan) OVER (PARTITION BY user_id ORDER BY changed_at) AS from_plan
  FROM plan_history
) t
WHERE from_plan IS NOT NULL AND from_plan <> plan
ORDER BY user_id, changed_at;`
      },
      {
        id: 'sq-yoy-revenue', title: 'Year-over-year revenue change', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`monthly_revenue(month, revenue)\` with \`month\` as text \`'YYYY-MM'\`. Some months are missing from the table.

For every month whose **same month one year earlier** exists, return \`month\`, \`revenue\`, \`prev_year_revenue\` and \`yoy_pct\` = percentage change from last year, rounded to 1 decimal. Order by \`month\`.`,
        setup: R`CREATE TABLE monthly_revenue(month TEXT PRIMARY KEY, revenue INTEGER);
INSERT INTO monthly_revenue VALUES
 ('2023-01',100),('2023-02',120),('2023-03',90),('2024-01',110),('2024-02',108),('2024-03',135);`,
        hiddenSetup: R`CREATE TABLE monthly_revenue(month TEXT PRIMARY KEY, revenue INTEGER);
INSERT INTO monthly_revenue VALUES
 ('2022-11',200),('2022-12',220),('2023-02',250),('2023-11',230),('2023-12',198),('2024-02',300);`,
        starter: R`SELECT month, revenue
FROM monthly_revenue
ORDER BY month;`,
        solution: R`SELECT c.month, c.revenue, p.revenue AS prev_year_revenue,
       ROUND(100.0 * (c.revenue - p.revenue) / p.revenue, 1) AS yoy_pct
FROM monthly_revenue c
JOIN monthly_revenue p
  ON c.month = strftime('%Y-%m', p.month || '-01', '+1 year')
ORDER BY c.month;`
      },
      {
        id: 'sq-spend-tiers', title: 'Spend tiers with NTILE', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`customer_totals(customer_id, total)\`.

Split customers into **3 tiers** of (as near as possible) equal size by \`total\`, where tier 1 holds the highest spenders. Break ties on \`total\` by the lower \`customer_id\` first. Return \`customer_id\`, \`total\`, \`tier\`. Order by \`total\` highest first, then \`customer_id\`.`,
        setup: R`CREATE TABLE customer_totals(customer_id INTEGER PRIMARY KEY, total INTEGER);
INSERT INTO customer_totals VALUES (1,500),(2,300),(3,300),(4,200),(5,100),(6,50);`,
        hiddenSetup: R`CREATE TABLE customer_totals(customer_id INTEGER PRIMARY KEY, total INTEGER);
INSERT INTO customer_totals VALUES (7,40),(3,40),(1,90),(2,90),(5,10),(4,40),(6,10);`,
        starter: R`SELECT customer_id, total, 1 AS tier
FROM customer_totals
ORDER BY total DESC, customer_id;`,
        solution: R`SELECT customer_id, total,
       NTILE(3) OVER (ORDER BY total DESC, customer_id) AS tier
FROM customer_totals
ORDER BY total DESC, customer_id;`
      },
      // ---------- hard ----------
      {
        id: 'sq-median-salary', title: 'Median salary per department', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`employees(id, dept, salary)\`. Some salaries are NULL.

Return \`dept\` and \`median_salary\`. Ignore NULL salaries. With an even number of known salaries the median is the average of the two middle values. Departments with no known salary are left out. Order by \`dept\`.`,
        setup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES (1,'ML',42000),(2,'ML',55000),(3,'Data',38000),(4,'Data',39000),(5,'ML',56000),(6,'Platform',47000);`,
        hiddenSetup: R`CREATE TABLE employees(id INTEGER PRIMARY KEY, dept TEXT, salary INTEGER);
INSERT INTO employees VALUES
 (1,'X',10),(2,'X',20),(3,'X',20),(4,'X',40),(5,'Y',5),(6,'Z',1),(7,'Z',2),(8,'Z',NULL),(9,'W',NULL),(10,'V',7),(11,'V',9),(12,'V',100);`,
        starter: R`SELECT dept, AVG(salary) AS median_salary
FROM employees
GROUP BY dept
ORDER BY dept;`,
        solution: R`WITH r AS (
  SELECT dept, salary,
         ROW_NUMBER() OVER (PARTITION BY dept ORDER BY salary) AS rn,
         COUNT(*) OVER (PARTITION BY dept) AS n
  FROM employees
  WHERE salary IS NOT NULL
)
SELECT dept, AVG(salary) AS median_salary
FROM r
WHERE rn IN ((n + 1) / 2, (n + 2) / 2)
GROUP BY dept
ORDER BY dept;`
      },
      {
        id: 'sq-cohort-retention', title: 'Month-1 retention by signup cohort', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Tables \`users(id, signup_date)\` and \`activity(user_id, active_date)\`, dates as text \`'YYYY-MM-DD'\`. A user can have many activity rows.

Group users into cohorts by signup month. For each cohort return \`cohort\` (\`'YYYY-MM'\`), \`cohort_size\`, \`retained\` (users active at least once in the **calendar month after** their signup month) and \`retention_pct\` (retained / cohort size in percent, 1 decimal). Cohorts with nobody retained still appear. Order by \`cohort\`.`,
        setup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE activity(user_id INTEGER, active_date TEXT);
INSERT INTO users VALUES (1,'2024-01-05'),(2,'2024-01-20'),(3,'2024-01-28'),(4,'2024-02-03'),(5,'2024-02-15');
INSERT INTO activity VALUES (1,'2024-02-02'),(1,'2024-02-20'),(2,'2024-02-11'),(3,'2024-03-01'),(4,'2024-03-05'),(5,'2024-02-20');`,
        hiddenSetup: R`CREATE TABLE users(id INTEGER PRIMARY KEY, signup_date TEXT);
CREATE TABLE activity(user_id INTEGER, active_date TEXT);
INSERT INTO users VALUES (1,'2023-12-10'),(2,'2023-12-12'),(3,'2024-01-03'),(4,'2024-03-09');
INSERT INTO activity VALUES (1,'2024-01-04'),(1,'2024-01-09'),(1,'2024-01-20'),(2,'2023-12-30'),(3,'2024-01-10'),(4,'2024-03-20'),(4,'2024-05-01');`,
        starter: R`SELECT strftime('%Y-%m', signup_date) AS cohort, COUNT(*) AS cohort_size
FROM users
GROUP BY cohort
ORDER BY cohort;`,
        solution: R`SELECT strftime('%Y-%m', u.signup_date) AS cohort,
       COUNT(DISTINCT u.id) AS cohort_size,
       COUNT(DISTINCT a.user_id) AS retained,
       ROUND(100.0 * COUNT(DISTINCT a.user_id) / COUNT(DISTINCT u.id), 1) AS retention_pct
FROM users u
LEFT JOIN activity a
  ON a.user_id = u.id
 AND strftime('%Y-%m', a.active_date) = strftime('%Y-%m', u.signup_date, 'start of month', '+1 month')
GROUP BY cohort
ORDER BY cohort;`
      },
      {
        id: 'sq-funnel', title: 'View, cart, buy funnel', level: 'hard', lang: 'sql', ordered: false,
        prompt: `Table \`events(user_id, step, ts)\` where \`step\` is \`'view'\`, \`'cart'\` or \`'buy'\` and \`ts\` is sortable text. Users repeat steps.

Use each user's **first** time for each step. Return one row with: \`viewed\` (users with a view), \`carted\` (users whose first cart is **later** than their first view) and \`bought\` (of those, users whose first buy is later than their first cart).`,
        setup: R`CREATE TABLE events(user_id INTEGER, step TEXT, ts TEXT);
INSERT INTO events VALUES
 (1,'view','2024-04-01 10:00'),(1,'cart','2024-04-01 10:05'),(1,'buy','2024-04-01 10:09'),
 (2,'view','2024-04-01 11:00'),(2,'cart','2024-04-01 11:02'),
 (3,'view','2024-04-01 12:00'),
 (4,'cart','2024-04-01 09:00'),(4,'view','2024-04-01 09:30'),
 (5,'view','2024-04-01 13:00'),(5,'buy','2024-04-01 13:10');`,
        hiddenSetup: R`CREATE TABLE events(user_id INTEGER, step TEXT, ts TEXT);
INSERT INTO events VALUES
 (1,'view','2024-04-01 10:00'),(1,'view','2024-04-02 10:00'),(1,'cart','2024-04-01 10:05'),(1,'cart','2024-04-03 10:05'),(1,'buy','2024-04-04 10:00'),(1,'buy','2024-04-05 10:00'),
 (2,'view','2024-04-01 08:00'),(2,'buy','2024-04-01 08:30'),(2,'cart','2024-04-01 09:00'),
 (3,'cart','2024-04-01 08:00'),(3,'buy','2024-04-01 08:10'),
 (4,'view','2024-04-02 08:00'),(4,'cart','2024-04-02 08:01'),(4,'buy','2024-04-02 08:02'),
 (5,'view','2024-04-02 09:00');`,
        starter: R`SELECT COUNT(DISTINCT user_id) AS viewed, COUNT(DISTINCT user_id) AS carted, COUNT(DISTINCT user_id) AS bought
FROM events;`,
        solution: R`WITH f AS (
  SELECT user_id,
         MIN(CASE WHEN step = 'view' THEN ts END) AS v,
         MIN(CASE WHEN step = 'cart' THEN ts END) AS c,
         MIN(CASE WHEN step = 'buy' THEN ts END) AS b
  FROM events
  GROUP BY user_id
)
SELECT COUNT(v) AS viewed,
       COUNT(CASE WHEN c > v THEN 1 END) AS carted,
       COUNT(CASE WHEN c > v AND b > c THEN 1 END) AS bought
FROM f;`
      },
      {
        id: 'sq-sessions', title: 'Sessionise an event log', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`events(user_id, ts)\` with \`ts\` as text \`'YYYY-MM-DD HH:MM:SS'\`, stored in any order.

A user's events belong to the same session unless the gap from their previous event is **more than 30 minutes** (exactly 30 minutes stays in the session). Number sessions per user from 1. Return \`user_id\`, \`session_no\`, \`started_at\` (first ts), \`ended_at\` (last ts) and \`n_events\`. Order by \`user_id\`, then \`session_no\`.`,
        setup: R`CREATE TABLE events(user_id INTEGER, ts TEXT);
INSERT INTO events VALUES
 (1,'2024-05-01 09:00:00'),(1,'2024-05-01 09:10:00'),(1,'2024-05-01 09:40:00'),(1,'2024-05-01 11:00:00'),(2,'2024-05-01 10:00:00');`,
        hiddenSetup: R`CREATE TABLE events(user_id INTEGER, ts TEXT);
INSERT INTO events VALUES
 (2,'2024-05-02 23:50:00'),(1,'2024-05-01 10:31:01'),(1,'2024-05-01 10:00:00'),(2,'2024-05-03 00:10:00'),(1,'2024-05-01 10:00:00'),
 (2,'2024-05-03 01:00:00'),(3,'2024-05-01 00:00:00'),(1,'2024-05-02 10:00:00');`,
        starter: R`SELECT user_id, 1 AS session_no, MIN(ts) AS started_at, MAX(ts) AS ended_at, COUNT(*) AS n_events
FROM events
GROUP BY user_id
ORDER BY user_id;`,
        solution: R`WITH g AS (
  SELECT user_id, ts,
         CASE WHEN LAG(ts) OVER (PARTITION BY user_id ORDER BY ts) IS NULL
                OR strftime('%s', ts) - strftime('%s', LAG(ts) OVER (PARTITION BY user_id ORDER BY ts)) > 1800
              THEN 1 ELSE 0 END AS new_s
  FROM events
), s AS (
  SELECT user_id, ts,
         SUM(new_s) OVER (PARTITION BY user_id ORDER BY ts ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS session_no
  FROM g
)
SELECT user_id, session_no, MIN(ts) AS started_at, MAX(ts) AS ended_at, COUNT(*) AS n_events
FROM s
GROUP BY user_id, session_no
ORDER BY user_id, session_no;`
      },
      {
        id: 'sq-longest-streak', title: 'Longest login streak', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Table \`logins(user_id, login_date)\` with dates as text \`'YYYY-MM-DD'\`. A user may log in several times a day, and rows are in any order.

For each user return \`user_id\` and \`longest_streak\`: the longest run of **consecutive calendar days** with at least one login. Order by \`user_id\`.`,
        setup: R`CREATE TABLE logins(user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES
 (1,'2024-01-01'),(1,'2024-01-02'),(1,'2024-01-03'),(1,'2024-01-05'),(1,'2024-01-06'),
 (2,'2024-01-01'),(2,'2024-01-03'),(2,'2024-01-05'),
 (3,'2024-01-10'),(3,'2024-01-10'),(3,'2024-01-11');`,
        hiddenSetup: R`CREATE TABLE logins(user_id INTEGER, login_date TEXT);
INSERT INTO logins VALUES
 (1,'2024-02-29'),(1,'2024-02-28'),(1,'2024-03-01'),(1,'2024-03-01'),(1,'2024-03-03'),
 (2,'2024-01-31'),(2,'2024-02-01'),(2,'2024-02-03'),(2,'2024-02-04'),(2,'2024-02-05'),
 (3,'2024-05-05');`,
        starter: R`SELECT user_id, COUNT(*) AS longest_streak
FROM logins
GROUP BY user_id
ORDER BY user_id;`,
        solution: R`WITH d AS (
  SELECT DISTINCT user_id, login_date FROM logins
), n AS (
  SELECT user_id, login_date,
         date(login_date, '-' || ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY login_date) || ' days') AS grp
  FROM d
), s AS (
  SELECT user_id, COUNT(*) AS len FROM n GROUP BY user_id, grp
)
SELECT user_id, MAX(len) AS longest_streak
FROM s
GROUP BY user_id
ORDER BY user_id;`
      },
      // ---------- football and fitness tracker ----------
      {
        id: 'sq-best-step-day', title: 'Best day per tracker user', level: 'easy', lang: 'sql', ordered: true,
        prompt: `Table \`daily_activity(user_id, day, steps)\` from a fitness tracker. \`steps\` is NULL on days the tracker was not worn.

For each user, return the day with the most steps: \`user_id\`, \`day\`, \`steps\`. If two days tie, keep the **earlier** day. Users with no recorded steps at all are left out. Order by \`user_id\`.`,
        setup: R`CREATE TABLE daily_activity(user_id INTEGER, day TEXT, steps INTEGER);
INSERT INTO daily_activity VALUES
 (1,'2016-04-12',9000),(1,'2016-04-13',12000),(1,'2016-04-14',7000),
 (2,'2016-04-12',4000),(2,'2016-04-13',NULL),(2,'2016-04-14',6500),
 (3,'2016-04-12',15000);`,
        hiddenSetup: R`CREATE TABLE daily_activity(user_id INTEGER, day TEXT, steps INTEGER);
INSERT INTO daily_activity VALUES
 (1,'2016-05-03',8000),(1,'2016-05-01',8000),(1,'2016-05-02',5000),
 (2,'2016-05-01',NULL),(2,'2016-05-02',NULL),
 (3,'2016-05-02',NULL),(3,'2016-05-01',0),
 (4,'2016-05-04',11000),(4,'2016-05-02',11000),(4,'2016-05-03',10999);`,
        starter: R`SELECT user_id, day, MAX(steps) AS steps
FROM daily_activity
GROUP BY user_id
ORDER BY user_id;`,
        solution: R`SELECT user_id, day, steps
FROM (
  SELECT user_id, day, steps,
         ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY steps DESC, day) AS rn
  FROM daily_activity
  WHERE steps IS NOT NULL
)
WHERE rn = 1
ORDER BY user_id;`
      },
      {
        id: 'sq-points-race', title: 'Running points through a season', level: 'medium', lang: 'sql', ordered: true,
        prompt: `Table \`matches(id, match_date, home_team, away_team, home_goals, away_goals)\` holds one season. Team names are text. Unplayed matches have NULL goals and are ignored. A team plays at most one match per date.

A win gives 3 points, a draw 1, a loss 0. For every match a team played (home **or** away), return \`team\`, \`match_date\`, the \`points\` earned in that match, and \`total_points\`, the team’s running total up to and including that match. Order by \`team\`, then \`match_date\`.`,
        setup: R`CREATE TABLE matches(id INTEGER PRIMARY KEY, match_date TEXT, home_team TEXT, away_team TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO matches VALUES
 (1,'2015-08-08','Rovers','United',2,1),
 (2,'2015-08-15','United','Rovers',1,1),
 (3,'2015-08-22','Rovers','United',0,3),
 (4,'2015-08-29','United','Rovers',NULL,NULL);`,
        hiddenSetup: R`CREATE TABLE matches(id INTEGER PRIMARY KEY, match_date TEXT, home_team TEXT, away_team TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO matches VALUES
 (1,'2015-09-05','Albion','Town',0,0),
 (2,'2015-09-05','Harbour','Forest',2,0),
 (3,'2015-09-12','Town','Harbour',1,2),
 (4,'2015-09-12','Forest','Albion',1,1),
 (5,'2015-09-19','Albion','Harbour',NULL,NULL),
 (6,'2015-09-26','Harbour','Albion',0,1),
 (7,'2015-09-26','Town','Forest',4,4);`,
        starter: R`SELECT home_team AS team, match_date,
       CASE WHEN home_goals > away_goals THEN 3
            WHEN home_goals = away_goals THEN 1 ELSE 0 END AS points,
       SUM(CASE WHEN home_goals > away_goals THEN 3
                WHEN home_goals = away_goals THEN 1 ELSE 0 END)
         OVER (PARTITION BY home_team ORDER BY match_date) AS total_points
FROM matches
ORDER BY team, match_date;`,
        solution: R`WITH r AS (
  SELECT home_team AS team, match_date,
         CASE WHEN home_goals > away_goals THEN 3
              WHEN home_goals = away_goals THEN 1 ELSE 0 END AS points
  FROM matches
  WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
  UNION ALL
  SELECT away_team, match_date,
         CASE WHEN away_goals > home_goals THEN 3
              WHEN away_goals = home_goals THEN 1 ELSE 0 END
  FROM matches
  WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
)
SELECT team, match_date, points,
       SUM(points) OVER (PARTITION BY team ORDER BY match_date
                         ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW) AS total_points
FROM r
ORDER BY team, match_date;`
      },
      {
        id: 'sq-unbeaten-run', title: 'Longest unbeaten run', level: 'hard', lang: 'sql', ordered: true,
        prompt: `Same table as before: \`matches(id, match_date, home_team, away_team, home_goals, away_goals)\`, one season, team names as text, NULL goals for unplayed matches (ignore those). A team plays at most one match per date.

A match is **unbeaten** for a team if it won or drew. For every team that played at least one match, return \`team\` and \`longest_run\`: the largest number of consecutive played matches without a defeat (0 if the team lost every match). Order by \`longest_run\` descending, then \`team\`.`,
        setup: R`CREATE TABLE matches(id INTEGER PRIMARY KEY, match_date TEXT, home_team TEXT, away_team TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO matches VALUES
 (1,'2015-08-08','Rovers','United',2,1),
 (2,'2015-08-15','United','Rovers',1,1),
 (3,'2015-08-22','Rovers','United',0,3),
 (4,'2015-08-29','United','Rovers',0,2),
 (5,'2015-09-05','Rovers','United',1,0);`,
        hiddenSetup: R`CREATE TABLE matches(id INTEGER PRIMARY KEY, match_date TEXT, home_team TEXT, away_team TEXT, home_goals INTEGER, away_goals INTEGER);
INSERT INTO matches VALUES
 (1,'2015-09-05','Albion','Town',0,0),
 (2,'2015-09-12','Town','Albion',2,0),
 (3,'2015-09-19','Albion','Forest',1,0),
 (4,'2015-09-26','Forest','Albion',NULL,NULL),
 (5,'2015-10-03','Albion','Town',3,3),
 (6,'2015-10-10','Forest','Albion',0,0),
 (7,'2015-10-17','Town','Forest',1,0),
 (8,'2015-10-24','Albion','Forest',2,1),
 (9,'2015-10-31','Harbour','Town',0,1);`,
        starter: R`WITH r AS (
  SELECT home_team AS team, match_date,
         CASE WHEN home_goals >= away_goals THEN 1 ELSE 0 END AS unbeaten
  FROM matches WHERE home_goals IS NOT NULL
  UNION ALL
  SELECT away_team, match_date,
         CASE WHEN away_goals >= home_goals THEN 1 ELSE 0 END
  FROM matches WHERE home_goals IS NOT NULL
)
SELECT team, SUM(unbeaten) AS longest_run
FROM r
GROUP BY team
ORDER BY longest_run DESC, team;`,
        solution: R`WITH r AS (
  SELECT home_team AS team, match_date,
         CASE WHEN home_goals >= away_goals THEN 1 ELSE 0 END AS unbeaten
  FROM matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
  UNION ALL
  SELECT away_team, match_date,
         CASE WHEN away_goals >= home_goals THEN 1 ELSE 0 END
  FROM matches WHERE home_goals IS NOT NULL AND away_goals IS NOT NULL
),
n AS (
  SELECT team, unbeaten,
         ROW_NUMBER() OVER (PARTITION BY team ORDER BY match_date)
       - ROW_NUMBER() OVER (PARTITION BY team, unbeaten ORDER BY match_date) AS grp
  FROM r
),
runs AS (
  SELECT team, COUNT(*) AS len
  FROM n
  WHERE unbeaten = 1
  GROUP BY team, grp
)
SELECT t.team, COALESCE(MAX(runs.len), 0) AS longest_run
FROM (SELECT DISTINCT team FROM r) t
LEFT JOIN runs ON runs.team = t.team
GROUP BY t.team
ORDER BY longest_run DESC, t.team;`
      }
    ],
    quiz: [
      { q: 'Salaries 100, 100 and 90 are ranked with RANK() OVER (ORDER BY salary DESC). What is the rank of 90?', options: ['2', '3', '1', 'NULL'], answer: 1, why: 'RANK leaves a gap after a tie: 1, 1, 3. DENSE_RANK would give 2.', level: 'easy' },
      { q: 'What does LAG(amount) return on the first row of a partition?', options: ['0', 'The same row amount', 'NULL', 'An error'], answer: 2, why: 'There is no earlier row, so LAG returns NULL unless you pass a default.', level: 'easy' },
      { q: 'Which expression gives a running total of sales ordered by day?', options: ['SUM(sales) OVER ()', 'SUM(sales) OVER (ORDER BY day)', 'SUM(sales) GROUP BY day', 'COUNT(sales) OVER (ORDER BY day)'], answer: 1, why: 'Adding ORDER BY to the window makes the sum grow row by row.', level: 'easy' },
      { q: 'What does PARTITION BY do inside OVER?', options: ['Sorts the output', 'Splits rows into independent groups for the window calculation', 'Removes duplicate rows', 'Limits the result to one row per group'], answer: 1, why: 'The window restarts for each partition, but every row is kept.', level: 'easy' },
      { q: 'You want only rows where ROW_NUMBER() OVER (...) = 1. Where must the condition go?', options: ['In WHERE of the same SELECT', 'In HAVING', 'In an outer query or CTE that wraps the window', 'In GROUP BY'], answer: 2, why: 'Window functions are evaluated after WHERE, so you filter on them one level up.', level: 'medium' },
      { q: 'Top 3 per group, where everyone tied for third place must be included. Which function?', options: ['ROW_NUMBER() <= 3', 'RANK() <= 3', 'NTILE(3)', 'LAG(3)'], answer: 1, why: 'RANK gives tied rows the same place, so all of them pass the filter; ROW_NUMBER cuts ties arbitrarily.', level: 'medium' },
      { q: 'Which frame computes a 3-row moving average ending at the current row?', options: ['ROWS BETWEEN 3 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 2 PRECEDING AND CURRENT ROW', 'ROWS BETWEEN 1 PRECEDING AND 1 FOLLOWING', 'RANGE UNBOUNDED PRECEDING'], answer: 1, why: 'Two previous rows plus the current one makes three rows.', level: 'medium' },
      { q: 'To split events into sessions with a 30-minute timeout, the usual recipe is…', options: ['GROUP BY the date and the hour of each event', 'Flag a gap above 30 minutes, then take a running SUM of the flags', 'Use RANK over each user’s timestamps', 'Round each timestamp down to 30 minutes and group'], answer: 1, why: 'The cumulative sum of 0/1 flags gives every event its session number.', level: 'medium' },
      { q: 'In the gaps-and-islands trick, what stays constant within a run of consecutive dates?', options: ['The date minus its row number (in days)', 'The date plus the user id', 'The count of rows in the table', 'The first letter of the month'], answer: 0, why: 'Consecutive dates rise by one day as the row number rises by one, so their difference is the same.', level: 'hard' },
      { q: 'Two rows share the same day and the query uses `SUM(x) OVER (ORDER BY day)` with the default frame. What do those two rows show?', options: ['Different running totals, in storage order', 'The same running total, which includes both rows', 'NULL for the second row', 'The total of the first row only'], answer: 1, why: 'The default RANGE frame treats rows with equal ORDER BY values as peers; use ROWS to step one row at a time.', level: 'hard' },
      { q: 'A cohort has 100 signups but only 40 of them ever return. For retention you should divide the returners by…', options: ['40', '100, the cohort size', 'The number of active days', 'The number of cohorts'], answer: 1, why: 'The denominator is everyone who signed up, which needs a LEFT JOIN so non-returners still count.', level: 'hard' },
      { q: 'Why can `LAG(revenue, 12)` give a wrong year-over-year change on a monthly table?', options: ['LAG cannot take an offset above 1', 'With missing months, 12 rows back is not last year', 'LAG ignores the ORDER BY when given an offset', 'It returns NULL for every row of a year'], answer: 1, why: 'Row offsets assume no gaps; join on the shifted date instead.', level: 'hard' },
      { q: 'Which function numbers the rows of a partition 1, 2, 3 with no shared numbers?', options: ['ROW_NUMBER()', 'RANK()', 'DENSE_RANK()', 'COUNT()'], answer: 0, why: 'RANK and DENSE_RANK give tied rows the same number.', level: 'easy' },
      { q: 'What does LEAD(x) return?', options: ['The value in the previous row', 'The value of x in the next row of the window', 'The largest value', 'The first value'], answer: 1, why: 'LAG looks back, LEAD looks forward.', level: 'easy' },
      { q: 'Which keyword turns an aggregate such as SUM into a window function?', options: ['GROUP BY', 'HAVING', 'OVER', 'WITH'], answer: 2, why: 'SUM(x) OVER (...) keeps every row and adds the result as a column.', level: 'easy' },
      { q: 'What does `AVG(steps) OVER (PARTITION BY user_id)` give?', options: ['One row per user with the average', 'The overall average on a single row', 'A running average for each user', 'Each row with its user’s average, same row count'], answer: 3, why: 'A window keeps the grain; GROUP BY would collapse it.', level: 'easy' },
      { q: 'NTILE(4) OVER (ORDER BY spend) splits the rows into…', options: ['Four groups of nearly equal size', 'Groups of four rows each', 'Four rows', 'The top 4%'], answer: 0, why: 'It assigns quartile numbers 1 to 4.', level: 'easy' },
      { q: 'Where can you NOT filter on a window function result in the same query level?', options: ['In an outer query', 'In WHERE', 'In a CTE that is queried later', 'In a subquery in FROM'], answer: 1, why: 'Windows are computed after WHERE, so wrap the query and filter outside.', level: 'easy' },
      { q: 'What does `SUM(revenue) OVER ()` return on each row?', options: ['The running total', 'The row’s own revenue', 'The grand total of all rows', 'NULL'], answer: 2, why: 'An empty OVER means one window containing every row.', level: 'medium' },
      { q: 'What does `100.0 * revenue / SUM(revenue) OVER (PARTITION BY category)` compute?', options: ['The category total', 'The running share', 'The rank within the category', 'Each product’s percentage share of its category'], answer: 3, why: 'The window sum is the category total placed on every row.', level: 'medium' },
      { q: 'What does `FIRST_VALUE(price) OVER (PARTITION BY item ORDER BY day)` give?', options: ['The earliest price of each item, on every row', 'The highest price', 'The latest price', 'The price on the previous day'], answer: 0, why: 'The frame always includes the first row, so FIRST_VALUE works with the default frame.', level: 'medium' },
      { q: 'On a daily table with no missing days, `LAG(steps, 7) OVER (PARTITION BY user_id ORDER BY day)` gives…', options: ['The average of the last 7 days', 'The steps on the same weekday one week earlier', 'The steps 7 rows later', 'The 7th day of each month'], answer: 1, why: 'With missing days the 7th row back is no longer exactly one week earlier.', level: 'medium' },
      { q: 'On daily data, `ROWS BETWEEN 6 PRECEDING AND CURRENT ROW` covers…', options: ['6 rows', 'The whole partition', 'Up to 7 rows', 'The next 6 rows'], answer: 2, why: '6 earlier rows plus the current one make a 7-day window.', level: 'medium' },
      { q: 'What does `COUNT(*) OVER (PARTITION BY team)` add to a table of team matches?', options: ['A running count of the team’s matches', 'The number of teams in the table', 'A row number within each team', 'The team’s match count, on each of its rows'], answer: 3, why: 'Without ORDER BY the frame is the whole partition.', level: 'medium' },
      { q: 'Steps on days 1 to 3 are 4000, NULL and 8000. What is `AVG(steps) OVER (ORDER BY day ROWS BETWEEN 2 PRECEDING AND CURRENT ROW)` on day 3?', options: ['6000', '4000', 'NULL', 'About 4000, dividing by 3'], answer: 0, why: 'AVG skips the NULL, so it is (4000 + 8000) / 2.', level: 'hard' },
      { q: '`LAST_VALUE(x) OVER (PARTITION BY g ORDER BY d)` returns the current row’s value instead of the last value of the group. Why?', options: ['LAST_VALUE ignores the ORDER BY in SQLite', 'The default frame ends at the current row; widen it', 'PARTITION BY must be removed for it to work', 'ORDER BY must be descending for LAST_VALUE'], answer: 1, why: 'With ORDER BY, the frame stops at the current row unless you widen it.', level: 'hard' },
      { q: 'You pick each user’s latest record with `ROW_NUMBER() OVER (PARTITION BY user_id ORDER BY day DESC)` and two rows share a day. What is the risk?', options: ['Both rows get number 1 and both are kept', 'The query fails on duplicate order keys', 'The winner is arbitrary; add a tie-break column', 'The later id always wins, so it is safe'], answer: 2, why: 'ROW_NUMBER always gives distinct numbers, but the order among ties is not defined.', level: 'hard' },
      { q: '`RANK() = 1` per league returns two top scorers in one league. Is that a bug?', options: ['Yes, since RANK never repeats a number', 'Yes, since PARTITION BY must be missing', 'No, but DENSE_RANK would return one row', 'Not if ties should show; else use ROW_NUMBER'], answer: 3, why: 'RANK gives tied rows the same rank, and DENSE_RANK would too.', level: 'hard' },
      { q: 'Running totals partitioned by user: user A has days 1 and 2 with 5 and 7; user B has day 1 with 3. What is the total on B’s row?', options: ['3', '8', '15', '12'], answer: 0, why: 'Each partition starts its running total from zero.', level: 'hard' },
      { q: 'On a monthly table, `LAG(rev) OVER (PARTITION BY strftime(\'%m\', month) ORDER BY month)` compares each month with…', options: ['The previous month in the table', 'The same month in an earlier year', 'The first month of the same year', 'The same month, 12 rows earlier'], answer: 1, why: 'Partitioning by month number lines up Januaries with Januaries, as long as no year is missing.', level: 'hard' }
    ],
    interview: [
      { q: 'Explain ROW_NUMBER, RANK and DENSE_RANK and when each is the right choice.', level: 'easy', points: [['ROW_NUMBER gives unique numbers and breaks ties arbitrarily', ['unique', 'row_number', 'arbitrar']], ['RANK gives ties the same place and leaves gaps', ['gap', 'skip', 'rank']], ['DENSE_RANK gives ties the same place without gaps', ['dense', 'no gap', 'without gap']], ['Pick by the business rule: one row, or all ties', ['tie', 'business', 'rule']]], model: 'All three number rows inside a partition by an ordering. ROW_NUMBER gives every row a unique number, so ties are split arbitrarily unless I add a tie-break column. RANK gives tied rows the same place and then skips, so values 100, 100, 90 get 1, 1, 3. DENSE_RANK also shares places but does not skip, giving 1, 1, 2. I choose by the business rule: ROW_NUMBER when I need exactly one row, such as the latest record, DENSE_RANK for the second-highest salary, and RANK for a leaderboard where ties share a place.' },
      { q: 'How would you return the top 3 products by revenue in each category?', level: 'medium', points: [['Aggregate revenue per product first', ['aggregate', 'sum', 'group by']], ['Rank within each category using a window with PARTITION BY', ['partition', 'rank', 'row_number']], ['Filter on the rank in an outer query or CTE', ['outer', 'cte', 'subquery', 'wrap']], ['Decide how to treat ties and add a tie-break', ['tie', 'break']]], model: 'First I aggregate to one row per product and category with SUM of revenue. Then in a CTE I rank products inside each category with a window function, partitioned by category and ordered by revenue descending. Because window functions cannot be filtered in the same SELECT, an outer query keeps rows where the rank is at most three. I ask whether ties should all be included: RANK keeps everyone tied, ROW_NUMBER with a tie-break such as the product id returns exactly three. I would also check a category with fewer than three products behaves sensibly.' },
      { q: 'You have a raw event log with user ids and timestamps. How do you turn it into sessions?', level: 'medium', points: [['Order each user events by time with a window partitioned by user', ['partition', 'order', 'lag']], ['Compute the gap to the previous event with LAG', ['lag', 'gap', 'previous']], ['Flag a new session when the gap exceeds the timeout', ['flag', 'timeout', 'threshold', '30']], ['Running sum of flags gives the session number', ['running', 'cumulative', 'sum']]], model: 'I partition by user and order by timestamp, then use LAG to get the previous event time. A new session starts when there is no previous event or the gap is longer than the timeout, say thirty minutes, so I create a flag of one for those rows and zero otherwise. A running SUM of that flag per user gives every event a session number. Then I group by user and session number to get start, end and event count. I check the boundary, a gap of exactly the timeout, and duplicate timestamps.' },
      { q: 'Design a query for month-one retention by signup cohort. What traps do you watch for?', level: 'hard', points: [['Cohort is the signup month and cohort size is the denominator', ['cohort', 'denominator', 'size']], ['LEFT JOIN activity in the following calendar month so empty cohorts survive', ['left join', 'empty', 'zero']], ['COUNT DISTINCT users because activity has many rows', ['distinct', 'duplicate', 'many rows']], ['Date arithmetic across year ends, and exclude the signup month itself', ['year', 'december', 'boundary', 'signup month', 'strftime']]], model: 'I assign every user to a cohort by signup month and use the number of users in that cohort as the denominator. Then I LEFT JOIN their activity restricted to the calendar month after signup, so cohorts where nobody returned still show zero instead of vanishing. Activity has many rows per user, so I count distinct users, otherwise heavy users inflate retention. I compute the next month with date functions so December rolls into January correctly, and I make sure activity in the signup month itself does not count. Finally I sanity check that retention never exceeds a hundred percent.' },
      { q: 'What is a window function, and how is it different from GROUP BY?', level: 'easy', points: [['A window function computes over a set of related rows but keeps every row', ['window', 'keeps', 'every row', 'related rows']], ['GROUP BY collapses rows into one per group', ['group by', 'collapse', 'one row per']], ['OVER defines the window with PARTITION BY and ORDER BY', ['over', 'partition by', 'order by']], ['Example: each order next to its customer’s total or a running total', ['example', 'running', 'total', 'next to']]], model: 'A window function computes a value over a set of rows related to the current row, but unlike GROUP BY it does not collapse them: every input row stays in the result with an extra column. The OVER clause defines the window: PARTITION BY splits rows into groups and ORDER BY orders them inside each group. For example, SUM of amount over the partition by customer puts each customer’s total next to every one of their orders, and adding ORDER BY date turns it into a running total. GROUP BY would give one row per customer instead.' },
      { q: 'How do you compute a running total and a 7-day moving average in SQL?', level: 'easy', points: [['Running total: SUM OVER ORDER BY date', ['sum', 'over', 'order by', 'running']], ['Moving average: AVG with a frame of the current row and 6 preceding', ['avg', '6 preceding', 'rows between', 'frame']], ['Partition by entity if there are several series', ['partition by', 'per', 'series', 'store']], ['Missing days break row-based frames: fill the calendar first or use a range frame', ['missing day', 'gap', 'calendar', 'range']]], model: 'A running total is SUM of the amount over ORDER BY date, partitioned by the entity if there are several series, such as one per store. A 7-day moving average is AVG over ORDER BY date with a frame of ROWS BETWEEN 6 PRECEDING AND CURRENT ROW. The trap is missing days: a row-based frame counts seven rows, not seven days, so if a day has no sales the window silently stretches further back. I first join to a calendar table to create every day, with zero sales where needed, or use a range-based frame where the engine supports it.' },
      { q: 'How do you compare each row with the previous one, for example month-on-month growth?', level: 'medium', points: [['LAG returns the previous row’s value in the window order; LEAD the next', ['lag', 'lead', 'previous']], ['Partition and order correctly, for example by product and month', ['partition', 'order by', 'month']], ['Growth = (current − previous) / previous, guarding division by zero and NULL for the first row', ['divide', 'zero', 'nullif', 'first row', 'null']], ['Aggregate to the month first, and fill missing months', ['aggregate first', 'missing month', 'calendar', 'gap']]], model: 'I first aggregate to one row per month, and per product if needed. Then LAG of revenue over the partition by product ordered by month gives last month’s value on each row, and growth is the difference divided by the previous value, wrapped in NULLIF to avoid dividing by zero. The first month has no previous value, so growth is NULL, which is correct. A missing month is the classic trap: LAG would compare March with January, so I join to a calendar of months first. LEAD works the same way looking forward.' },
      { q: 'Explain frame clauses in window functions: ROWS versus RANGE, and the default frame.', level: 'medium', points: [['The frame is the subset of the partition used for each row’s calculation', ['frame', 'subset', 'each row']], ['ROWS counts physical rows; RANGE uses values of the ORDER BY column, so ties are grouped', ['rows', 'range', 'physical', 'ties', 'peer']], ['With ORDER BY and no frame, the default runs from the start to the current row including ties', ['default', 'unbounded preceding', 'current row', 'peers']], ['This causes surprises in running totals when dates repeat', ['surprise', 'repeat', 'same date', 'tie']]], model: 'Inside a partition, the frame is the set of rows each calculation sees. ROWS BETWEEN counts physical rows, while RANGE uses the values of the ORDER BY column, so rows with equal values, called peers, are treated together. When a window has ORDER BY but no explicit frame, the default is from the start of the partition up to the current row including all its peers. That causes a classic surprise: in a running total where two orders share a date, both rows show the same total including each other. Writing ROWS BETWEEN UNBOUNDED PRECEDING AND CURRENT ROW fixes it when I want row by row.' },
      { q: 'How would you find users who were active on at least 3 consecutive days?', level: 'hard', points: [['Deduplicate to one row per user per day', ['distinct', 'dedup', 'one row per', 'per day']], ['Gaps and islands: date minus ROW_NUMBER is constant within a consecutive run', ['row_number', 'gaps and islands', 'island', 'minus', 'constant']], ['Group by user and that key, and keep groups with count of at least 3', ['group by', 'having', 'count', 'at least 3']], ['Check time zones and how a day is defined', ['time zone', 'day boundary', 'utc', 'local']]], model: 'First I reduce the activity log to one row per user per day, after deciding which time zone defines a day. Then I use the gaps-and-islands trick: number each user’s days with ROW_NUMBER ordered by date, and subtract that number of days from the date. Within a run of consecutive days the result is constant, and it changes after a gap. Grouping by user and that key gives one row per streak, with its length as a count, and HAVING count of at least three keeps the users I want. I test it on a user with a gap and on duplicate events in one day.' },
      { q: 'A dashboard shows daily active users from a large events table and the query is slow and inconsistent. How do you redesign it?', level: 'hard', points: [['Define DAU precisely: which events, which time zone, distinct users', ['define', 'which events', 'time zone', 'distinct']], ['Pre-aggregate into a daily summary table updated incrementally', ['pre-aggregate', 'summary table', 'incremental', 'daily table', 'materiali']], ['Handle late-arriving events by reprocessing recent days', ['late', 'reprocess', 'recent days', 'backfill']], ['Partition or index by date and validate totals against the raw data', ['partition', 'index', 'date', 'validate', 'reconcile']]], model: 'Inconsistency usually means the definition is fuzzy, so I first define daily active users precisely: which events count, which time zone defines the day, and distinct users. Then instead of scanning the raw events on every dashboard load, a scheduled job writes a daily summary table, processing new days incrementally. Events can arrive late, so the job also reprocesses the last few days. The events table is partitioned by date so each run reads only what it needs. Finally I reconcile the summary with a direct count from the raw table for a sample of days, so the dashboard and ad-hoc queries agree.' }
    ]
  }
];
