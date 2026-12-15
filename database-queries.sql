-- Run schema.sql first, then use these queries to check the database.
SELECT column_name, data_type
FROM information_schema.columns
WHERE table_name = 'users'
ORDER BY ordinal_position;

SELECT * FROM users ORDER BY id;
