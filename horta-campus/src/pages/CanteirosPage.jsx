    import { useState, useEffect } from "react";
    import { CanteiroModal } from "../components/CanteiroModal";

    const API_URL = "http://localhost:3001/api";

    export function CanteirosPage() {
      const [canteiros, setCanteiros] = useState([]);
      const [modalOpen, setModalOpen] = useState(false);
      const [canteiroSelecionado, setCanteiroSelecionado] = useState(null);

      async function carregarCanteiros() {
		const res = await fetch(`${API_URL}/canteiros`);
        setCanteiros(await res.json());
      }

      useEffect(() => {
        carregarCanteiros();
      }, []);

      async function handleSave(dados) {
        const url = dados.id ? `${API_URL}/canteiros/${dados.id}` : `${API_URL}/canteiros`;
        const method = dados.id ? "PUT" : "POST";

        await fetch(url, {
          method,
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ nome: dados.nome, cultura: dados.cultura }),
        });
        carregarCanteiros();
      }

      function formatarData(dataISO) {
        if (!dataISO) return "Nunca regado";
        const [ano, mes, dia] = dataISO.split("-");
        return `${dia}/${mes}/${ano}`;
      }

      return (
<div>
      <div style={{ display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px" }}>
        <h2>Gerenciamento de Canteiros</h2>
        <button 
          onClick={() => { setCanteiroSelecionado(null); setModalOpen(true); }}
          style={{ background: "#0d9488", color: "white", border: "none", padding: "10px 15px", borderRadius: "4px", cursor: "pointer" }}
        >
          + Novo Canteiro
        </button>
      </div>

      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fill, minmax(250px, 1fr))", gap: "15px" }}>
        {canteiros.map(c => (
          <div key={c.id} style={{ border: "1px solid #ccc", padding: "15px", borderRadius: "8px", background: "#f9f9f9" }}>
            <h3 style={{ margin: "0 0 5px 0" }}>{c.nome}</h3>
            <p style={{ margin: "0 0 10px 0", color: "#555" }}>Cultura: <strong>{c.cultura}</strong></p>
            <p style={{ margin: "0 0 15px 0", fontSize: "14px" }}>Última rega: <span style={{ color: "#0d9488" }}>{formatarData(c.ultima_rega)}</span></p>
            <button 
              onClick={() => { setCanteiroSelecionado(c); setModalOpen(true); }}
              style={{ background: "#e2e8f0", border: "none", padding: "5px 10px", borderRadius: "4px", cursor: "pointer", width: "100%" }}
            >
              Editar Canteiro
            </button>
          </div>
        ))}
      </div>

      <CanteiroModal 
        isOpen={modalOpen} 
        onClose={() => setModalOpen(false)} 
        onSave={handleSave} 
        canteiroParaEditar={canteiroSelecionado} 
      />
    </div>
      );
    }

﻿

