const { Pool } = require('pg');
const pool = new Pool({
  connectionString: 'postgresql://postgres:ShelfWise@2002@db.rsxwbrnvahfmpsqdbfvt.supabase.co:5432/postgres'
});
pool.query('SELECT current_database(), current_schema();')
  .then(res => {
    console.log('Connected to database:', res.rows[0]);
    pool.end();
  })
  .catch(err => console.error('Connection error:', err));
