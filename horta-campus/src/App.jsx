import { useState } from 'react'
import './App.css'
import Card from './components/card.jsx'
import Home from './pages/home'
import Registro from './pages/registro'
import { Routes, Route, Link} from 'react-router'
import logo from './imgs/favicon.svg'

function App() {

  return (
    
    <div className="App">
		<header class="header bg-dark py-2">
			<div className="container text-center">
				<div className="row">
					<div className="col-2">
						<div className="display-flex bg-white w-50 rounded-circle">
							<img src={logo} class=" logo"></img>
							<div className="">
								<p class="text-secondary fw-bold titulo">Diario Campus</p>
							</div>
						</div>
					</div>
				</div>
			</div>
		</header>
		<nav>
			<Link to="/"> Início </Link>
			<Link to="/rega"> Regas </Link>	
		</nav>
		<Routes>
			<Route path="/" element={<Home />} />
			<Route path="/rega" element={<Registro />} />
			<Route path="*" element={<h1> Pagina Não Encontrada</h1>} />
		</Routes>
		<Card />
    </div>
  )
}

export default App
