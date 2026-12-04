'use client';

import React from 'react';

import type { AcolhedorListPrintFilterSummary } from '@/lib/print-acolhedores-list';
import type { Animal } from '@/services/animal.service';
import type { Acolhedor } from '@/types/acolhedor';
import {
  ACOLHEDOR_PRINT_CONTAINER_STYLE,
  ACOLHEDOR_PRINT_PAGE_STYLE,
  AcolhedorPrintSheet,
} from './acolhedor-print-document';

interface AcolhedoresListPrintDocumentProps {
  acolhedores: Acolhedor[];
  // Animais vinculados indexados pelo id do acolhedor.
  animaisPorAcolhedor?: Map<string, Animal[]>;
  selectedFieldIds: string[];
  filters?: AcolhedorListPrintFilterSummary;
  emissionDate?: string;
}

const SITUACAO_LABEL: Record<string, string> = {
  ADOTANTE: 'Adotante',
  TUTOR: 'Tutor',
};

// Listagem completa no mesmo formato da impressão individual: uma ficha por
// acolhedor, cada uma começando em uma nova página.
export const AcolhedoresListPrintDocument = React.forwardRef<
  HTMLDivElement,
  AcolhedoresListPrintDocumentProps
>(({ acolhedores, animaisPorAcolhedor, selectedFieldIds, filters, emissionDate }, ref) => {
  const date = emissionDate || new Date().toLocaleString('pt-BR');

  const filterBadges: string[] = [];
  if (filters?.busca) filterBadges.push(`Busca: "${filters.busca}"`);
  if (filters?.situacao) {
    filterBadges.push(`Situação: ${SITUACAO_LABEL[filters.situacao] ?? filters.situacao}`);
  }

  return (
    <div
      ref={ref}
      className="acolhedor-print-container bg-white p-8 text-neutral-900"
      style={ACOLHEDOR_PRINT_CONTAINER_STYLE}
    >
      <style type="text/css" media="print">
        {`${ACOLHEDOR_PRINT_PAGE_STYLE}
          .print-sheet + .print-sheet {
            break-before: page;
            page-break-before: always;
          }
        `}
      </style>

      {acolhedores.length === 0 ? (
        <p className="p-6 text-center text-xs italic text-neutral-500">
          Nenhum acolhedor encontrado para os critérios selecionados.
        </p>
      ) : (
        acolhedores.map((acolhedor, index) => (
          <section key={acolhedor.id || index} className="print-sheet">
            {index === 0 && filterBadges.length > 0 && (
              <p className="mb-2 text-[10px] text-neutral-500">
                Filtros aplicados: {filterBadges.join(' · ')} — {acolhedores.length}{' '}
                {acolhedores.length === 1 ? 'acolhedor' : 'acolhedores'}
              </p>
            )}
            <AcolhedorPrintSheet
              acolhedor={acolhedor}
              animais={animaisPorAcolhedor?.get(acolhedor.id)}
              selectedFieldIds={selectedFieldIds}
              emissionDate={`${date} · Ficha ${index + 1} de ${acolhedores.length}`}
            />
          </section>
        ))
      )}
    </div>
  );
});

AcolhedoresListPrintDocument.displayName = 'AcolhedoresListPrintDocument';
