const URL = "http://localhost:8080/api/clientes";

// Registrar un nuevo cliente
export const registrarCliente = async (cliente) => {
  const response = await fetch(`${URL}/crear`, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Accept: "application/json",
    },
    body: JSON.stringify(cliente),
  });

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    throw new Error(
      data?.message ||
        data?.detail ||
        data?.mensaje ||
        `Error al registrar el cliente (${response.status})`,
    );
  }

  return data;
};
