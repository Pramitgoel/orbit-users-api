require('dotenv').config()

const express = require('express')
const cors = require('cors')
const pool = require('./db')
const supabase = require('./supabase')

const app = express()
const port = process.env.PORT || 3000

app.use(cors())
app.use(express.json())

function formatUser(row) {
  return {
    id: row.id,
    firstName: row.first_name,
    lastName: row.last_name,
    email: row.email,
    bio: row.bio,
    major: row.major,
    graduationYear: row.graduation_year,
    profilePicture: row.profile_picture_url,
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
  const { data, error } = await supabase
    .from('users')
    .select(`
      id,
      first_name,
      last_name,
      email,
      bio,
      major,
      graduation_year,
      profile_picture_url,
      user_profiles (
        date_of_birth,
        profile_bio
      )
    `)
    .order('id')

  if (error) {
    console.error('Could not get joined profiles:', error.message)
    return res.status(500).json({ error: 'Could not get joined profiles.' })
  }

  const profiles = data.map((user) => {
    const extraProfile = user.user_profiles?.[0] || {}

    return {
      id: user.id,
      firstName: user.first_name,
      lastName: user.last_name,
      email: user.email,
      bio: user.bio,
      major: user.major,
      graduationYear: user.graduation_year,
      profilePicture: user.profile_picture_url,
      profileBio: extraProfile.profile_bio || '',
      dateOfBirth: extraProfile.date_of_birth || '',
    }
  })

  res.json(profiles)
})

app.get('/users', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users ORDER BY id')
    res.json(result.rows.map(formatUser))
  } catch (error) {
    console.error('Could not get users:', error.message)
    res.status(500).json({ error: 'Could not get users.' })
  }
})

app.get('/users/:id', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM users WHERE id = $1', [req.params.id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' })
    }

    res.json(formatUser(result.rows[0]))
  } catch (error) {
    console.error('Could not get this user:', error.message)
    res.status(500).json({ error: 'Could not get this user.' })
  }
})

app.post('/users', async (req, res) => {
  const { firstName, lastName, email, bio, major, graduationYear, profilePictureUrl } = req.body

  if (!firstName || !lastName || !email || !bio || !major || !graduationYear) {
    return res.status(400).json({ error: 'Please include all required user fields.' })
  }

  try {
    const result = await pool.query(
      `INSERT INTO users
        (first_name, last_name, email, bio, major, graduation_year, profile_picture_url)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [firstName, lastName, email, bio, major, graduationYear, profilePictureUrl || null],
    )

    res.status(201).json(formatUser(result.rows[0]))
  } catch (error) {
    console.error('Could not create user:', error.message)
    res.status(500).json({ error: 'Could not create user.' })
  }
})

app.put('/users/:id', async (req, res) => {
  const { firstName, lastName, email, bio, major, graduationYear, profilePictureUrl } = req.body

  try {
    const result = await pool.query(
      `UPDATE users
       SET first_name = $1,
           last_name = $2,
           email = $3,
           bio = $4,
           major = $5,
           graduation_year = $6,
           profile_picture_url = $7
       WHERE id = $8
       RETURNING *`,
      [firstName, lastName, email, bio, major, graduationYear, profilePictureUrl || null, req.params.id],
    )

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' })
    }

    res.json(formatUser(result.rows[0]))
  } catch (error) {
    console.error('Could not update user:', error.message)
    res.status(500).json({ error: 'Could not update user.' })
  }
})

app.delete('/users/:id', async (req, res) => {
  try {
    const result = await pool.query('DELETE FROM users WHERE id = $1 RETURNING id', [req.params.id])

    if (result.rows.length === 0) {
      return res.status(404).json({ error: 'User not found.' })
    }

    res.status(204).send()
  } catch (error) {
    console.error('Could not delete user:', error.message)
    res.status(500).json({ error: 'Could not delete user.' })
  }
})

app.use((req, res) => {
  res.status(404).json({ error: 'Route not found.' })
})

app.listen(port, () => {
  console.log(`Orbit users API listening on port ${port}`)
})
