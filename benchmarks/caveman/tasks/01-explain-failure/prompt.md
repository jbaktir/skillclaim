Explain this failure and the fix in a few sentences.

Command: psql -f src/queries/report.sql
Error: ERROR 42P01: relation "order_items_archive" does not exist
File: src/queries/report.sql
The query joins orders and order_items_archive on order_id. The archive table is created by migrations/0007_archive.sql, which was never applied to this database.
