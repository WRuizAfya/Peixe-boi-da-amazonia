import { useState, useEffect } from "react";

const API_URL = "http://localhost:3001/api";

function getHojeLocal() {
  const hoje = new Date();
  return ${hoje.getFullYear()}-${String(hoje.getMonth() + 1).padStart(2, "0")}-${String(hoje.getDate()).padStart(2, "0")};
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
      fetch(${API_URL}/canteiros),
      fetch(${API_URL}/regas?canteiro_id=${filtroCanteiro})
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
    const url = editandoId ? ${API_URL}/regas/${editandoId} : ${API_URL}/regas;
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


  );
}
