Fix the SQL query below. Reply with the corrected query only, in one fenced code block.

```sql
select customer_id, sum(total_cents) as revenue
from orders
where created_at > now() - 7
group by customer_id;
```

The query fails with: operator does not exist: timestamp with time zone - integer
