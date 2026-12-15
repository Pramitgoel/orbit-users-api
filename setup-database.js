require('dotenv').config()

const fs = require('fs')
const path = require('path')
const pool = require('./db')

async function setUpDatabase() {
  const schema = fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8')
  const seedData = fs.readFileSync(path.join(__dirname, 'seed.sql'), 'utf8')

  await pool.query(schema)
  await pool.query(seedData)
  console.log('The users table and sample users are ready.')
  await pool.end()
}

setUpDatabase().catch(async (error) => {
  console.error('Could not set up the database:', error.message)
  await pool.end()
  process.exit(1)
})
