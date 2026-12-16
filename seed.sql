INSERT INTO users (first_name, last_name, email, bio, major, graduation_year, profile_picture_url, availability)
VALUES
  ('Maya', 'Chen', 'maya@example.com', 'Always up for a lakefill walk, a new cafe, or a playlist swap.', 'Economics + Data Science', '2029', NULL, 'Free after class'),
  ('Jordan', 'Lee', 'jordan@example.com', 'Building side projects and looking for a gym buddy and good coffee.', 'Computer Science', '2027', NULL, 'Evenings'),
  ('Nora', 'Patel', 'nora@example.com', 'I like playlists with a strong narrative arc, pickup volleyball, and bakeries.', 'Psychology', '2028', NULL, 'Weekends')
ON CONFLICT (email) DO NOTHING;

UPDATE users SET availability = 'Free after class' WHERE email = 'maya@example.com';
UPDATE users SET availability = 'Evenings' WHERE email = 'jordan@example.com';
UPDATE users SET availability = 'Weekends' WHERE email = 'nora@example.com';
