#!/usr/bin/env node
/**
 * Migration runner for Musician Finder
 *
 * Usage:
 *   DB_PASSWORD=<your-db-password> node scripts/migrate.js
 *
 * The DB password is separate from your Supabase API keys.
 * Find it at: Supabase Dashboard → Settings → Database → Connection string
 * (the password field in: postgresql://postgres:[PASSWORD]@db.xxx.supabase.co:5432/postgres)
 */

const { Client } = require('pg')
const fs = require('fs')
const path = require('path')

const PROJECT_REF = 'piluhsqfuyixfznwwjvw'
const DB_PASSWORD = process.env.DB_PASSWORD

if (!DB_PASSWORD) {
  console.error('❌  DB_PASSWORD environment variable is required')
  console.error('   Find it at: Supabase Dashboard → Settings → Database → Connection string')
  console.error('   Run: DB_PASSWORD=your-password node scripts/migrate.js')
  process.exit(1)
}

const connectionString = `postgresql://postgres.${PROJECT_REF}:${DB_PASSWORD}@aws-0-ap-south-1.pooler.supabase.com:5432/postgres`

async function main() {
  console.log('🔌  Connecting to Supabase database...')

  const client = new Client({ connectionString, ssl: { rejectUnauthorized: false } })

  try {
    await client.connect()
    console.log('✅  Connected')

    const sqlPath = path.join(__dirname, '../supabase/migrations/20240001_initial_schema.sql')
    const sql = fs.readFileSync(sqlPath, 'utf8')

    console.log('🚀  Running migration...')
    await client.query(sql)
    console.log('✅  Migration complete — all 11 tables created')

    // Verify tables
    const { rows } = await client.query(`
      SELECT table_name FROM information_schema.tables
      WHERE table_schema = 'public'
      ORDER BY table_name
    `)
    console.log('📋  Tables:', rows.map(r => r.table_name).join(', '))
  } catch (err) {
    if (err.message?.includes('already exists')) {
      console.log('ℹ️   Some objects already exist — migration may have partially run before.')
      console.log('   Run the SQL manually in the Supabase SQL Editor to see details.')
    } else {
      console.error('❌  Migration failed:', err.message)
    }
  } finally {
    await client.end()
  }
}

main()
