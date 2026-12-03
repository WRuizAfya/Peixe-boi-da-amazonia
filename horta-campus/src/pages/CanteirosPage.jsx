    import { useState, useEffect } from "react";
    import { CanteiroModal } from "../components/CanteiroModal";

    const API_URL = "http://localhost:3001/api";

    export function CanteirosPage() {
      const [canteiros, setCanteiros] = useState([]);
      const [modalOpen, setModalOpen] = useState(false);
      const [canteiroSelecionado, setCanteiroSelecionado] = useState(null);

      async function carregarCanteiros() {
        const res = await fetch(${API_URL}/canteiros);
        setCanteiros(await res.json());
      }

      useEffect(() => {
        carregarCanteiros();
      }, []);

      async function handleSave(dados) {
        const url = dados.id ? ${API_URL}/canteiros/${dados.id} : ${API_URL}/canteiros;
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
        return ${dia}/${mes}/${ano};
      }

      return (





      );
    }

﻿

