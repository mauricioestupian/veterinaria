import {
  AlertCircle,
  CheckCircle,
  CreditCard,
  Eye,
  EyeOff,
  Lock,
  Mail,
  MapPin,
  User,
} from "lucide-react";
import { useId, useState } from "react";
import {
  documentTypes,
  registrarClienteMock as registrarCliente,
} from "../../api/clientes/mock";

function RegisterSection({ id, icon: Icon, title, description, children }) {
  return (
    <section
      aria-labelledby={id}
      className="min-w-0 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm sm:p-6"
    >
      <div className="mb-5 flex items-start gap-3">
        <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900">
          <Icon aria-hidden="true" className="size-5" />
        </span>
        <div>
          <h2 id={id} className="text-lg font-semibold text-emerald-950">
            {title}
          </h2>
          <p className="mt-1 text-sm text-gray-600">{description}</p>
        </div>
      </div>
      {children}
    </section>
  );
}

export function ClientRegistrationForm({
  clientType = "Cliente",
  onDismiss,
  dismissLabel = "Cerrar",
} = {}) {
  const formId = useId();
  const [showPassword, setShowPassword] = useState(false);
  const [registered, setRegistered] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");
  const [formData, setFormData] = useState({
    nombre: "",
    apellido: "",
    documento: {
      tipo: documentTypes[0]?.value ?? "",
      numero: "",
    },
    direccion: {
      calle: "",
      ciudad: "",
    },
    email: "",
    telefono: "",
    password: "",
  });
  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    const registrationData = {
      id: 0,
      nomb: formData.nombre.trim(),
      apell: formData.apellido.trim(),
      direc: formData.direccion.calle.trim(),
      tele: formData.telefono.trim(),
      tipoDoc: formData.documento.tipo,
      numDoc: formData.documento.numero.trim(),
      ciudad: formData.direccion.ciudad.trim(),
      user: formData.email.trim(),
      password: formData.password,
      tipCli: clientType,
    };
    if (submitting) return;
    setSubmitting(true);
    try {
      await registrarCliente(registrationData);
      setFormData((current) => ({ ...current, password: "" }));
      setRegistered(true);
    } catch (error) {
      setError(error.message);
    } finally {
      setSubmitting(false);
    }
  };
  if (registered) {
    return (
      <div className="flex items-center justify-center py-6">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full mx-4 text-center shadow-xl">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600" />
          </div>
          <h2
            tabIndex={-1}
            ref={(element) => element?.focus()}
            className="text-2xl font-bold text-gray-900 mb-2"
          >
            Registro simulado
          </h2>
          <p className="text-gray-600 mb-4">
            No se enviaron ni se guardaron tus datos. No se creó una cuenta.
          </p>
          {onDismiss && (
            <button
              type="button"
              onClick={onDismiss}
              className="min-h-11 rounded-lg bg-[#21D196] px-4 text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2"
            >
              {dismissLabel}
            </button>
          )}
        </div>
      </div>
    );
  }
  return (
    <>
      {/* Error Message */}
      {error && (
        <div
          role="alert"
          className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2"
        >
          <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0" />
          <p className="text-sm text-red-800">{error}</p>
        </div>
      )}

      {/* Registration Form */}
      <form noValidate aria-busy={submitting} onSubmit={handleSubmit}>
        <div className="grid gap-4 lg:grid-cols-2">
          {/* Información Personal */}
          <RegisterSection
            id={`${formId}-registro-personal`}
            icon={User}
            title="Datos personales"
            description="Indica tu nombre y apellido."
          >
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor={`${formId}-nombre`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Nombre *
                </label>
                <input
                  id={`${formId}-nombre`}
                  type="text"
                  value={formData.nombre}
                  onChange={(e) =>
                    setFormData({ ...formData, nombre: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="Mauricio"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-apellido`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Apellido *
                </label>
                <input
                  id={`${formId}-apellido`}
                  type="text"
                  value={formData.apellido}
                  onChange={(e) =>
                    setFormData({ ...formData, apellido: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="Estupiñan"
                />
              </div>
            </div>
          </RegisterSection>

          {/* Documento */}
          <RegisterSection
            id={`${formId}-registro-documento`}
            icon={CreditCard}
            title="Documento de identidad"
            description="Selecciona el tipo e ingresa el número."
          >
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor={`${formId}-docTipo`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Tipo de Documento *
                </label>
                <select
                  id={`${formId}-docTipo`}
                  value={formData.documento.tipo}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      documento: {
                        ...formData.documento,
                        tipo: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                >
                  {documentTypes.map((type) => (
                    <option key={type.value} value={type.value}>
                      {type.label}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label
                  htmlFor={`${formId}-docNumero`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Número de Documento *
                </label>
                <input
                  id={`${formId}-docNumero`}
                  type="text"
                  value={formData.documento.numero}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      documento: {
                        ...formData.documento,
                        numero: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="7318214"
                />
              </div>
            </div>
          </RegisterSection>

          {/* Dirección */}
          <RegisterSection
            id={`${formId}-registro-contacto`}
            icon={MapPin}
            title="Contacto"
            description="Ingresa tu dirección y teléfono."
          >
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor={`${formId}-calle`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Calle / Dirección *
                </label>
                <input
                  id={`${formId}-calle`}
                  type="text"
                  value={formData.direccion.calle}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      direccion: {
                        ...formData.direccion,
                        calle: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="Calle 123"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-ciudad`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Código de ciudad *
                </label>
                <input
                  id={`${formId}-ciudad`}
                  type="text"
                  value={formData.direccion.ciudad}
                  onChange={(e) =>
                    setFormData({
                      ...formData,
                      direccion: {
                        ...formData.direccion,
                        ciudad: e.target.value,
                      },
                    })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="33872"
                />
              </div>
              <div>
                <label
                  htmlFor={`${formId}-telefono`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Teléfono *
                </label>
                <input
                  id={`${formId}-telefono`}
                  type="tel"
                  autoComplete="tel"
                  value={formData.telefono}
                  onChange={(e) =>
                    setFormData({ ...formData, telefono: e.target.value })
                  }
                  className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                  placeholder="+57 300 123 4567"
                />
              </div>
            </div>
          </RegisterSection>

          {/* Credenciales */}
          <RegisterSection
            id={`${formId}-registro-acceso`}
            icon={Lock}
            title="Acceso"
            description="Tu correo electrónico será tu usuario."
          >
            <div className="grid gap-4">
              <div>
                <label
                  htmlFor={`${formId}-email`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Correo electrónico (usuario) *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Mail className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id={`${formId}-email`}
                    type="email"
                    value={formData.email}
                    onChange={(e) =>
                      setFormData({ ...formData, email: e.target.value })
                    }
                    className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                    placeholder="juan@mail.com"
                  />
                </div>
              </div>
              <div>
                <label
                  htmlFor={`${formId}-password`}
                  className="block text-sm font-medium text-gray-700 mb-2"
                >
                  Contraseña *
                </label>
                <div className="relative">
                  <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                    <Lock className="h-5 w-5 text-gray-400" />
                  </div>
                  <input
                    id={`${formId}-password`}
                    autoComplete="new-password"
                    type={showPassword ? "text" : "password"}
                    value={formData.password}
                    onChange={(e) =>
                      setFormData({ ...formData, password: e.target.value })
                    }
                    className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    aria-label={
                      showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                    }
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute inset-y-0 right-0 min-w-11 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2"
                  >
                    {showPassword ? (
                      <EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    ) : (
                      <Eye className="h-5 w-5 text-gray-400 hover:text-gray-600" />
                    )}
                  </button>
                </div>
              </div>
            </div>
          </RegisterSection>
        </div>
        <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-emerald-950/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
          <div className="space-y-1 text-sm text-gray-700">
            <p className="font-semibold">
              Modo de prueba · No se enviarán datos.
            </p>
            <p>
              Los campos marcados con * son obligatorios en el registro real.
            </p>
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="min-h-11 rounded-xl bg-[#21D196] px-6 py-3 text-sm font-semibold text-emerald-950 hover:bg-[#1AB57F] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-emerald-100"
          >
            {submitting ? "Simulando…" : "Simular registro"}
          </button>
        </div>
      </form>
    </>
  );
}
