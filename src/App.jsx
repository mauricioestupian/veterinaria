import { Route, Routes } from "react-router-dom";
import "./App.css";

// ======================================================
// PÁGINAS PÚBLICAS
// ======================================================

import Home from "./Home";
import LoginPage from "./paginas/LoginPage";
import RegistroUser from "./paginas/RegistroUser";

// ======================================================
// COMPONENTE DE PROTECCIÓN DE RUTAS
// ======================================================

import ProtectedRoute from "./routes/ProtectedRoute";

// ======================================================
// MÓDULOS DE LA APLICACIÓN
// ======================================================

import AdminDashboard from "./paginas/admin/indexAdmin";
import ClientDashboard from "./paginas/cliente/index.Cliente";

function App() {
  return (
    <Routes>
      {/* ==============================================
          RUTAS PÚBLICAS
          No requieren autenticación.
          ============================================== */}

      <Route path="/" element={<Home />} />

      <Route path="/login" element={<LoginPage />} />

      <Route path="/registro" element={<RegistroUser />} />

      {/* ==============================================
          MÓDULO ADMINISTRADOR
          Requiere el rol ROLE_ADMIN.
          ============================================== */}

      <Route
        path="/admin"
        element={
          <ProtectedRoute role="ROLE_ADMIN">
            <AdminDashboard />
          </ProtectedRoute>
        }
      />

      {/* ==============================================
          MÓDULO CLIENTE
          Requiere el rol ROLE_CLIENTE.
          ============================================== */}

      <Route
        path="/cliente"
        element={
          <ProtectedRoute role="ROLE_CLIENTE">
            <ClientDashboard />
          </ProtectedRoute>
        }
      />

      {/* Los módulos de veterinario y auxiliar
          se incorporarán posteriormente. */}
    </Routes>
  );
}

export default App;
