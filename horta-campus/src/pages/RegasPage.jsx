import { useState, useEffect } from "react";

const API_URL = "http://localhost:3001/api";

function getHojeLocal() {
  const hoje = new Date();
  return `${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")}`;
}

export function RegasPage() {
  const [canteiros, setCanteiros] = useState([]);
  const [regas, setRegas] = useState([]);
  const [filtroCanteiro, setFiltroCanteiro] = useState("todos");

  const [editandoId, setEditandoId] = useState(null);
  const [canteiroId, setCanteiroId] = useState("");
  const [data, setData] = useState(getHojeLocal());
  const [responsavel, setResponsavel] = useState("");
  const [observacao, setObservacao] = useState("");
  const [erro, setErro] = useState(null);

  const hoje = getHojeLocal();

  async function carregarDados() {
    const [resC, resR] = await Promise.all([
      fetch(`${API_URL}/canteiros`),
      fetch(`${API_URL}/regas?canteiro_id=${filtroCanteiro}`)
    ]);
    const dC = await resC.json();
    const dR = await resR.json();
    setCanteiros(dC);
    setRegas(dR);
    if (!canteiroId && dC.length > 0) setCanteiroId(String(dC[0].id));
  }

  useEffect(() => {
    carregarDados();
  }, [filtroCanteiro]);

  function limpar() {
    setEditandoId(null);
    setData(hoje);
    setResponsavel("");
    setObservacao("");
    setErro(null);
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setErro(null);

    const payload = { canteiro_id: Number(canteiroId), data, responsavel, observacao };
    const url = editandoId ? `${API_URL}/regas/${editandoId}` : `${API_URL}/regas`;
    const res = await fetch(url, {
      method: editandoId ? "PUT" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload)
    });

    if (!res.ok) {
      const err = await res.json();
      setErro(err.error || "Erro ao salvar.");
      return;
    }

    limpar();
    carregarDados();
  }

  return (
<div>
      <h2>Diário de Regas</h2>

      {/* Cards rápidos com status dos canteiros */}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "10px", margin: "15px 0 25px 0" }}>
        {canteiros.map(c => (
          <div key={c.id} style={{ border: "1px solid #ddd", padding: "10px", borderRadius: "6px", background: "#f8fafc" }}>
            <strong>{c.nome}</strong> ({c.cultura})<br/>
            <span style={{ fontSize: "13px", color: "#0d9488" }}>Última: {c.ultima_rega ? c.ultima_rega.split("-").reverse().join("/") : "Nunca"}</span>
          </div>
        ))}
      </div>

      {/* Formulário de Rega */}
      <form onSubmit={handleSubmit} style={{ border: "1px solid #ccc", padding: "20px", borderRadius: "8px", marginBottom: "25px", background: "#fff" }}>
        <h3>{editandoId ? "Editar Rega" : "Registrar Nova Rega"}</h3>
        <div style={{ display: "grid", gridTemplateColumns: "repeat(2, 1fr)", gap: "15px", marginBottom: "15px" }}>
          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Canteiro:</label>
            <select value={canteiroId} onChange={e => setCanteiroId(e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "5px" }}>
              {canteiros.map(c => <option key={c.id} value={c.id}>{c.nome} ({c.cultura})</option>)}
            </select>
          </div>
          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Data:</label>
            <input type="date" max={hoje} value={data} onChange={e => setData(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "5px" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Responsável:</label>
            <input type="text" placeholder="Nome fictício" value={responsavel} onChange={e => setResponsavel(e.target.value)} required style={{ width: "100%", padding: "8px", marginTop: "5px" }} />
          </div>
          <div>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Observação:</label>
            <input type="text" placeholder="Opcional" value={observacao} onChange={e => setObservacao(e.target.value)} style={{ width: "100%", padding: "8px", marginTop: "5px" }} />
          </div>
        </div>

        {erro && <div style={{ color: "red", background: "#fee2e2", padding: "10px", marginBottom: "15px", borderRadius: "4px" }}>{erro}</div>}

        <div style={{ display: "flex", gap: "10px" }}>
          <button type="submit" style={{ background: "#0d9488", color: "white", border: "none", padding: "10px 15px", borderRadius: "4px", cursor: "pointer" }}>
            {editandoId ? "Salvar Alterações" : "Registrar Rega"}
          </button>
          {editandoId && <button type="button" onClick={limpar} style={{ background: "#ccc", border: "none", padding: "10px 15px", borderRadius: "4px", cursor: "pointer" }}>Cancelar</button>}
        </div>
      </form>

      {/* Histórico */}
      <div style={{ border: "1px solid #ccc", padding: "20px", borderRadius: "8px", background: "#fff" }}>
        <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "15px" }}>
          <h3 style={{ margin: 0 }}>Histórico</h3>
          <select value={filtroCanteiro} onChange={e => setFiltroCanteiro(e.target.value)} style={{ padding: "5px" }}>
            <option value="todos">Todos os canteiros</option>
            {canteiros.map(c => <option key={c.id} value={c.id}>{c.nome}</option>)}
          </select>
        </div>

        <table style={{ width: "100%", borderCollapse: "collapse", textAlign: "left" }}>
          <thead>
            <tr style={{ borderBottom: "2px solid #ccc" }}>
              <th style={{ padding: "8px" }}>Data</th>
              <th style={{ padding: "8px" }}>Canteiro</th>
              <th style={{ padding: "8px" }}>Cultura</th>
              <th style={{ padding: "8px" }}>Responsável</th>
              <th style={{ padding: "8px" }}>Observação</th>
              <th style={{ padding: "8px", textAlign: "right" }}>Ações</th>
            </tr>
          </thead>
          <tbody>
            {regas.length === 0 ? (
              <tr><td colSpan="6" style={{ textAlign: "center", padding: "20px", color: "#666" }}>Nenhum registro.</td></tr>
            ) : (
              regas.map(r => (
                <tr key={r.id} style={{ borderBottom: "1px solid #eee" }}>
                  <td style={{ padding: "8px" }}>{r.data.split("-").reverse().join("/")}</td>
                  <td style={{ padding: "8px" }}>{r.canteiro_nome}</td>
                  <td style={{ padding: "8px" }}>{r.canteiro_cultura}</td>
                  <td style={{ padding: "8px" }}>{r.responsavel}</td>
                  <td style={{ padding: "8px", color: "#666" }}>{r.observacao || "-"}</td>
                  <td style={{ padding: "8px", textAlign: "right" }}>
                    <button onClick={() => { setEditandoId(r.id); setCanteiroId(r.canteiro_id); setData(r.data); setResponsavel(r.responsavel); setObservacao(r.observacao || ""); }} style={{ background: "#e2e8f0", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer" }}>Editar</button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>

  );
}
