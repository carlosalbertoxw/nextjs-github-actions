"use client";

import Link from "next/link";
import { useState } from "react";

// Conmutador mensual / anual y las tarjetas de plan.
// Comparten estado, así que viven en el mismo componente aunque el maquetado
// los reparta en dos secciones.

type Periodo = "mensual" | "anual";

type Plan = {
  nombre: string;
  descripcion: string;
  insignia?: string;
  destacado?: boolean;
  // Los planes sin importe muestran un texto fijo y su propia nota.
  importes?: Record<Periodo, number>;
  precioTexto?: string;
  nota?: string;
  cta: { texto: string; clase: string };
  caracteristicas: string[];
};

const PLANES: Plan[] = [
  {
    nombre: "Inicio",
    descripcion: "Para un equipo que empieza a medir en serio.",
    importes: { mensual: 290, anual: 232 },
    cta: { texto: "Empezar prueba", clase: "boton--fantasma" },
    caracteristicas: [
      "Hasta 10 usuarios",
      "5 conectores",
      "Paneles ilimitados",
      "Actualización diaria de datos",
      "Soporte por correo",
    ],
  },
  {
    nombre: "Equipo",
    descripcion: "Cuando varias áreas dependen de los mismos números.",
    insignia: "El más contratado",
    destacado: true,
    importes: { mensual: 740, anual: 592 },
    cta: { texto: "Pedir una demo", clase: "boton--primario" },
    caracteristicas: [
      "Hasta 50 usuarios",
      "20 conectores",
      "Modelado de indicadores incluido",
      "Actualización cada hora",
      "Alertas en Slack y Teams",
      "Canal de soporte compartido",
    ],
  },
  {
    nombre: "Corporativo",
    descripcion: "Varias sedes, auditoría y requisitos propios.",
    precioTexto: "A medida",
    nota: "Contrato anual",
    cta: { texto: "Hablar con ventas", clase: "boton--fantasma" },
    caracteristicas: [
      "Usuarios ilimitados",
      "Conectores a medida",
      "Actualización en tiempo real",
      "Inicio de sesión único (SSO)",
      "Registro de auditoría",
      "Acuerdo de nivel de servicio firmado",
    ],
  },
];

const formateador = new Intl.NumberFormat("es-ES");

const NOTA: Record<Periodo, string> = {
  mensual: "Facturado mensualmente",
  anual: "Facturado anualmente · 20 % de descuento",
};

export function Planes() {
  const [periodo, setPeriodo] = useState<Periodo>("mensual");

  const opcion = (valor: Periodo) => ({
    type: "button" as const,
    className: valor === periodo ? "conmutador__opcion es-activa" : "conmutador__opcion",
    "aria-pressed": valor === periodo,
    onClick: () => setPeriodo(valor),
  });

  return (
    <>
      <section className="portada">
        <div className="contenedor contenedor--estrecho">
          <p className="antetitulo">Precios</p>
          <h1>Precio público, sin llamada previa</h1>
          <p className="entradilla">
            Todos los planes incluyen paneles ilimitados y actualizaciones. Cifras ficticias, solo
            para la demo.
          </p>

          <div className="conmutador" role="group" aria-label="Periodo de facturación">
            <button {...opcion("mensual")}>Mensual</button>
            <button {...opcion("anual")}>
              Anual <span className="pastilla">-20 %</span>
            </button>
          </div>
        </div>
      </section>

      <section className="seccion seccion--sin-tope">
        <div className="contenedor">
          <div className="rejilla rejilla--3 rejilla--planes">
            {PLANES.map((plan) => (
              <article
                key={plan.nombre}
                className={plan.destacado ? "plan plan--destacado" : "plan"}
                data-revelar
              >
                {plan.insignia && <p className="plan__insignia">{plan.insignia}</p>}
                <h2 className="plan__nombre">{plan.nombre}</h2>
                <p className="plan__descripcion">{plan.descripcion}</p>

                {plan.importes ? (
                  <p className="plan__precio">
                    <span className="plan__moneda">€</span>
                    <span>{formateador.format(plan.importes[periodo])}</span>
                    <span className="plan__periodo">/ mes</span>
                  </p>
                ) : (
                  <p className="plan__precio plan__precio--texto">{plan.precioTexto}</p>
                )}

                <p className="plan__nota">{plan.nota ?? NOTA[periodo]}</p>

                <Link className={`boton ${plan.cta.clase} boton--bloque`} href="/contacto">
                  {plan.cta.texto}
                </Link>

                <ul className="lista-marcas">
                  {plan.caracteristicas.map((caracteristica) => (
                    <li key={caracteristica}>{caracteristica}</li>
                  ))}
                </ul>
              </article>
            ))}
          </div>
        </div>
      </section>
    </>
  );
}
