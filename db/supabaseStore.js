const { createClient } = require('@supabase/supabase-js');
const { InvalidIdError } = require('../utils/errors');

const TABLE = 'messages';
const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

let supabase;

// Converts a Postgres row (snake_case) into the JSON shape the API always returns
function toJSON(row) {
  return {
    id: row.id,
    room: row.room,
    sender: row.sender,
    text: row.text,
    sentAt: row.sent_at,
  };
}

function checkId(id) {
  if (!UUID_PATTERN.test(id)) throw new InvalidIdError(id);
}

// supabase-js returns { data, error } instead of throwing, so we throw ourselves
function unwrap({ data, error }) {
  if (error) throw new Error(`Supabase: ${error.message}`);
  return data;
}

async function connect() {
  supabase = createClient(process.env.SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
    auth: { persistSession: false },
  });

  // Fail fast: check the table exists and the key works before the server starts
  unwrap(await supabase.from(TABLE).select('id').limit(1));
  console.log(`Supabase connected: ${process.env.SUPABASE_URL}`);
}

async function listByRoom(room) {
  const rows = unwrap(
    await supabase.from(TABLE).select('*').eq('room', room).order('sent_at', { ascending: true })
  );
  return rows.map(toJSON);
}

async function create({ room, sender, text }) {
  const row = unwrap(await supabase.from(TABLE).insert({ room, sender, text }).select().single());
  return toJSON(row);
}

async function getById(id) {
  checkId(id);
  const row = unwrap(await supabase.from(TABLE).select('*').eq('id', id).maybeSingle());
  return row ? toJSON(row) : null;
}

async function updateText(id, text) {
  checkId(id);
  const row = unwrap(await supabase.from(TABLE).update({ text }).eq('id', id).select().maybeSingle());
  return row ? toJSON(row) : null;
}

async function remove(id) {
  checkId(id);
  const row = unwrap(await supabase.from(TABLE).delete().eq('id', id).select().maybeSingle());
  return row ? toJSON(row) : null;
}

module.exports = { name: 'supabase', connect, listByRoom, create, getById, updateText, remove };
