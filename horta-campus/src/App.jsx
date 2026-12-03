import { useState } from "react";
import { Navbar } from "./components/Navbar";
import { RegasPage } from "./pages/RegasPage";
import { CanteirosPage } from "./pages/CanteirosPage";

export function App() {
  const [telaAtual, setTelaAtual] = useState("regas");

  return (
    <div style={{ maxWidth: "900px", margin: "0 auto", paddingBottom: "40px", fontFamily: "sans-serif" }}>
      <Navbar telaAtual={telaAtual} setTelaAtual={setTelaAtual} />
      <div style={{ padding: "0 20px" }}>
        {telaAtual === "regas" && <RegasPage />}
        {telaAtual === "canteiros" && <CanteirosPage />}
      </div>
    </div>
  );
}

export default App;