import { apiDownload, apiRequest, type RespostaPaginada } from '@/lib/api';
import type { DoacaoRealizada, DoacaoRealizadaFormValues } from '@/types/doacao';

export interface ListDoacoesRealizadasParams {
  page?: number;
  limit?: number;
  busca?: string;
}

export async function getDoacoesRealizadas(
  params: ListDoacoesRealizadasParams = {},
): Promise<RespostaPaginada<DoacaoRealizada>> {
  return apiRequest<RespostaPaginada<DoacaoRealizada>>('/doacoes-realizadas', {
    query: { page: params.page, limit: params.limit, busca: params.busca },
  });
}

export async function createDoacaoRealizada(values: DoacaoRealizadaFormValues): Promise<DoacaoRealizada> {
  const formData = new FormData();
  formData.append('descricao', values.descricao.trim());
  if (values.beneficiario.trim()) {
    formData.append('beneficiario', values.beneficiario.trim());
  }
  formData.append('dataDoacao', values.dataDoacao);
  formData.append('documento', values.documento);

  return apiRequest<DoacaoRealizada>('/doacoes-realizadas', {
    method: 'POST',
    body: formData,
  });
}

// O comprovante exige autenticação, então é baixado como blob.
export async function getComprovanteDoacaoRealizada(id: string): Promise<Blob> {
  return apiDownload(`/doacoes-realizadas/${id}/documento`);
}
