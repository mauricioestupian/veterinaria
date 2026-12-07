import { registrarCliente } from '../../api/clientes';
import { documentTypes } from '../../api/tiposDocumento';
import { useEffect, useId, useState, useRef } from 'react';
import { listarDepartamentos } from '../../api/departamentos';
import { listarCiudadesPorDepartamento } from '../../api/ciudades';
import { Eye, EyeOff, Lock, Mail, User, MapPin, CreditCard, AlertCircle, CheckCircle } from 'lucide-react';

function validarCatalogo(data) {
    if (!Array.isArray(data) || !data.length || data.some(item => !item || item.codigo == null || !String(item.codigo).trim() || typeof item.nombre !== 'string' || !item.nombre.trim())) {
        throw new Error('Catálogo de ubicación no disponible');
    }
    return data;
}

function RegisterSection({ id, icon: Icon, title, description, children }) {
    return (
        <section aria-labelledby={id} className="min-w-0 rounded-2xl border border-emerald-950/10 bg-white p-5 shadow-sm sm:p-6">
            <div className="mb-5 flex items-start gap-3">
                <span className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-emerald-100 text-emerald-900">
                    <Icon aria-hidden="true" className="size-5"/>
                </span>
                <div>
                    <h2 id={id} className="text-lg font-semibold text-emerald-950">{title}</h2>
                    <p className="mt-1 text-sm text-gray-600">{description}</p>
                </div>
            </div>
            {children}
        </section>
    );
}

