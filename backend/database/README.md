# Database files

- `schema.sql`: PostgreSQL account tables, constraints and indexes in the private `nova_attire` schema. The backend initializes this schema when connected to PostgreSQL.
- `data/accounts.sqlite`: Existing local development accounts. This directory is private, ignored by Git, and preserved during the project reorganization. SQLite sidecar files must stay alongside the database.

Hosted PostgreSQL data lives in Supabase. Only schema/source files belong in Git. Existing SQLite accounts are not automatically imported into Supabase; preserve this local database until any needed migration is complete.
