export function Navbar({ telaAtual, setTelaAtual }) {
  return (
    <nav style={{ background: "#0d9488", padding: "15px 20px", color: "white", display: "flex", justifyContent: "space-between", alignItems: "center", marginBottom: "20px", borderRadius: "0 0 8px 8px" }}>
      <h2 style={{ margin: 0 }}>🍃 Horta Comunitária</h2>
      <div style={{ display: "flex", gap: "10px" }}>
        <button 
          onClick={() => setTelaAtual("regas")} 
          style={{ background: telaAtual === "regas" ? "#115e59" : "transparent", color: "white", border: "1px solid white", padding: "8px 12px", borderRadius: "4px", cursor: "pointer" }}
        >
          Diário de Regas
        </button>
        <button 
          onClick={() => setTelaAtual("canteiros")} 
          style={{ background: telaAtual === "canteiros" ? "#115e59" : "transparent", color: "white", border: "1px solid white", padding: "8px 12px", borderRadius: "4px", cursor: "pointer" }}
        >
          Gerenciar Canteiros
        </button>
      </div>
    </nav>
  );
}