export function ClientRegistrationForm({ clientType = '1', onDismiss, dismissLabel = 'Cerrar' } = {}) {
    const formId = useId();
    const modalRef = useRef(null);
    const modalErrorRef = useRef(null);
    const envioEnCurso = useRef(false);
    const [showPassword, setShowPassword] = useState(false);
    const [registered, setRegistered] = useState(false);
    const [clienteRegistrado, setClienteRegistrado] = useState(null);
    const [submitting, setSubmitting] = useState(false);
    const [error, setError] = useState('');
    const [departamentos, setDepartamentos] = useState([]);
    const [ciudades, setCiudades] = useState([]);
    const [cargandoDepartamentos, setCargandoDepartamentos] = useState(true);
    const [cargandoCiudades, setCargandoCiudades] = useState(false);
    const [errorUbicacion, setErrorUbicacion] = useState('');
    const [formData, setFormData] = useState({
        nombre: '',
        apellido: '',
        documento: {
            tipo: documentTypes[0]?.value ?? '',
            numero: ''
        },
        direccion: {
            calle: '',
            departamento: '',
            ciudad: ''
        },
        email: '',
        telefono: '',
        password: ''
    });
    // Consultar departamentos al montar el formulario.
    useEffect(() => {
        const controller = new AbortController();
        const timeout = setTimeout(() => {
            setErrorUbicacion('Tiempo de espera agotado');
            setCargandoDepartamentos(false);
            controller.abort();
        }, 10000);
        listarDepartamentos(controller.signal)
            .then(validarCatalogo)
            .then(data => { if (!controller.signal.aborted) setDepartamentos(data); })
            .catch(error => {
                if (!controller.signal.aborted) setErrorUbicacion(error.message || 'No fue posible consultar la ubicación');
            })
            .finally(() => {
                clearTimeout(timeout);
                if (!controller.signal.aborted) setCargandoDepartamentos(false);
            });
        return () => { clearTimeout(timeout); controller.abort(); };
    }, []);

    const codigoDepartamento = formData.direccion.departamento;

    // Consultar ciudades cuando cambia el departamento.
    useEffect(() => {
        if (!codigoDepartamento) return;
        const controller = new AbortController();
        const timeout = setTimeout(() => {
            setErrorUbicacion('Tiempo de espera agotado');
            setCargandoCiudades(false);
            controller.abort();
        }, 10000);
        listarCiudadesPorDepartamento(codigoDepartamento, controller.signal)
            .then(validarCatalogo)
            .then(data => { if (!controller.signal.aborted) setCiudades(data); })
            .catch(error => {
                if (!controller.signal.aborted) setErrorUbicacion(error.message || 'No fue posible consultar la ubicación');
            })
            .finally(() => {
                clearTimeout(timeout);
                if (!controller.signal.aborted) setCargandoCiudades(false);
            });
        return () => { clearTimeout(timeout); controller.abort(); };
    }, [codigoDepartamento]);

    const cambiarDepartamento = (e) => {
        const codigo = e.target.value;
        setCiudades([]);
        setErrorUbicacion('');
        setCargandoCiudades(Boolean(codigo));
        setFormData(current => ({
            ...current,
            direccion: { ...current.direccion, departamento: codigo, ciudad: '' }
        }));
    };

    useEffect(() => {
        if (registered && modalRef.current && !modalRef.current.open) modalRef.current.showModal();
    }, [registered]);

    useEffect(() => {
        if (errorUbicacion && modalErrorRef.current && !modalErrorRef.current.open) {
            modalErrorRef.current.showModal();
        }
    }, [errorUbicacion]);

    const volverInicio = () => {
        window.location.replace('/');
    };

    const cerrarConfirmacion = () => {
        modalRef.current?.close();
        setRegistered(false);
        setClienteRegistrado(null);
        setCiudades([]);
        setFormData({ nombre: "", apellido: "", documento: { tipo: documentTypes[0]?.value ?? "", numero: "" }, direccion: { calle: "", departamento: "", ciudad: "" }, email: "", telefono: "", password: "" });
        onDismiss?.();
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setError('');
        if (errorUbicacion || cargandoDepartamentos || cargandoCiudades ||
            !ciudades.some(ciudad => String(ciudad.codigo) === formData.direccion.ciudad)) {
            setError('Seleccione un departamento y una ciudad válidos.');
            return;
        }
        const registrationData = {
            id: 0,
            nomb: formData.nombre.trim(),
            apell: formData.apellido.trim(),
            direc: formData.direccion.calle.trim(),
            tele: formData.telefono.replace(/\s/g, ""),
            tipoDoc: String(formData.documento.tipo),
            numDoc: formData.documento.numero.trim(),
            ciudad: formData.direccion.ciudad.trim(),
            user: formData.email.trim(),
            password: formData.password,
            tipCli: String(clientType)
        };
        if (envioEnCurso.current) return;
        if (!registrationData.nomb || !registrationData.apell || !registrationData.direc || !registrationData.numDoc || !registrationData.tele) {
            setError("Complete los campos obligatorios.");
            return;
        }
        envioEnCurso.current = true;
        setSubmitting(true);
        try {
            const response = await registrarCliente(registrationData);
            setClienteRegistrado(response);
            setFormData(current => ({ ...current, password: '' }));
            setRegistered(true);
        } catch (error) {
            setError(error.message);
        } finally {
            envioEnCurso.current = false;
            setSubmitting(false);
        }
    };
    if (errorUbicacion) {
        return (
            <dialog ref={modalErrorRef} aria-labelledby={`${formId}-no-disponible`}
                aria-describedby={`${formId}-aviso`} onCancel={e => e.preventDefault()}
                className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 shadow-xl backdrop:bg-black/50">
                <div className="p-8 text-center">
                    <div className="mx-auto mb-4 flex size-20 items-center justify-center rounded-full bg-amber-100">
                        <AlertCircle aria-hidden="true" className="size-12 text-amber-600" />
                    </div>
                    <h2 id={`${formId}-no-disponible`} className="mb-3 text-2xl font-bold text-gray-900">Registro no disponible</h2>
                    <p id={`${formId}-aviso`} className="mb-6 text-gray-600">
                        En este momento no es posible realizar el registro debido a inconvenientes de conexión con nuestros servicios. Por favor, inténtalo nuevamente más tarde. Agradecemos tu comprensión.
                    </p>
                    <button type="button" autoFocus onClick={volverInicio}
                        className="min-h-11 w-full rounded-xl bg-[#21D196] px-4 py-3 font-semibold text-emerald-950 hover:bg-[#1AB57F]">
                        Volver a la página principal
                    </button>
                </div>
            </dialog>
        );
    }
    if (registered) {
        return (<dialog ref={modalRef} aria-labelledby={`${formId}-exito`} onCancel={e => { e.preventDefault(); cerrarConfirmacion(); }} className="fixed inset-0 m-auto w-[calc(100%-2rem)] max-w-md rounded-2xl bg-white p-0 shadow-xl backdrop:bg-black/50">
        <div className="bg-white rounded-2xl p-8 max-w-md w-full text-center">
          <div className="w-20 h-20 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4">
            <CheckCircle className="w-12 h-12 text-green-600"/>
          </div>
          <h2 id={`${formId}-exito`} className="text-2xl font-bold text-gray-900 mb-2">¡Registro exitoso!</h2>
          <p className="text-gray-600 mb-4">
            Bienvenido(a), {clienteRegistrado?.nomb} {clienteRegistrado?.apell}. Tu cuenta ha sido creada correctamente.
          </p>
          <div className="bg-emerald-50 rounded-xl p-4 text-left text-sm text-gray-700 space-y-2 mb-5">
            <p><strong>Código de cliente: </strong>{clienteRegistrado?.id}</p>
            <p><strong>Departamento: </strong>{clienteRegistrado?.departamento}</p>
            <p><strong>Ciudad: </strong>{clienteRegistrado?.ciudad}</p>
            <p><strong>Tipo de cliente: </strong>{clienteRegistrado?.tipCli}</p>
            <p><strong>Puntos acumulados: </strong>{clienteRegistrado?.pts}</p>
          </div>
          <button type="button" autoFocus onClick={cerrarConfirmacion} className="min-h-11 rounded-lg bg-[#21D196] px-4 text-gray-900 focus-visible:outline-2 focus-visible:outline-offset-2">
            {dismissLabel}
          </button>
        </div>
      </dialog>);
    }
    return (<>
        {/* Error Message */}
        {error && (<div role="alert" className="mb-6 bg-red-50 border border-red-200 rounded-lg p-4 flex items-center gap-2">
            <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0"/>
            <p className="text-sm text-red-800">{error}</p>
          </div>)}

        {/* Registration Form */}
        <form aria-busy={submitting} onSubmit={handleSubmit}>
          <div className="grid gap-4 lg:grid-cols-2">
            {/* Información Personal */}
            <RegisterSection id={`${formId}-registro-personal`} icon={User} title="Datos personales" description="Indica tu nombre y apellido.">
              <div className="grid gap-4">
                <div>
                  <label htmlFor={`${formId}-nombre`} className="block text-sm font-medium text-gray-700 mb-2">
                    Nombre *
                  </label>
                  <input id={`${formId}-nombre`} required type="text" value={formData.nombre} onChange={(e) => setFormData({ ...formData, nombre: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="Mauricio"/>
                </div>
                <div>
                  <label htmlFor={`${formId}-apellido`} className="block text-sm font-medium text-gray-700 mb-2">
                    Apellido *
                  </label>
                  <input id={`${formId}-apellido`} required type="text" value={formData.apellido} onChange={(e) => setFormData({ ...formData, apellido: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="Estupiñan"/>
                </div>
              </div>
            </RegisterSection>

            {/* Documento */}
            <RegisterSection id={`${formId}-registro-documento`} icon={CreditCard} title="Documento de identidad" description="Selecciona el tipo e ingresa el número.">
              <div className="grid gap-4">
                <div>
                  <label htmlFor={`${formId}-docTipo`} className="block text-sm font-medium text-gray-700 mb-2">
                    Tipo de Documento *
                  </label>
                  <select id={`${formId}-docTipo`} required value={formData.documento.tipo} onChange={(e) => setFormData({
            ...formData,
            documento: { ...formData.documento, tipo: e.target.value }
        })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent">
                    {documentTypes.map(type => (<option key={type.value} value={type.value}>{type.label}</option>))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${formId}-docNumero`} className="block text-sm font-medium text-gray-700 mb-2">
                    Número de Documento *
                  </label>
                  <input id={`${formId}-docNumero`} required type="text" value={formData.documento.numero} onChange={(e) => setFormData({
            ...formData,
            documento: { ...formData.documento, numero: e.target.value }
        })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="7318214"/>
                </div>
              </div>
            </RegisterSection>

            {/* Dirección */}
            <RegisterSection id={`${formId}-registro-contacto`} icon={MapPin} title="Contacto" description="Ingresa tu dirección y teléfono.">
              <div className="grid gap-4">
                <div>
                  <label htmlFor={`${formId}-calle`} className="block text-sm font-medium text-gray-700 mb-2">
                    Calle / Dirección *
                  </label>
                  <input id={`${formId}-calle`} required type="text" value={formData.direccion.calle} onChange={(e) => setFormData({
            ...formData,
            direccion: { ...formData.direccion, calle: e.target.value }
        })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="Calle 123"/>
                </div>
                <div>
                  <label htmlFor={`${formId}-departamento`} className="block text-sm font-medium text-gray-700 mb-2">
                    Departamento *
                  </label>
                  <select id={`${formId}-departamento`} required value={codigoDepartamento}
                    onChange={cambiarDepartamento} disabled={cargandoDepartamentos}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed">
                    <option value="">{cargandoDepartamentos ? 'Cargando departamentos…' : 'Seleccione un departamento'}</option>
                    {departamentos.map(departamento => (
                      <option key={departamento.codigo} value={departamento.codigo}>{departamento.nombre}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label htmlFor={`${formId}-ciudad`} className="block text-sm font-medium text-gray-700 mb-2">
                    Ciudad *
                  </label>
                  <select id={`${formId}-ciudad`} required value={formData.direccion.ciudad}
                    onChange={e => setFormData(current => ({
                      ...current,
                      direccion: { ...current.direccion, ciudad: e.target.value }
                    }))}
                    disabled={!codigoDepartamento || cargandoCiudades}
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent disabled:bg-gray-100 disabled:cursor-not-allowed">
                    <option value="">{!codigoDepartamento ? 'Primero seleccione un departamento' : cargandoCiudades ? 'Cargando ciudades…' : 'Seleccione una ciudad'}</option>
                    {ciudades.map(ciudad => (
                      <option key={ciudad.codigo} value={ciudad.codigo}>{ciudad.nombre}</option>
                    ))}
                  </select>
                </div>
                {errorUbicacion && <p role="alert" className="text-sm text-red-800">{errorUbicacion}</p>}
                <div>
                  <label htmlFor={`${formId}-telefono`} className="block text-sm font-medium text-gray-700 mb-2">
                    Teléfono *
                  </label>
                  <input id={`${formId}-telefono`} required type="tel" autoComplete="tel" value={formData.telefono} onChange={(e) => setFormData({ ...formData, telefono: e.target.value })} className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="+573001234567"/>
                </div>
              </div>
            </RegisterSection>

            {/* Credenciales */}
            <RegisterSection id={`${formId}-registro-acceso`} icon={Lock} title="Acceso" description="Tu correo electrónico será tu usuario.">
              <div className="grid gap-4">
                <div>
                  <label htmlFor={`${formId}-email`} className="block text-sm font-medium text-gray-700 mb-2">
                    Correo electrónico (usuario) *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Mail className="h-5 w-5 text-gray-400"/>
                    </div>
                    <input id={`${formId}-email`} required type="email" value={formData.email} onChange={(e) => setFormData({ ...formData, email: e.target.value })} className="block w-full pl-10 pr-3 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="juan@mail.com"/>
                  </div>
                </div>
                <div>
                  <label htmlFor={`${formId}-password`} className="block text-sm font-medium text-gray-700 mb-2">
                    Contraseña *
                  </label>
                  <div className="relative">
                    <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
                      <Lock className="h-5 w-5 text-gray-400"/>
                    </div>
                    <input id={`${formId}-password`} required minLength={8} autoComplete="new-password" type={showPassword ? 'text' : 'password'} value={formData.password} onChange={(e) => setFormData({ ...formData, password: e.target.value })} className="block w-full pl-10 pr-12 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#21D196] focus:border-transparent" placeholder="••••••••"/>
                    <button type="button" aria-label={showPassword ? 'Ocultar contraseña' : 'Mostrar contraseña'} onClick={() => setShowPassword(!showPassword)} className="absolute inset-y-0 right-0 min-w-11 flex items-center justify-center focus-visible:outline-2 focus-visible:outline-offset-2">
                      {showPassword ? (<EyeOff className="h-5 w-5 text-gray-400 hover:text-gray-600"/>) : (<Eye className="h-5 w-5 text-gray-400 hover:text-gray-600"/>)}
                    </button>
                  </div>
                </div>
              </div>
            </RegisterSection>
          </div>
          <div className="mt-5 flex flex-col gap-3 rounded-2xl border border-emerald-950/10 bg-white p-4 sm:flex-row sm:items-center sm:justify-between sm:px-6">
              <div className="space-y-1 text-sm text-gray-700">
                <p className="font-semibold">Registro de cliente</p>
                <p>Los campos marcados con * son obligatorios.</p>
              </div>
              <button type="submit" disabled={submitting || cargandoDepartamentos || cargandoCiudades || !formData.direccion.ciudad} className="min-h-11 rounded-xl bg-[#21D196] px-6 py-3 text-sm font-semibold text-emerald-950 hover:bg-[#1AB57F] focus-visible:outline-2 focus-visible:outline-offset-2 disabled:cursor-wait disabled:bg-emerald-100">
                {submitting ? 'Registrando…' : 'Registrarse'}
              </button>
          </div>
        </form>
    </>);
}

export default ClientRegistrationForm;
