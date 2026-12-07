import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../../context/AuthContext";

// ======================================================
// COMPONENTES GENERALES
// ======================================================

import Perfil from "../../componentes/iu/Perfil";

// ======================================================
// COMPONENTES ESPECÍFICOS DEL MÓDULO CLIENTE
// ======================================================

import Citas from "../../modulos/cliente/componentes/Citas";
import HeaderCliente from "../../modulos/cliente/componentes/HeaderCliente";
import Mascotas from "../../modulos/cliente/componentes/Mascotas";
import TabsCliente from "../../modulos/cliente/componentes/TabsCliente";

// ======================================================
// MODALES DEL MÓDULO CLIENTE
// ======================================================

import ModalEditarMascota from "../../modulos/cliente/modals/ModalEditarMascota";
import ModalNuevaCita from "../../modulos/cliente/modals/ModalNuevaCita";
import ModalNuevaMascota from "../../modulos/cliente/modals/ModalNuevaMascota";

// ======================================================
// PANEL PRINCIPAL DEL CLIENTE
// ======================================================

export default function ClientDashboard() {
  // Obtenemos la información del usuario autenticado
  // y la función para cerrar sesión.
  const { user, logout } = useAuth();

  // Hook encargado de la navegación entre páginas.
  const navigate = useNavigate();

  // ====================================================
  // ESTADO DE LA PESTAÑA ACTIVA
  // ====================================================

  // Al ingresar al módulo se mostrará inicialmente
  // el perfil del usuario autenticado.
  const [activeTab, setActiveTab] = useState("profile");

  // ====================================================
  // ESTADOS PARA CONTROLAR LOS MODALES
  // ====================================================

  const [showNewPetModal, setShowNewPetModal] = useState(false);

  const [showEditPetModal, setShowEditPetModal] = useState(false);

  const [showNewAppointmentModal, setShowNewAppointmentModal] = useState(false);

  // Almacena la mascota seleccionada para su edición.
  const [selectedPet, setSelectedPet] = useState(null);

  // ====================================================
  // CERRAR SESIÓN
  // ====================================================

  const handleLogout = () => {
    // Elimina la información del usuario autenticado
    // del contexto global y de sessionStorage.
    logout();

    // Redirecciona a la página principal.
    // replace evita conservar esta navegación en el historial.
    navigate("/", { replace: true });
  };

  // ====================================================
  // INTERFAZ DEL MÓDULO CLIENTE
  // ====================================================

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Encabezado principal del módulo cliente.
          Recibe el usuario autenticado y la función
          encargada de cerrar sesión. */}

      <HeaderCliente user={user} onLogout={handleLogout} />

      {/* Contenedor principal del módulo */}

      <div className="max-w-7xl mx-auto p-6">
        {/* Menú de navegación mediante pestañas */}

        <TabsCliente activeTab={activeTab} setActiveTab={setActiveTab} />

        {/* ==========================================
            GESTIÓN DE MASCOTAS
            ========================================== */}

        {activeTab === "pets" && (
          <Mascotas
            setShowNewPetModal={setShowNewPetModal}
            setShowEditPetModal={setShowEditPetModal}
            setSelectedPet={setSelectedPet}
          />
        )}

        {/* ==========================================
            GESTIÓN DE CITAS
            ========================================== */}

        {activeTab === "appointments" && (
          <Citas setShowNewAppointmentModal={setShowNewAppointmentModal} />
        )}

        {/* ==========================================
            PERFIL DEL USUARIO
            ========================================== */}

        {/* Perfil es un componente general reutilizable.
            Obtiene los datos directamente de AuthContext,
            por lo que no necesita recibir user como prop. */}

        {activeTab === "profile" && <Perfil />}
      </div>

      {/* ============================================
          MODAL PARA REGISTRAR UNA NUEVA MASCOTA
          ============================================ */}

      {showNewPetModal && (
        <ModalNuevaMascota onClose={() => setShowNewPetModal(false)} />
      )}

      {/* ============================================
          MODAL PARA EDITAR UNA MASCOTA
          ============================================ */}

      {showEditPetModal && (
        <ModalEditarMascota
          pet={selectedPet}
          onClose={() => setShowEditPetModal(false)}
        />
      )}

      {/* ============================================
          MODAL PARA REGISTRAR UNA NUEVA CITA
          ============================================ */}

      {showNewAppointmentModal && (
        <ModalNuevaCita onClose={() => setShowNewAppointmentModal(false)} />
      )}
    </div>
  );
}
