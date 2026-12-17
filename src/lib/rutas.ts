// Con trailingSlash activado las rutas llegan como "/precios/"; la raiz se queda en "/".
export const normalizar = (ruta: string) => ruta.replace(/\/+$/, "") || "/";
