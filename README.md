# Orbit Users API

This is the backend for my Orbit project. Orbit is a social connections website where Northwestern students can create profiles and find other students with similar interests.

The backend uses Node, Express, PostgreSQL, and Supabase. The API routes use Supabase to read and change the user data.

## What the API does

The API stores student profiles and lets the frontend do the following:

- See all user profiles
- View one profile
- Create a profile
- Edit a profile
- Delete a profile
- Load users together with their extra profile information
- Require users to log in before viewing the directory

## How I built it

For the first version, I used Express and PostgreSQL to create the basic users API. The database stores information such as a user's name, email, major, graduation year, bio, and profile picture URL.

For the Supabase part, I added a separate `user_profiles` table. This table is connected to the `users` table using the user's ID. The `GET /users/profiles` route uses Supabase to get information from both tables together.

I also added Supabase authentication. The frontend lets someone create an account or log in. The backend checks the login token before returning the full directory.

## Main routes

```text
GET     /users
GET     /users/:id
POST    /users
PUT     /users/:id
DELETE  /users/:id
GET     /users/profiles
```

The `/users/profiles` route requires a logged-in Supabase user.

## How to run the API locally

First, install the packages:

```bash
npm install
```

Copy the example environment file:

```bash
cp .env.example .env
```

Then add the database and Supabase values to `.env`.

The `.env` file should contain values similar to:

```env
PORT=3000
DATABASE_URL=your-postgresql-connection-string
DATABASE_SSL=false
SUPABASE_URL=your-supabase-project-url
SUPABASE_SERVICE_ROLE_KEY=your-supabase-secret-key
```

For a hosted database, `DATABASE_SSL` may need to be set to `true`. The secret key should only be used in the backend. It should not be added to the React frontend or committed to GitHub.

The `supabase-schema.sql` file creates the `users` and `user_profiles` tables and adds a few sample users. Run it in the Supabase SQL Editor before starting the API.

If you also want to create the same basic `users` table in a local PostgreSQL database, run:

```bash
npm run setup-db
```

The local setup command is mainly useful for checking the original PostgreSQL setup. The running API uses the Supabase project values in `.env`.

Start the backend with:

```bash
npm run dev
```

The API will run at:

```text
http://localhost:3000
```

## Connecting the frontend

The React frontend is in a separate repository. It uses the backend API at:

```text
http://localhost:3000/users
```

The frontend also needs its own `.env` file with the Supabase project URL and the public publishable key.

## What I learned

These assignments helped me understand how a frontend and backend communicate with each other. Since I have had some experience with backend software engineering in the past, learning more about the frontend was exciting and interesting.

The Supabase work also helped me understand how tables can be connected together and how authentication can be used to protect an API route.

## Challenges

One challenge was getting the local PostgreSQL database and the Supabase project set up correctly. I also had to make sure that the frontend used the public Supabase key while the backend kept the secret key private.

Another issue was making sure that the Supabase login token was included when the frontend requested the protected profiles route. I tested this by logging in through the frontend and checking that the profiles appeared after login.

## Assignments 5–7

The work for Assignments 5–7 is kept in this repository and in the connected React frontend repository.

Assignment 5 added the basic PostgreSQL and Express API.

Assignment 6 added Supabase, the `user_profiles` table, the joined profiles route, and authentication.

Assignment 7 was used to check the final API and frontend integration and to keep the completed work together in the main branches.
