import { Routes, Route } from 'react-router-dom'
import Navbar from './components/Navbar'
import Footer from './components/Footer'
import Inventory from './pages/Inventory'
import VehicleDetail from './pages/VehicleDetail'
import Admin from './pages/Admin'
import Home from './pages/Home'

export default function App() {
  return (
    <div className="min-h-screen bg-carbon-50 flex flex-col">
      <Navbar />
      <div className="flex-1">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/inventory" element={<Inventory />} />
          <Route path="/vehicle/:id" element={<VehicleDetail />} />
          <Route path="/admin" element={<Admin />} />
        </Routes>
      </div>
      <Footer />
    </div>
  )
}
