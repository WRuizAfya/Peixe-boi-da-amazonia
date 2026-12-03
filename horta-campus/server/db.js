import { Database } from "bun:sqlite";

export const db = new Database("horta.sqlite", { create: true });

db.run("PRAGMA foreign_keys = ON;");

db.run(`
  CREATE TABLE IF NOT EXISTS canteiros (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    nome TEXT NOT NULL,
    cultura TEXT NOT NULL
  );
`);

db.run(`
  CREATE TABLE IF NOT EXISTS regas (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    canteiro_id INTEGER NOT NULL,
    data TEXT NOT NULL,
    responsavel TEXT NOT NULL,
    observacao TEXT,
    FOREIGN KEY (canteiro_id) REFERENCES canteiros(id),
    UNIQUE(canteiro_id, data)
  );
`);

// Popula canteiros iniciais se estiver vazio
const count = db.query("SELECT COUNT(*) as total FROM canteiros").get();
if (count.total === 0) {
  const insert = db.prepare("INSERT INTO canteiros (nome, cultura) VALUES (?, ?)");
  insert.run("Canteiro Norte", "Alface Crespa");
  insert.run("Canteiro Sul", "Tomate Cereja");
  insert.run("Canteiro Leste", "Manjericão");
}