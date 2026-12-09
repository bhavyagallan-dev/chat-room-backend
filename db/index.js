// Picks the database from DB_PROVIDER in .env.
// Both stores have the same functions, so the rest of the app
// does not know or care which database is being used.

const REQUIRED_ENV = {
  mongodb: ['MONGO_URI'],
  supabase: ['SUPABASE_URL', 'SUPABASE_SECRET_KEY'],
};

const provider = process.env.DB_PROVIDER;

if (!REQUIRED_ENV[provider]) {
  throw new Error(`DB_PROVIDER must be "mongodb" or "supabase" (got "${provider}")`);
}

const missing = REQUIRED_ENV[provider].filter((key) => !process.env[key]);
if (missing.length > 0) {
  throw new Error(`Missing in .env for ${provider}: ${missing.join(', ')}`);
}

module.exports = provider === 'mongodb' ? require('./mongoStore') : require('./supabaseStore');
