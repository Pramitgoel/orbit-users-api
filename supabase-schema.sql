CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  auth_user_id UUID UNIQUE,
  first_name TEXT NOT NULL,
  last_name TEXT NOT NULL,
  email TEXT UNIQUE NOT NULL,
  bio TEXT NOT NULL,
  major TEXT NOT NULL,
  graduation_year TEXT NOT NULL,
  profile_picture_url TEXT,
  availability TEXT,
  interests TEXT[] NOT NULL DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);
ALTER TABLE users ADD COLUMN IF NOT EXISTS availability TEXT;
ALTER TABLE users ADD COLUMN IF NOT EXISTS auth_user_id UUID UNIQUE;
ALTER TABLE users ADD COLUMN IF NOT EXISTS interests TEXT[] NOT NULL DEFAULT '{}';
CREATE TABLE IF NOT EXISTS user_profiles (
  id INTEGER PRIMARY KEY REFERENCES users(id) ON DELETE CASCADE,
  date_of_birth DATE,
  profile_bio TEXT
);
INSERT INTO users (first_name, last_name, email, bio, major, graduation_year, profile_picture_url, availability)
VALUES
  ('Maya', 'Chen', 'maya@example.com', 'Always up for a lakefill walk, a new cafe, or a playlist swap.', 'Economics + Data Science', '2029', NULL, 'Free after class'),
  ('Jordan', 'Lee', 'jordan@example.com', 'Building side projects and looking for a gym buddy and good coffee.', 'Computer Science', '2027', NULL, 'Evenings'),
  ('Nora', 'Patel', 'nora@example.com', 'I like playlists with a strong narrative arc, pickup volleyball, and bakeries.', 'Psychology', '2028', NULL, 'Weekends')
ON CONFLICT (email) DO NOTHING;
UPDATE users SET availability = 'Free after class' WHERE email = 'maya@example.com';
UPDATE users SET availability = 'Evenings' WHERE email = 'jordan@example.com';
UPDATE users SET availability = 'Weekends' WHERE email = 'nora@example.com';
INSERT INTO user_profiles (id, date_of_birth, profile_bio)
SELECT id, NULL, bio
FROM users
WHERE email IN ('maya@example.com', 'jordan@example.com', 'nora@example.com')
ON CONFLICT (id) DO NOTHING;
ALTER TABLE user_profiles ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "Signed in users can read profiles" ON user_profiles;
CREATE POLICY "Signed in users can read profiles"
  ON user_profiles
  FOR SELECT
  TO authenticated
  USING (true);
