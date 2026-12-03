import { useState, useEffect } from "react";

export function CanteiroModal({ isOpen, onClose, onSave, canteiroParaEditar }) {
  const [nome, setNome] = useState("");
  const [cultura, setCultura] = useState("");

  useEffect(() => {
    if (canteiroParaEditar) {
      setNome(canteiroParaEditar.nome);
      setCultura(canteiroParaEditar.cultura);
    } else {
      setNome("");
      setCultura("");
    }
  }, [canteiroParaEditar, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ nome, cultura, id: canteiroParaEditar?.id });
    onClose();
  }

  return (
	 <div style={{ position: "fixed", top: 0, left: 0, width: "100%", height: "100%", background: "rgba(0,0,0,0.5)", display: "flex", justifyContent: "center", alignItems: "center" }}>
      <div style={{ background: "white", padding: "25px", borderRadius: "8px", width: "400px" }}>
        <h3>{canteiroParaEditar ? "Editar Canteiro" : "Novo Canteiro"}</h3>
        <form onSubmit={handleSubmit}>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Nome do Canteiro:</label>
            <input 
              type="text" 
              value={nome} 
              onChange={e => setNome(e.target.value)} 
              required 
              style={{ width: "100%", padding: "8px", marginTop: "5px" }}
            />
          </div>
          <div style={{ marginBottom: "15px" }}>
            <label style={{ display: "block", fontSize: "14px", fontWeight: "bold" }}>Cultura Plantada:</label>
            <input 
              type="text" 
              value={cultura} 
              onChange={e => setCultura(e.target.value)} 
              required 
              style={{ width: "100%", padding: "8px", marginTop: "5px" }}
            />
          </div>
          <div style={{ display: "flex", justifyContent: "flex-end", gap: "10px" }}>
            <button type="button" onClick={onClose} style={{ background: "#ccc", border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer" }}>Cancelar</button>
            <button type="submit" style={{ background: "#0d9488", color: "white", border: "none", padding: "8px 12px", borderRadius: "4px", cursor: "pointer" }}>Salvar</button>
          </div>
        </form>
      </div>
    </div>
  );
}
