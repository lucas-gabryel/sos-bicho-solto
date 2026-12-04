import type { AnimalEsp, AnimalStatus } from '@/services/animal.service';

// Filtros da listagem exibidos na impressão em lote das fichas de animais.
export interface AnimalListPrintFilterSummary {
  busca?: string;
  especie?: AnimalEsp;
  status?: AnimalStatus;
}
