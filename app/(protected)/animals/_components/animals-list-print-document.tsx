'use client';

import React from 'react';

import type { AnimalListPrintFilterSummary } from '@/lib/print-animals-list';
import type { Animal } from '@/services/animal.service';
import type { Acolhedor } from '@/types/acolhedor';
import {
  ANIMAL_PRINT_PAGE_STYLE,
  AnimalPrintSheet,
  PRINT_CONTAINER_STYLE,
} from './animal-print-document';

interface AnimalsListPrintDocumentProps {
  animals: Animal[];
  // Tutores indexados por id, para o campo "Tutor" das fichas.
  tutoresPorId?: Map<string, Acolhedor>;
  selectedFieldIds: string[];
  filters?: AnimalListPrintFilterSummary;
  emissionDate?: string;
}

// Listagem completa no mesmo formato da impressão individual: uma ficha por
// animal, cada uma começando em uma nova página.
export const AnimalsListPrintDocument = React.forwardRef<
  HTMLDivElement,
  AnimalsListPrintDocumentProps
>(({ animals, tutoresPorId, selectedFieldIds, filters, emissionDate }, ref) => {
  const date = emissionDate || new Date().toLocaleString('pt-BR');

  const filterBadges: string[] = [];
  if (filters?.busca) filterBadges.push(`Busca: "${filters.busca}"`);
  if (filters?.especie) filterBadges.push(`Espécie: ${filters.especie}`);
  if (filters?.status) filterBadges.push(`Status: ${filters.status}`);

  return (
    <div
      ref={ref}
      className="animal-print-container bg-white p-8 text-neutral-900"
      style={PRINT_CONTAINER_STYLE}
    >
      <style type="text/css" media="print">
        {`${ANIMAL_PRINT_PAGE_STYLE}
          .print-sheet + .print-sheet {
            break-before: page;
            page-break-before: always;
          }
        `}
      </style>

      {animals.length === 0 ? (
        <p className="p-6 text-center text-xs italic text-neutral-500">
          Nenhum animal encontrado para os critérios selecionados.
        </p>
      ) : (
        animals.map((animal, index) => (
          <section key={animal.id || index} className="print-sheet">
            {index === 0 && filterBadges.length > 0 && (
              <p className="mb-2 text-[10px] text-neutral-500">
                Filtros aplicados: {filterBadges.join(' · ')} — {animals.length}{' '}
                {animals.length === 1 ? 'animal' : 'animais'}
              </p>
            )}
            <AnimalPrintSheet
              animal={animal}
              tutor={animal.tutorId ? (tutoresPorId?.get(animal.tutorId) ?? null) : null}
              selectedFieldIds={selectedFieldIds}
              emissionDate={`${date} · Ficha ${index + 1} de ${animals.length}`}
            />
          </section>
        ))
      )}
    </div>
  );
});

AnimalsListPrintDocument.displayName = 'AnimalsListPrintDocument';
