import type { ReactNode } from "react";

// Ficha de caso de éxito: la columna lateral llega por props y el relato como
// children, para que cada caso pueda escribirlo con su propio formato.
type Props = {
  sector: string;
  nombre: string;
  resumen: string;
  metricas: { etiqueta: string; valor: string }[];
  children: ReactNode;
};

export function Caso({ sector, nombre, resumen, metricas, children }: Props) {
  return (
    <article className="caso" data-revelar>
      <div className="caso__lateral">
        <p className="caso__sector">{sector}</p>
        <h2>{nombre}</h2>
        <p className="caso__resumen">{resumen}</p>
        <dl className="caso__metricas">
          {metricas.map((metrica) => (
            <div key={metrica.etiqueta}>
              <dt>{metrica.etiqueta}</dt>
              <dd>{metrica.valor}</dd>
            </div>
          ))}
        </dl>
      </div>
      <div className="caso__cuerpo">{children}</div>
    </article>
  );
}
