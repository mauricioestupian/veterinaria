import {
  AlertCircle,
  AlertTriangle,
  Eye,
  EyeOff,
  Home,
  Lock,
  Mail,
  X,
} from "lucide-react";

import { zodResolver } from "@hookform/resolvers/zod";
import { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { useNavigate } from "react-router-dom";

import { ImageWithFallback } from "../componentes/iu/ImageWithFallback";
import { useAuth } from "../context/AuthContext";
import { loginSchema } from "../schemas/LoginSchema";
import { loginUsuario } from "../services/authService";

export default function LoginPage() {
  // Hook de React Router para redireccionar entre páginas.
  // Permite realizar una navegación programática sin recargar
  // completamente la aplicación.
  const navigate = useNavigate();

  // Obtenemos la función login y el usuario desde el contexto
  // global de autenticación.
  // login: almacena la información de la sesión.
  // user: contiene los datos del usuario autenticado.
  const { login, user } = useAuth();

  // Estado para mostrar u ocultar la contraseña en el input.
  const [showPassword, setShowPassword] = useState(false);

  // Estado para mostrar errores generales de autenticación,
  // por ejemplo: usuario o contraseña incorrectos.
  const [error, setError] = useState("");

  // Estado que identifica si el servicio de autenticación
  // se encuentra temporalmente fuera de servicio.
  const [servicioNoDisponible, setServicioNoDisponible] = useState(false);

  // useRef permite obtener una referencia directa al elemento
  // dialog del DOM sin generar una nueva renderización.
  const modalRef = useRef(null);

  // Configuración de React Hook Form + validación con Zod.
  const {
    // Conecta los inputs con el estado interno del formulario.
    register,

    // Valida los datos antes de ejecutar la función onSubmit.
    handleSubmit,

    // Permite restablecer individualmente un campo.
    resetField,

    formState: {
      // Contiene los errores de validación de cada campo.
      errors,

      // Indica si el formulario está realizando una
      // operación de envío asíncrona.
      isSubmitting,
    },
  } = useForm({
    // Integra las reglas de validación definidas en Zod.
    resolver: zodResolver(loginSchema),

    // Valores iniciales de los campos del formulario.
    defaultValues: {
      identificador: "",
      password: "",
    },
  });

  // ======================================================
  // AUTO-REDIRECT: REDIRECCIÓN SEGÚN EL ROL DEL USUARIO
  // ======================================================

  useEffect(() => {
    // Verificamos si existe un usuario autenticado.
    if (!user) {
      console.log("[LoginPage] No existe una sesión activa");
      return;
    }

    // Obtenemos los roles almacenados en el contexto.
    const roles = user.roles ?? [];

    // Diagnóstico temporal de la sesión.
    // No mostramos el token ni la contraseña.
    console.log("[LoginPage] ID:", user.id);
    console.log("[LoginPage] Nombre:", user.nombreCompleto);
    console.log("[LoginPage] Roles:", roles);
    console.log("[LoginPage] Tiene token:", Boolean(user.token));

    // Redireccionamos según el rol asignado.

    if (roles.includes("ROLE_ADMIN")) {
      console.log("[LoginPage] Redireccionando a /admin");
      navigate("/admin", { replace: true });
    } else if (roles.includes("ROLE_VETERINARIO")) {
      console.log("[LoginPage] Redireccionando a /veterinario");
      navigate("/veterinario", { replace: true });
    } else if (roles.includes("ROLE_AUXILIAR")) {
      console.log("[LoginPage] Redireccionando a /auxiliar");
      navigate("/auxiliar", { replace: true });
    } else if (roles.includes("ROLE_CLIENTE")) {
      console.log("[LoginPage] Redireccionando a /cliente");
      navigate("/cliente", { replace: true });
    } else {
      console.warn("[LoginPage] Rol no reconocido:", roles);
      navigate("/", { replace: true });
    }
  }, [user, navigate]);

  // ======================================================
  // MODAL DE SERVICIO NO DISPONIBLE
  // ======================================================

  // Este efecto se ejecuta cuando cambia el estado
  // servicioNoDisponible.
  //
  // showModal() permite abrir un dialog nativo de HTML
  // y bloquear temporalmente la interacción con el fondo.

  useEffect(() => {
    const modal = modalRef.current;

    if (servicioNoDisponible && modal && !modal.open) {
      modal.showModal();
    }
  }, [servicioNoDisponible]);

  // ======================================================
  // REGRESAR A LA PÁGINA PRINCIPAL
  // ======================================================

  // Función utilizada por el botón cerrar del formulario
  // y por el modal de servicio no disponible.

  const volverInicio = () => {
    // Cerramos el modal si se encuentra abierto.
    if (modalRef.current?.open) {
      modalRef.current.close();
    }

    // Redireccionamos a la página principal.
    navigate("/", { replace: true });
  };

  // ======================================================
  // AUTENTICACIÓN DEL USUARIO
  // ======================================================

  // Función que se ejecuta cuando el formulario es válido
  // y se envían las credenciales al backend.

  const onSubmit = async (data) => {
    // Limpiamos los errores de intentos anteriores.
    setError("");

    try {
      // Adaptamos los datos del formulario al DTO
      // que espera nuestro backend de Spring Boot.
      const payload = {
        username: data.identificador.trim(),
        password: data.password,
      };

      // Llamamos al servicio de autenticación.
      const response = await loginUsuario(payload);

      // Guardamos la información del usuario autenticado
      // en el contexto global: usuario, roles y token.
      login(response);

      // Al actualizarse el estado user, se ejecutará
      // automáticamente el useEffect de redirección.
    } catch (err) {
      // Verificamos si el servicio está disponible.
      if (err?.unavailable) {
        setServicioNoDisponible(true);
      } else {
        // Mostramos los errores de autenticación.
        setError(err.message || "Error al iniciar sesión");
      }
    } finally {
      // Limpiamos y ocultamos la contraseña.
      resetField("password");
      setShowPassword(false);
    }
  };

  // Evita mostrar el formulario cuando ya existe una sesión.
  // El useEffect se encargará de redireccionar al usuario.
  if (user) return null;

  // ======================================================
  // INTERFAZ GRÁFICA DEL LOGIN
  // ======================================================

  return (
    <div className="min-h-screen flex relative">
      {/* Botón cerrar: regresar a la página principal */}

      <button
        type="button"
        onClick={volverInicio}
        disabled={isSubmitting}
        className="absolute top-4 right-4 z-10 w-10 h-10 bg-white rounded-full shadow-lg flex items-center justify-center hover:bg-gray-100 transition-colors disabled:opacity-50"
        aria-label="Cerrar"
      >
        <X className="w-6 h-6 text-gray-600" />
      </button>

      {/* Formulario */}

      <div className="flex-1 flex items-center justify-center px-4 sm:px-6 lg:px-8 bg-white">
        <div className="w-full max-w-md space-y-8">
          {/* Header: identidad visual de la aplicación */}

          <div className="text-center">
            <div className="flex items-center justify-center gap-2 mb-6">
              <div className="w-14 h-14 bg-[#21D196] rounded-full flex items-center justify-center text-white">
                🐾
              </div>

              <div className="text-left">
                <h1 className="font-bold text-2xl text-gray-900">VetCare</h1>

                <p className="text-xs text-gray-600">Clínica Veterinaria</p>
              </div>
            </div>

            <h2 className="text-3xl text-gray-900 mb-2">
              Bienvenido a VetCare
            </h2>

            <p className="text-gray-600">
              Ingresa tus credenciales para acceder al sistema
            </p>
          </div>

          {/* Error general de autenticación */}

          {/* Renderización condicional:
              el mensaje se muestra únicamente cuando
              el estado error contiene información. */}

          {error && (
            <div
              role="alert"
              className="bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2"
            >
              <AlertCircle className="w-5 h-5 text-red-600 shrink-0" />

              <p className="text-sm text-red-800">{error}</p>
            </div>
          )}

          {/* FORM: formulario de autenticación */}

          {/* handleSubmit ejecuta primero las validaciones
              de Zod y posteriormente llama a onSubmit
              cuando los datos son válidos. */}

          <form
            onSubmit={handleSubmit(onSubmit)}
            className="space-y-6"
            noValidate
          >
            {/* Usuario o Email */}

            <div>
              <label
                htmlFor="identificador"
                className="block text-sm text-gray-700 mb-2"
              >
                Usuario o Email
              </label>

              <div className="relative">
                <div className="absolute left-3 top-3">
                  <Mail className="h-5 w-5 text-gray-400" />
                </div>

                {/* register vincula el input con React Hook Form.
                    El operador spread (...) incorpora las
                    propiedades necesarias para controlar el campo. */}

                <input
                  id="identificador"
                  type="text"
                  autoComplete="username"
                  {...register("identificador")}
                  disabled={isSubmitting || servicioNoDisponible}
                  aria-invalid={Boolean(errors.identificador)}
                  className="w-full pl-10 pr-3 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196]"
                  placeholder="usuario o correo"
                />
              </div>

              {/* Error de validación del identificador */}

              {errors.identificador && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.identificador.message}
                </p>
              )}
            </div>

            {/* Password */}

            <div>
              <label
                htmlFor="password"
                className="block text-sm text-gray-700 mb-2"
              >
                Contraseña
              </label>

              <div className="relative">
                <div className="absolute left-3 top-3">
                  <Lock className="h-5 w-5 text-gray-400" />
                </div>

                {/* Operador ternario:
                    permite cambiar dinámicamente el tipo
                    de input según el estado showPassword. */}

                <input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  autoComplete="current-password"
                  {...register("password")}
                  disabled={isSubmitting || servicioNoDisponible}
                  aria-invalid={Boolean(errors.password)}
                  className="w-full pl-10 pr-10 py-3 border rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196]"
                  placeholder="••••••••"
                />

                {/* Botón mostrar u ocultar contraseña */}

                <button
                  type="button"
                  onClick={() => setShowPassword((previous) => !previous)}
                  className="absolute right-3 top-3 text-gray-500"
                  aria-label={
                    showPassword ? "Ocultar contraseña" : "Mostrar contraseña"
                  }
                >
                  {showPassword ? (
                    <EyeOff className="w-5 h-5" />
                  ) : (
                    <Eye className="w-5 h-5" />
                  )}
                </button>
              </div>

              {/* Error de validación de la contraseña */}

              {errors.password && (
                <p className="text-red-500 text-sm mt-1">
                  {errors.password.message}
                </p>
              )}

              {/* Opciones adicionales de autenticación */}

              <div className="flex items-center justify-between mt-3">
                <div className="flex items-center">
                  {/* Recordarme:
                      se conserva el elemento visual.
                      Pendiente implementar la persistencia
                      de sesión desde AuthContext. */}

                  <input
                    id="remember-me"
                    name="remember-me"
                    type="checkbox"
                    disabled
                    className="h-4 w-4 text-[#21D196] focus:ring-[#21D196] border-gray-300 rounded"
                  />

                  <label
                    htmlFor="remember-me"
                    className="ml-2 block text-sm text-gray-400"
                    title="Funcionalidad próximamente disponible"
                  >
                    Recordarme
                  </label>
                </div>

                {/* Recuperación de contraseña:
                    se habilitará cuando exista el endpoint
                    correspondiente en Spring Boot. */}

                <div className="text-sm">
                  <button
                    type="button"
                    disabled
                    className="text-gray-400 cursor-not-allowed"
                    title="Funcionalidad próximamente disponible"
                  >
                    ¿Olvidaste tu contraseña?
                  </button>
                </div>
              </div>
            </div>

            {/* Submit: botón de inicio de sesión */}

            {/* isSubmitting permite deshabilitar el botón
                mientras se procesa la petición asíncrona,
                evitando múltiples envíos del formulario. */}

            <button
              type="submit"
              disabled={isSubmitting || servicioNoDisponible}
              className="w-full py-3 text-white bg-[#21D196] rounded-lg hover:bg-[#1AB57F] transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
            >
              {isSubmitting ? "Ingresando..." : "Iniciar Sesión"}
            </button>
          </form>

          {/* Registro: navegación al formulario
              de creación de una nueva cuenta. */}

          <p className="text-center text-sm text-gray-600">
            ¿No tienes cuenta?{" "}
            <button
              type="button"
              onClick={() => navigate("/registro")}
              disabled={isSubmitting}
              className="text-[#21D196] hover:underline"
            >
              Regístrate aquí
            </button>
          </p>
        </div>
      </div>

      {/* Imagen: sección visual complementaria.
          Se oculta en dispositivos pequeños mediante
          las clases responsive de Tailwind CSS. */}

      <div className="hidden lg:block lg:flex-1 relative bg-gradient-to-br from-emerald-50 to-green-50">
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <div className="max-w-lg">
            <div className="rounded-3xl overflow-hidden shadow-2xl mb-8">
              {/* Componente reutilizable encargado de mostrar
                  una imagen y gestionar posibles errores
                  durante su carga. */}

              <ImageWithFallback
                src="https://images.unsplash.com/photo-1571063343491-7359c0d47aa1?crop=entropy&cs=tinysrgb&fit=max&fm=jpg&ixid=M3w3Nzg4Nzd8MHwxfHNlYXJjaHwxfHxkb2clMjBjYXQlMjB0b2dldGhlcnxlbnwxfHx8fDE3NzEzNjEwNzl8MA&ixlib=rb-4.1.0&q=80&w=1080&utm_source=figma&utm_medium=referral"
                alt="Mascotas felices"
                className="w-full h-96 object-cover"
              />
            </div>

            <div className="text-center space-y-4">
              <h3 className="text-3xl text-gray-900">
                Cuidamos de tus{" "}
                <span className="text-[#21D196]">Mejores Amigos</span>
              </h3>

              <p className="text-lg text-gray-600">
                Accede al sistema de gestión de VetCare para administrar citas,
                historiales médicos y más.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* =================================================
          MODAL DE SERVICIO NO DISPONIBLE
          ================================================= */}

      {/* dialog es un elemento nativo de HTML.
          No requiere instalar librerías adicionales.

          ref permite acceder al elemento mediante useRef.

          onCancel controla el comportamiento cuando
          el usuario presiona la tecla Escape. */}

      <dialog
        ref={modalRef}
        aria-labelledby="modal-error-title"
        aria-describedby="modal-error-description"
        onCancel={(event) => {
          event.preventDefault();

          volverInicio();
        }}
        className="m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl p-8 shadow-2xl backdrop:bg-black/60"
      >
        <div className="text-center">
          {/* Icono de advertencia */}

          <div className="w-20 h-20 bg-amber-100 rounded-full flex items-center justify-center mx-auto mb-5">
            <AlertTriangle className="w-10 h-10 text-amber-600" />
          </div>

          {/* Título del modal */}

          <h2
            id="modal-error-title"
            className="text-2xl font-bold text-gray-900 mb-3"
          >
            Inicio de sesión no disponible
          </h2>

          {/* Mensaje informativo para el usuario */}

          <p id="modal-error-description" className="text-gray-600 mb-4">
            En este momento no es posible iniciar sesión debido a inconvenientes
            de conexión con nuestros servicios.
          </p>

          <p className="text-sm text-gray-500 mb-6">
            Por favor, inténtalo nuevamente más tarde. Agradecemos tu
            comprensión.
          </p>

          {/* Botón para regresar a la página principal */}

          <button
            type="button"
            onClick={volverInicio}
            className="w-full flex items-center justify-center gap-2 py-3 px-4 bg-[#21D196] hover:bg-[#1AB57F] text-emerald-950 font-semibold rounded-xl transition-colors"
          >
            <Home className="w-5 h-5" />
            Volver a la página principal
          </button>
        </div>
      </dialog>
    </div>
  );
}
