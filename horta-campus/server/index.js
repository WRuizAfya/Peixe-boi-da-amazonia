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

const count = db.query("SELECT COUNT(*) as total FROM canteiros").get();
if (count.total === 0) {
  const insert = db.prepare("INSERT INTO canteiros (nome, cultura) VALUES (?, ?)");
  insert.run("Canteiro Norte", "Alface Crespa");
  insert.run("Canteiro Sul", "Tomate Cereja");
}

const corsHeaders = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Methods": "GET, POST, PUT, DELETE, OPTIONS",
  "Access-Control-Allow-Headers": "Content-Type",
};

function jsonResponse(data, status = 200) {
  return new Response(JSON.stringify(data), {
    status,
    headers: { "Content-Type": "application/json", ...corsHeaders },
  });
}

function getHojeISO() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

Bun.serve({
  port: 3001,
  fetch(req) {
    if (req.method === "OPTIONS") return new Response(null, { headers: corsHeaders });
    const url = new URL(req.url);

    // CANTEIROS: GET, POST, PUT
    if (url.pathname === "/api/canteiros") {
      if (req.method === "GET") {
        const canteiros = db.query(`
          SELECT c.*, MAX(r.data) as ultima_rega 
          FROM canteiros c 
          LEFT JOIN regas r ON c.id = r.canteiro_id 
          GROUP BY c.id 
          ORDER BY c.nome ASC
        `).all();
        return jsonResponse(canteiros);
      }
      if (req.method === "POST") {
        return req.json().then(body => {
          if (!body.nome || !body.cultura) return jsonResponse({ error: "Preencha nome e cultura." }, 400);
          const res = db.prepare("INSERT INTO canteiros (nome, cultura) VALUES (?, ?)").run(body.nome, body.cultura);
          return jsonResponse({ id: res.lastInsertRowid }, 201);
        });
      }
    }

    if (url.pathname.startsWith("/api/canteiros/") && req.method === "PUT") {
      const id = Number(url.pathname.split("/").pop());
      return req.json().then(body => {
        if (!body.nome || !body.cultura) return jsonResponse({ error: "Preencha nome e cultura." }, 400);
        db.prepare("UPDATE canteiros SET nome = ?, cultura = ? WHERE id = ?").run(body.nome, body.cultura, id);
        return jsonResponse({ success: true });
      });
    }

	
    return jsonResponse({ error: "Rota não encontrada" }, 404);
  },
});
console.log("API rodando na porta 3001");