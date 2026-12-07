const URL = "http://localhost:8080/api/ciudades";

// Consultar ciudades por departamento
export const listarCiudadesPorDepartamento = async (codigo, signal) => {

    const response = await fetch(
        `${URL}/departamento/${codigo}`,
        { signal }
    );

    if (!response.ok) {
        throw new Error("Error al consultar las ciudades");
    }

    return await response.json();
};