const Database = require("better-sqlite3");
const path = require("path");
const fs = require("fs");

const DATA_DIR = path.join(__dirname, "..", "data");
fs.mkdirSync(DATA_DIR, { recursive: true });

const db = new Database(path.join(DATA_DIR, "todos.db"));

// Enable WAL mode for better concurrent read performance
db.pragma("journal_mode = WAL");

db.exec(`
  CREATE TABLE IF NOT EXISTS todos (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    contact_id TEXT NOT NULL,
    contact_name TEXT NOT NULL DEFAULT '',
    task TEXT NOT NULL,
    done INTEGER NOT NULL DEFAULT 0,
    created_at TEXT NOT NULL DEFAULT (datetime('now'))
  )
`);

const stmts = {
  addTodo: db.prepare(
    "INSERT INTO todos (contact_id, contact_name, task) VALUES (?, ?, ?)"
  ),
  listTodos: db.prepare(
    "SELECT id, task, done, contact_name FROM todos WHERE contact_id = ? ORDER BY done ASC, id ASC"
  ),
  listAllTodos: db.prepare(
    "SELECT id, task, done, contact_name, contact_id FROM todos WHERE done = 0 ORDER BY id ASC"
  ),
  markDone: db.prepare(
    "UPDATE todos SET done = 1 WHERE id = ? AND contact_id = ?"
  ),
  markUndone: db.prepare(
    "UPDATE todos SET done = 0 WHERE id = ? AND contact_id = ?"
  ),
  deleteTodo: db.prepare("DELETE FROM todos WHERE id = ? AND contact_id = ?"),
  clearDone: db.prepare("DELETE FROM todos WHERE contact_id = ? AND done = 1"),
};

/**
 * Add a new todo for a contact.
 * Returns the inserted row id.
 */
function addTodo(contactId, contactName, task) {
  const info = stmts.addTodo.run(contactId, contactName, task);
  return info.lastInsertRowid;
}

/**
 * List todos for a specific contact.
 */
function listTodos(contactId) {
  return stmts.listTodos.all(contactId);
}

/**
 * List all open (undone) todos across every contact.
 */
function listAllTodos() {
  return stmts.listAllTodos.all();
}

/**
 * Mark a todo as done. Returns true if a row was updated.
 */
function markDone(id, contactId) {
  const info = stmts.markDone.run(id, contactId);
  return info.changes > 0;
}

/**
 * Mark a todo as not done. Returns true if a row was updated.
 */
function markUndone(id, contactId) {
  const info = stmts.markUndone.run(id, contactId);
  return info.changes > 0;
}

/**
 * Delete a todo. Returns true if a row was deleted.
 */
function deleteTodo(id, contactId) {
  const info = stmts.deleteTodo.run(id, contactId);
  return info.changes > 0;
}

/**
 * Remove all completed todos for a contact. Returns count removed.
 */
function clearDone(contactId) {
  const info = stmts.clearDone.run(contactId);
  return info.changes;
}

module.exports = {
  addTodo,
  listTodos,
  listAllTodos,
  markDone,
  markUndone,
  deleteTodo,
  clearDone,
};
