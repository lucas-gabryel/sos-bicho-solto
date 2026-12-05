import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

import {
  createDoacaoRealizada,
  getDoacoesRealizadas,
  type ListDoacoesRealizadasParams,
} from '@/services/doacao-realizada.service';
import type { DoacaoRealizadaFormValues } from '@/types/doacao';

export const doacaoRealizadaKeys = {
  all: ['doacoes-realizadas'] as const,
  list: (params: ListDoacoesRealizadasParams = {}) => [...doacaoRealizadaKeys.all, 'list', params] as const,
};

export function useDoacoesRealizadas(params: ListDoacoesRealizadasParams = {}) {
  return useQuery({
    queryKey: doacaoRealizadaKeys.list(params),
    queryFn: () => getDoacoesRealizadas(params),
    placeholderData: keepPreviousData,
  });
}

export function useCreateDoacaoRealizada() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (values: DoacaoRealizadaFormValues) => createDoacaoRealizada(values),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: doacaoRealizadaKeys.all });
      toast.success('Doação realizada registrada com sucesso!');
    },
  });
}
