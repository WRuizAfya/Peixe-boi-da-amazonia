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
	
	
    // REGAS: GET, POST, PUT
    if (url.pathname === "/api/regas") {
      if (req.method === "GET") {
        const cid = url.searchParams.get("canteiro_id");
        let q = `
          SELECT r.*, c.nome as canteiro_nome, c.cultura as canteiro_cultura 
          FROM regas r 
          JOIN canteiros c ON r.canteiro_id = c.id
        `;
        const params = [];
        if (cid && cid !== "todos") {
          q += " WHERE r.canteiro_id = ?";
          params.push(Number(cid));
        }
        q += " ORDER BY r.data DESC, r.id DESC";
        return jsonResponse(db.query(q).all(...params));
      }
      if (req.method === "POST") {
        return req.json().then(body => {
          if (!body.canteiro_id || !body.data || !body.responsavel) {
            return jsonResponse({ error: "Preencha todos os campos obrigatórios." }, 400);
          }
          if (body.data > getHojeISO()) {
            return jsonResponse({ error: "A data da rega não pode ser futura." }, 400);
          }
          try {
            const res = db.prepare("INSERT INTO regas (canteiro_id, data, responsavel, observacao) VALUES (?, ?, ?, ?)").run(
              body.canteiro_id, body.data, body.responsavel, body.observacao || null
            );
            return jsonResponse({ id: res.lastInsertRowid }, 201);
          } catch (err) {
            if (err.message?.includes("UNIQUE constraint failed")) {
              return jsonResponse({ error: "Já existe uma rega para este canteiro nesta data." }, 409);
            }
            return jsonResponse({ error: "Erro ao salvar rega." }, 500);
          }
        });
      }
    }

    if (url.pathname.startsWith("/api/regas/") && req.method === "PUT") {
      const id = Number(url.pathname.split("/").pop());
      return req.json().then(body => {
        if (body.data > getHojeISO()) {
          return jsonResponse({ error: "A data da rega não pode ser futura." }, 400);
        }
        try {
          db.prepare("UPDATE regas SET canteiro_id = ?, data = ?, responsavel = ?, observacao = ? WHERE id = ?").run(
            body.canteiro_id, body.data, body.responsavel, body.observacao || null, id
          );
          return jsonResponse({ success: true });
        } catch (err) {
          if (err.message?.includes("UNIQUE constraint failed")) {
            return jsonResponse({ error: "Já existe uma rega para este canteiro nesta data." }, 409);
          }
          return jsonResponse({ error: "Erro ao atualizar." }, 500);
        }
      });
    }

	
    return jsonResponse({ error: "Rota não encontrada" }, 404);
  },
});
console.log("API rodando na porta 3001");