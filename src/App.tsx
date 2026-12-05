import { BrowserRouter, Route, Routes } from "react-router-dom"
import { BarChart3, History, Library } from "lucide-react"
import { CatalogoPage } from "./pages/CatalogoPage"
import { NavBar } from "./components/NavBar"
import { LibroDetallePage } from "./pages/LibroDetallePage"
import { MisPrestamosPage } from "./pages/MisPrestamosPage"
import { AdminLibrosPage } from "./pages/AdminLibrosPage"
import { AuthProvider } from "./auth/AuthProvider"
import { RequiereSesion } from "./components/RequiereSesion"
import { HistorialPage } from "./pages/HistorialPage"
import { EstadisticasPage } from "./pages/EstadisticasPage"

function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
            <NavBar/>
            <Routes>
              <Route path="/" element={<CatalogoPage/>}></Route>
              <Route path="/libros/:id" element={<LibroDetallePage/>}></Route>
              <Route
                path="/prestamos"
                element={
                  <RequiereSesion
                    Icono={Library}
                    titulo="Inicia sesión para ver tus préstamos"
                    descripcion="Aquí verás los libros que tienes prestados, sus fechas y podrás devolverlos."
                  >
                      <MisPrestamosPage/>
                  </RequiereSesion>
                }/>
              <Route path="/admin/libros" element={<AdminLibrosPage/>}></Route>
              <Route
                path="/historial"
                element={
                  <RequiereSesion
                    Icono={History}
                    titulo="Inicia sesión para ver el historial"
                    descripcion="El historial registra cada préstamo, devolución y cambio en el catálogo."
                  >
                      <HistorialPage/>
                  </RequiereSesion>
                }/>
              <Route
                path="/estadisticas"
                element={
                  <RequiereSesion
                    Icono={BarChart3}
                    titulo="Inicia sesión para ver las estadísticas"
                    descripcion="Consulta los totales de préstamos, los libros más solicitados y los que están sin stock."
                  >
                      <EstadisticasPage/>
                  </RequiereSesion>
                }/>

            </Routes>
      </BrowserRouter>
    </AuthProvider>

  )
}

export default App
