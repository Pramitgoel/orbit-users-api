# Orbit Users API

This is the backend for Orbit, a small Northwestern social-connection project for the DISC workshop series. It uses Node, Express, and PostgreSQL to store and return user profiles.

## What it does

- Connects to a PostgreSQL database using a connection string in `.env`.
- Returns all users from `GET /users`.
- Returns one user from `GET /users/:id`.
- Creates users with `POST /users`.
- Updates users with `PUT /users/:id`.
- Deletes users with `DELETE /users/:id`.

## Run it locally

1. Install dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env` and add your PostgreSQL connection string.

3. Set up the table and sample users automatically:

   ```bash
   npm run setup-db
   ```

4. In Supabase, run `supabase-schema.sql` to create the connected `user_profiles` table and its read policy. Add `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` to `.env`.

5. Optional: run `seed.sql` to add a few test profiles.

6. Start the server:

   ```bash
   npm run dev
   ```

The API runs at `http://localhost:3000` by default. The frontend uses `http://localhost:3000/users` for the directory.

To verify the database, run the queries in `database-queries.sql`. The first query shows the table columns and the second shows the stored users.

The protected `GET /users/profiles` endpoint uses Supabase to join `users` and `user_profiles`. It needs a Supabase login token in the request's `Authorization` header.

## Assignments 5–7

The API work for Assignments 5–7 is kept in this repository. Assignment 5 added the PostgreSQL users API and the create, update, and delete routes. Assignment 6 added the Supabase `user_profiles` table, the joined profiles route, and login protection. Assignment 7 is the final integration check for the API and frontend working together through the same public repositories.

The main challenge was keeping database values in the backend `.env` file while allowing the React app to use only the public Supabase key. The secret key stays in the backend and is never placed in the frontend files.

## Notes

Database passwords are kept in `.env`, which is ignored by Git. The values in `.env.example` are only placeholders.
