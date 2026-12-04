import type { ReactNode } from 'react';

// Logo da ONG parceira (Grupamento Ambiental do Agreste e Sertão), presente
// em todas as impressões ao lado da identificação do sistema.
export const LOGO_ONG_SRC = '/logo-ong.png';
export const LOGO_ONG_ALT = 'Logo do Grupamento Ambiental do Agreste e Sertão';

interface PrintBrandHeaderProps {
  subtitle: string;
  // Conteúdo à direita, antes da logo (ex.: número de registro).
  aside?: ReactNode;
}

export function PrintBrandHeader({ subtitle, aside }: PrintBrandHeaderProps) {
  return (
    <div className="flex items-center justify-between gap-4 border-b-2 border-orange-600 pb-3">
      <div>
        <h1 className="text-xl font-extrabold uppercase tracking-tight text-orange-600">
          SOS Bicho Solto
        </h1>
        <p className="mt-0.5 text-xs text-neutral-500">{subtitle}</p>
      </div>
      <div className="flex items-center gap-3">
        {aside && <div className="text-right">{aside}</div>}
        {/* eslint-disable-next-line @next/next/no-img-element -- o react-to-print copia o HTML puro para o iframe de impressão */}
        <img src={LOGO_ONG_SRC} alt={LOGO_ONG_ALT} width={56} height={56} className="size-14 object-contain" />
      </div>
    </div>
  );
}
