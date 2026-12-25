require('dotenv').config()
const express = require('express')
const cors = require('cors')
const supabase = require('./supabase')
const app = express()
const port = process.env.PORT || 3000
app.use(cors())
app.use(express.json())
function formatUser(row) {
  return {
    id: row.id,
    authUserId: row.auth_user_id || null,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    bio: row.bio,
    major: row.major,
    graduationYear: row.graduation_year,
    profilePicture: row.profile_picture_url,
    availability: row.availability,
    interests: row.interests || [],
    created_at: row.created_at,
  }
}
async function requireLogin(req, res, next) {
  const authHeader = req.headers.authorization || ''
  const token = authHeader.replace('Bearer ', '')
  if (!token) {
    return res.status(401).json({ error: 'Please log in first.' })
  }
  const { data, error } = await supabase.auth.getUser(token)
  if (error || !data.user) {
    return res.status(401).json({ error: 'Your login is not valid.' })
  }
  req.loggedInUser = data.user
  next()
}
app.get('/', (req, res) => {
  res.json({ message: 'Orbit users API is running.' })
})
app.get('/users/profiles', requireLogin, async (req, res) => {
  const { data: users, error: usersError } = await supabase
    .from('users')
    .select(`
      id,
      auth_user_id,
      first_name,
      last_name,
      email,
      bio,
      major,
      graduation_year,
      profile_picture_url,
      availability,
      interests
    `)
    .order('id')
  if (usersError) {
    console.error('Could not get users for profiles:', usersError.message)
    return res.status(500).json({ error: 'Could not get joined profiles.' })
  }
  const userIds = users.map((user) => user.id)
  const { data: extras, error: extrasError } = userIds.length
    ? await supabase
      .from('user_profiles')
      .select('id, date_of_birth, profile_bio')
      .in('id', userIds)
    : { data: [], error: null }
  if (extrasError) {
    console.error('Could not get extra profiles:', extrasError.message)
    return res.status(500).json({ error: 'Could not get joined profiles.' })
  }
  const extraById = new Map(extras.map((extra) => [extra.id, extra]))
  const profiles = users.map((user) => {
    const extraProfile = extraById.get(user.id) || {}
    return {
      id: user.id,
      authUserId: user.auth_user_id || null,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      bio: user.bio,
      major: user.major,
      graduationYear: user.graduation_year,
      profilePicture: user.profile_picture_url,
      availability: user.availability,
      interests: user.interests || [],
      profileBio: extraProfile.profile_bio || '',
      dateOfBirth: extraProfile.date_of_birth || '',
    }
  })
  res.json(profiles)
})
app.get('/users', async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .order('id')
  if (error) {
    console.error('Could not get users:', error.message)
    return res.status(500).json({ error: 'Could not get users.' })
  }
  res.json(data.map(formatUser))
})
app.get('/users/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .select('*')
    .eq('id', req.params.id)
    .maybeSingle()
  if (error) {
    console.error('Could not get this user:', error.message)
    return res.status(500).json({ error: 'Could not get this user.' })
  }
  if (!data) {
    return res.status(404).json({ error: 'User not found.' })
  }
  res.json(formatUser(data))
})
app.post('/users', requireLogin, async (req, res) => {
  const { firstName, lastName, email, bio, major, graduationYear, profilePictureUrl, availability, interests } = req.body
  if (!firstName || !lastName || !email || !bio || !major || !graduationYear) {
    return res.status(400).json({ error: 'Please include all required user fields.' })
  }
  const { data: ownedProfile, error: ownedProfileError } = await supabase
    .from('users')
    .select('id')
    .eq('auth_user_id', req.loggedInUser.id)
    .maybeSingle()
  if (ownedProfileError) {
    console.error('Could not check profile ownership:', ownedProfileError.message)
    return res.status(500).json({ error: 'Could not check whether you already have a profile.' })
  }
  if (ownedProfile) {
    return res.status(409).json({ error: 'You already have a profile. Edit your existing profile instead.' })
  }
  const { data: emailProfile, error: emailProfileError } = await supabase
    .from('users')
    .select('id')
    .eq('email', req.loggedInUser.email)
    .maybeSingle()
  if (emailProfileError) {
    console.error('Could not check account email:', emailProfileError.message)
    return res.status(500).json({ error: 'Could not check whether you already have a profile.' })
  }
  if (emailProfile) {
    return res.status(409).json({ error: 'You already have a profile. Edit your existing profile instead.' })
  }
  const { data, error } = await supabase
    .from('users')
    .insert({
      auth_user_id: req.loggedInUser.id,
      first_name: firstName,
      last_name: lastName,
      email: req.loggedInUser.email,
      bio,
      major,
      graduation_year: graduationYear,
      profile_picture_url: profilePictureUrl || null,
      availability: availability || null,
      interests: Array.isArray(interests) ? interests : [],
    })
    .select()
    .single()
  if (error) {
    console.error('Could not create user:', error.message)
    if (error.code === '23505') {
      return res.status(409).json({ error: 'A profile with this email already exists.' })
    }
    return res.status(500).json({ error: error.message || 'Could not create user.' })
  }
  res.status(201).json(formatUser(data))
})
app.put('/users/:id', requireLogin, async (req, res) => {
  const { firstName, lastName, email, bio, major, graduationYear, profilePictureUrl, availability, interests } = req.body
  const { data, error } = await supabase
    .from('users')
    .update({
      first_name: firstName,
      last_name: lastName,
      email,
      bio,
      major,
      graduation_year: graduationYear,
      profile_picture_url: profilePictureUrl || null,
      availability: availability || null,
      interests: Array.isArray(interests) ? interests : [],
    })
    .eq('id', req.params.id)
    .select()
    .maybeSingle()
  if (error) {
    console.error('Could not update user:', error.message)
    return res.status(500).json({ error: error.message || 'Could not update user.' })
  }
  if (!data) {
    return res.status(404).json({ error: 'User not found.' })
  }
  res.json(formatUser(data))
})
app.delete('/users/:id', async (req, res) => {
  const { data, error } = await supabase
    .from('users')
    .delete()
    .eq('id', req.params.id)
    .select('id')
    .maybeSingle()
  if (error) {
    console.error('Could not delete user:', error.message)
    return res.status(500).json({ error: 'Could not delete user.' })
  }
  if (!data) {
    return res.status(404).json({ error: 'User not found.' })
  }
  res.status(204).send()
})
app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})
app.listen(port, '0.0.0.0', () => {
  console.log(`Orbit users API listening on port ${port}`)
})
