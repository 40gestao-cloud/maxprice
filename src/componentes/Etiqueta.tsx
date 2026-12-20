import type { ReactNode } from 'react'

/** Etiqueta de preço, o símbolo do MaxPrice: pontas cortadas e o furo do cordão. */
export const Etiqueta = ({ children }: { children: ReactNode }) => (
  <div className="etiqueta-base">
    <section className="etiqueta relative bg-marca py-6 pr-20 pl-5 text-white sm:py-8 sm:pr-28 sm:pl-8">
      {children}
      <span
        aria-hidden
        className="absolute top-1/2 right-6 size-7 -translate-y-1/2 rounded-full bg-fundo ring-4 ring-marca-escura sm:right-9 sm:size-9"
      />
    </section>
  </div>
)

export const EtiquetaMini = ({ children }: { children: ReactNode }) => (
  <span className="etiqueta-base shrink-0">
    <span className="etiqueta flex items-center gap-2 bg-marca py-2 pr-2 pl-2.5 sm:py-2.5 sm:pr-2.5 sm:pl-3.5 font-extrabold whitespace-nowrap text-white [--corte:0.9rem] sm:gap-4 sm:text-xl">
      {children}
      <span
        aria-hidden
        className="size-2.5 sm:size-3 rounded-full bg-white ring-2 ring-marca-escura"
      />
    </span>
  </span>
)
