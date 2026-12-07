const URL = "http://localhost:8080/api/departamentos";

// Consultar todos los departamentos
export const listarDepartamentos = async (signal) => {

    const response = await fetch(URL, { signal });

    if (!response.ok) {
        throw new Error("Error al consultar los departamentos");
    }

    return await response.json();
};