import { ArrowLeft, CheckCircle, PawPrint } from "lucide-react";
import { useState } from "react";
import { useNavigate } from "react-router";

import RegistroForm from "../componentes/iu/RegistroForm";

export default function RegistroUser() {

  const navigate = useNavigate();

  const [showSuccess, setShowSuccess] = useState(false);

  const handleSuccess = () => {

    setShowSuccess(true);

    setTimeout(() => {
      navigate("/login");
    }, 4000);

  };

  if (showSuccess) {

    return (
      <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-emerald-50 to-green-50">

        <div className="bg-white rounded-2xl p-8 max-w-md text-center shadow-xl">

          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>

          <h2 className="text-2xl font-bold text-gray-900 mb-2">
            ¡Registro Exitoso!
          </h2>

          <p className="text-gray-600">
            Redirigiendo al inicio de sesión...
          </p>

        </div>

      </div>
    );

  }

  return (

    <div className="min-h-screen bg-gray-50 py-8">

      <div className="mx-auto max-w-5xl px-4 sm:px-6 lg:px-8">
        <button type="button" onClick={() => navigate('/login')} className="mb-4 inline-flex min-h-11 items-center gap-2 rounded-lg px-2 text-sm font-semibold text-emerald-900 hover:bg-emerald-100 focus-visible:outline-2 focus-visible:outline-offset-2">
          <ArrowLeft aria-hidden="true" className="size-4"/>
          Volver al inicio de sesión
        </button>
        <header className="mb-4 rounded-3xl border border-emerald-200 bg-[#e7f7ef] p-6 text-emerald-950 sm:p-8">
          <div className="mb-4 flex items-center gap-3 text-sm font-semibold">
            <span className="flex size-10 items-center justify-center rounded-xl bg-[#21D196] text-emerald-950">
              <PawPrint aria-hidden="true" className="size-5"/>
            </span>
            VetCare · Clínica veterinaria
          </div>
          <h1 className="text-3xl font-bold tracking-tight">Crea tu cuenta</h1>
          <p className="mt-2 max-w-xl text-emerald-900">
            Regístrate como cliente para gestionar tus mascotas y citas con VetCare.
          </p>
        </header>

        <RegistroForm onSuccess={handleSuccess} />

      </div>

    </div>

  );

}