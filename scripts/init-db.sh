#!/bin/bash
set -e

# First session: Create user and database in the default postgres database
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$POSTGRES_DB" <<-EOSQL
    CREATE USER $INK_DB_USER WITH PASSWORD '$INK_DB_PASSWORD';
    CREATE DATABASE $INK_DB;
    GRANT ALL PRIVILEGES ON DATABASE $INK_DB TO $INK_DB_USER;
    ALTER USER $INK_DB_USER CREATEDB;
EOSQL

# Second session: Connect to the newly created database to set table/sequence permissions
# This is required because table/sequence grants must be executed within the target database
psql -v ON_ERROR_STOP=1 --username "$POSTGRES_USER" --dbname "$INK_DB" <<-EOSQL
    GRANT ALL PRIVILEGES ON ALL TABLES IN SCHEMA public TO $INK_DB_USER;
    GRANT ALL PRIVILEGES ON ALL SEQUENCES IN SCHEMA public TO $INK_DB_USER;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON TABLES TO $INK_DB_USER;
    ALTER DEFAULT PRIVILEGES IN SCHEMA public GRANT ALL ON SEQUENCES TO $INK_DB_USER;
EOSQL

