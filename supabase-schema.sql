CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  bio TEXT NOT NULL,
  major TEXT NOT NULL,
  graduation_year TEXT NOT NULL,
  profile_picture_url TEXT,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE TABLE IF NOT EXISTS user_profiles (
  id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  profile_bio TEXT
);

INSERT INTO users (first_name, last_name, email, bio, major, graduation_year, profile_picture_url)
VALUES
  ('Maya', 'Chen', 'maya@example.com', 'Always up for a lakefill walk, a new cafe, or a playlist swap.', 'Economics + Data Science', '2029', NULL),
  ('Jordan', 'Lee', 'jordan@example.com', 'Building side projects and looking for a gym buddy and good coffee.', 'Computer Science', '2027', NULL),
  ('Nora', 'Patel', 'nora@example.com', 'I like playlists with a strong narrative arc, pickup volleyball, and bakeries.', 'Psychology', '2028', NULL)
ON CONFLICT (email) DO NOTHING;

INSERT INTO user_profiles (id, date_of_birth, profile_bio)
SELECT id, NULL, bio
FROM users
WHERE email IN ('maya@example.com', 'jordan@example.com', 'nora@example.com')
ON CONFLICT (id) DO NOTHING;

ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Signed in users can read profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (true);
