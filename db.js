const { Pool } = require('pg');

const pool = new Pool({
    user: 'postgres',
    host: 'localhost',
    database: 'sistema_afore',
    password: 'P4nt0nfl0',
    port: 5432,
});

module.exports = pool;