// Reglas del formulario de contacto, sin depender de React ni del DOM, para
// poder probarlas por separado.

export const MENSAJES = {
  nombre: "Escribe tu nombre.",
  email: "Escribe un correo válido.",
  mensaje: "Cuéntanos brevemente qué quieres medir.",
  privacidad: "Necesitamos tu consentimiento para responderte.",
} as const;

export type Campo = keyof typeof MENSAJES;

export const esCampoValidable = (nombre: string): nombre is Campo => nombre in MENSAJES;

export const esEmailValido = (valor: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(valor);

// Primera palabra del nombre, para el saludo: "  Ana López" -> "Ana".
export const primerNombre = (nombre: string) => nombre.trim().split(/\s+/)[0];

type Control = { name: string; type: string; value: string; checked?: boolean };

// La casilla debe estar marcada, el correo tener formato válido y el resto no
// puede quedar en blanco.
export function esCampoValido({ name, type, value, checked }: Control) {
  if (type === "checkbox") return Boolean(checked);
  if (name === "email") return esEmailValido(value.trim());
  return value.trim().length > 0;
}
