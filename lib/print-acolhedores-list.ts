import type { SituacaoAcolhedor } from '@/types/acolhedor';

// Filtros da listagem exibidos na impressão em lote das fichas de acolhedores.
export interface AcolhedorListPrintFilterSummary {
  busca?: string;
  situacao?: SituacaoAcolhedor;
}
