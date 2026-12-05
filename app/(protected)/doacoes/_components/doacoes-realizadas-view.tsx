'use client';

import { HandHeart, Plus, Search } from 'lucide-react';
import { useDeferredValue, useState } from 'react';

import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Pagination } from '@/components/ui/pagination';
import { useCreateDoacaoRealizada, useDoacoesRealizadas } from '@/hooks/use-doacoes-realizadas';
import type { DoacaoRealizadaFormValues } from '@/types/doacao';
import { DoacaoCardSkeleton } from './doacao-card';
import { DoacaoRealizadaCard } from './doacao-realizada-card';
import { DoacaoRealizadaFormModal } from './doacao-realizada-form-modal';

const PAGE_SIZE = 9;

// Doações feitas pela ONG: lista separada das doações recebidas.
export function DoacoesRealizadasView() {
  const [search, setSearch] = useState('');
  const deferredSearch = useDeferredValue(search);
  const [page, setPage] = useState(1);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const { data, isLoading, isFetching } = useDoacoesRealizadas({
    page,
    limit: PAGE_SIZE,
    busca: deferredSearch.trim() || undefined,
  });
  const createDoacao = useCreateDoacaoRealizada();

  const doacoes = data?.data ?? [];
  const totalPages = data?.meta?.totalPages ?? 0;

  const handleSubmit = async (values: DoacaoRealizadaFormValues) => {
    await createDoacao.mutateAsync(values);
  };

  return (
    <>
      <div className="mb-5 flex flex-wrap items-center gap-3">
        <div className="relative min-w-52 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 size-3.5 -translate-y-1/2 text-muted-foreground" />
          <Input
            placeholder="Buscar por descrição ou beneficiário..."
            className="pl-9 text-[13px]"
            value={search}
            onChange={(event) => {
              setSearch(event.target.value);
              setPage(1);
            }}
          />
        </div>
        <Button variant="primary" onClick={() => setIsModalOpen(true)}>
          <Plus className="size-4" />
          Registrar doação realizada
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5">
          {Array.from({ length: PAGE_SIZE }).map((_, index) => (
            <DoacaoCardSkeleton key={index} />
          ))}
        </div>
      ) : doacoes.length === 0 ? (
        <div className="flex flex-col items-center gap-2 rounded-[14px] border border-dashed border-border py-16 text-muted-foreground">
          <HandHeart className="size-10 opacity-30" />
          <p className="text-sm font-medium">Nenhuma doação realizada encontrada</p>
          <p className="text-xs text-muted-foreground/80">
            {deferredSearch.trim()
              ? 'Tente ajustar a busca para encontrar registros.'
              : 'Registre as doações feitas pela ONG com o documento que as comprova.'}
          </p>
        </div>
      ) : (
        <>
          <div
            className={`grid grid-cols-[repeat(auto-fill,minmax(300px,1fr))] gap-3.5 transition-opacity ${
              isFetching ? 'opacity-60' : ''
            }`}
          >
            {doacoes.map((doacao) => (
              <DoacaoRealizadaCard key={doacao.id} doacao={doacao} />
            ))}
          </div>

          {totalPages > 1 && (
            <div className="mt-6">
              <Pagination page={page} totalPages={totalPages} onPageChange={setPage} />
            </div>
          )}
        </>
      )}

      <DoacaoRealizadaFormModal
        open={isModalOpen}
        onOpenChange={setIsModalOpen}
        isPending={createDoacao.isPending}
        onSubmit={handleSubmit}
      />
    </>
  );
}
