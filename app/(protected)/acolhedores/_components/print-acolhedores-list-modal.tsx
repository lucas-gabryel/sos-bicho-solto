'use client';

import { Loader2, Printer } from 'lucide-react';
import { useRef, useState } from 'react';
import { useReactToPrint } from 'react-to-print';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { PrintFieldSelector } from '@/components/print/print-field-selector';
import { ACOLHEDOR_CATEGORY_LABELS, ACOLHEDOR_PRINT_FIELDS } from '@/lib/print-acolhedor';
import type { AcolhedorListPrintFilterSummary } from '@/lib/print-acolhedores-list';
import { cn } from '@/lib/utils';
import { getAllAcolhedores } from '@/services/acolhedor.service';
import { getAllAnimals, type Animal } from '@/services/animal.service';
import type { Acolhedor } from '@/types/acolhedor';

// O termo com assinaturas faz sentido na ficha individual; na listagem ele
// começa desmarcado, mas pode ser incluído.
const DEFAULT_LIST_FIELDS = ACOLHEDOR_PRINT_FIELDS.filter((f) => f.id !== 'termo').map((f) => f.id);

// Campos que dependem dos animais vinculados a cada acolhedor.
const CAMPOS_COM_ANIMAIS = ['animais', 'totalAnimais', 'termo'];
import { AcolhedoresListPrintDocument } from './acolhedores-list-print-document';

interface PrintAcolhedoresListModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  currentFilters?: AcolhedorListPrintFilterSummary;
  currentPageAcolhedores?: Acolhedor[];
}

export function PrintAcolhedoresListModal({
  open,
  onOpenChange,
  currentFilters,
  currentPageAcolhedores,
}: PrintAcolhedoresListModalProps) {
  const [selectedFields, setSelectedFields] = useState<string[]>(DEFAULT_LIST_FIELDS);
  const [scope, setScope] = useState<'all' | 'filtered' | 'page'>('all');
  const [isLoadingData, setIsLoadingData] = useState(false);
  const [acolhedoresToPrint, setAcolhedoresToPrint] = useState<Acolhedor[]>([]);
  const [animaisPorAcolhedor, setAnimaisPorAcolhedor] = useState<Map<string, Animal[]>>(new Map());

  const printContentRef = useRef<HTMLDivElement>(null);

  const handlePrint = useReactToPrint({
    contentRef: printContentRef,
    documentTitle: `Listagem_Acolhedores_SOS_Bicho_Solto_${new Date().toISOString().slice(0, 10)}`,
    onAfterPrint: () => {
      onOpenChange(false);
    },
  });

  const selectedCount = selectedFields.length;

  const onConfirmPrint = async () => {
    if (selectedFields.length === 0) return;

    setIsLoadingData(true);
    try {
      let data: Acolhedor[] = [];

      if (scope === 'page' && currentPageAcolhedores) {
        data = currentPageAcolhedores;
      } else if (scope === 'filtered') {
        data = await getAllAcolhedores({
          busca: currentFilters?.busca?.trim() || undefined,
          situacao: currentFilters?.situacao,
        });
      } else {
        // scope === 'all'
        data = await getAllAcolhedores({});
      }

      // Os animais vinculados só são buscados se algum campo depender deles.
      const precisaAnimais = selectedFields.some((id) => CAMPOS_COM_ANIMAIS.includes(id));
      const animais = precisaAnimais ? await getAllAnimals({}) : [];
      const porAcolhedor = new Map<string, Animal[]>();
      if (precisaAnimais) {
        for (const acolhedor of data) porAcolhedor.set(acolhedor.id, []);
        for (const animal of animais) {
          if (animal.tutorId) porAcolhedor.get(animal.tutorId)?.push(animal);
        }
      }

      setAnimaisPorAcolhedor(porAcolhedor);
      setAcolhedoresToPrint(data);

      setTimeout(() => {
        handlePrint();
        setIsLoadingData(false);
      }, 250);
    } catch (err) {
      console.error('Erro ao carregar dados dos acolhedores para impressão:', err);
      toast.error(
        err instanceof Error
          ? `Falha ao preparar impressão: ${err.message}`
          : 'Não foi possível carregar os dados dos acolhedores para impressão.',
      );
      setIsLoadingData(false);
    }
  };

  return (
    <>
      <Dialog open={open} onOpenChange={onOpenChange}>
        <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
          <DialogHeader>
            <div className="flex items-center gap-2 text-foreground">
              <div className="flex size-9 items-center justify-center rounded-lg bg-orange-100 text-orange-600 dark:bg-orange-950/40 dark:text-orange-400">
                <Printer className="size-5" />
              </div>
              <div>
                <DialogTitle className="text-lg font-bold">
                  Imprimir / Exportar Listagem de Acolhedores
                </DialogTitle>
                <DialogDescription className="text-xs text-muted-foreground">
                  Gere um PDF com a ficha de cada acolhedor (adotantes e tutores), no mesmo formato da impressão individual.
                </DialogDescription>
              </div>
            </div>
          </DialogHeader>

          <div className="space-y-4 py-2">
            {/* Seleção do Escopo */}
            <div className="space-y-2">
              <label className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                Escopo dos Registros
              </label>
              <div className="grid grid-cols-1 gap-2 sm:grid-cols-3">
                <label
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-xs transition-colors',
                    scope === 'all'
                      ? 'border-orange-500 bg-orange-50/50 dark:border-orange-400 dark:bg-orange-950/20'
                      : 'border-border bg-card hover:bg-muted/50',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Todos</span>
                    <input
                      type="radio"
                      name="acolhedor-scope"
                      value="all"
                      checked={scope === 'all'}
                      onChange={() => setScope('all')}
                      className="accent-orange-600"
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Todos os acolhedores ativos do sistema
                  </span>
                </label>

                <label
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-xs transition-colors',
                    scope === 'filtered'
                      ? 'border-orange-500 bg-orange-50/50 dark:border-orange-400 dark:bg-orange-950/20'
                      : 'border-border bg-card hover:bg-muted/50',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Com Filtros</span>
                    <input
                      type="radio"
                      name="acolhedor-scope"
                      value="filtered"
                      checked={scope === 'filtered'}
                      onChange={() => setScope('filtered')}
                      className="accent-orange-600"
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Apenas os acolhedores que atendem aos filtros atuais
                  </span>
                </label>

                <label
                  className={cn(
                    'flex cursor-pointer flex-col gap-1 rounded-lg border p-3 text-xs transition-colors',
                    scope === 'page'
                      ? 'border-orange-500 bg-orange-50/50 dark:border-orange-400 dark:bg-orange-950/20'
                      : 'border-border bg-card hover:bg-muted/50',
                  )}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold text-foreground">Página Atual</span>
                    <input
                      type="radio"
                      name="acolhedor-scope"
                      value="page"
                      checked={scope === 'page'}
                      onChange={() => setScope('page')}
                      className="accent-orange-600"
                    />
                  </div>
                  <span className="text-[11px] text-muted-foreground">
                    Apenas os exibidos nesta página ({currentPageAcolhedores?.length || 0})
                  </span>
                </label>
              </div>
            </div>

            {/* Campos da ficha */}
            <PrintFieldSelector
              fields={ACOLHEDOR_PRINT_FIELDS}
              categoryLabels={ACOLHEDOR_CATEGORY_LABELS}
              selected={selectedFields}
              onChange={setSelectedFields}
            />
          </div>

          <DialogFooter className="gap-2 sm:gap-0">
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isLoadingData}
            >
              Cancelar
            </Button>
            <Button
              type="button"
              variant="primary"
              onClick={onConfirmPrint}
              disabled={selectedCount === 0 || isLoadingData}
            >
              {isLoadingData ? (
                <>
                  <Loader2 className="size-4 animate-spin" />
                  Preparando dados...
                </>
              ) : (
                <>
                  <Printer className="size-4" />
                  Gerar PDF ({selectedCount} {selectedCount === 1 ? 'campo' : 'campos'})
                </>
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* Container invisível fora da tela para o react-to-print */}
      {open && (
        <div
          style={{
            position: 'absolute',
            left: '-9999px',
            top: 0,
            width: '210mm',
            overflow: 'hidden',
          }}
          aria-hidden="true"
        >
          <AcolhedoresListPrintDocument
            ref={printContentRef}
            acolhedores={acolhedoresToPrint}
            animaisPorAcolhedor={animaisPorAcolhedor}
            selectedFieldIds={selectedFields}
            filters={scope === 'filtered' ? currentFilters : undefined}
          />
        </div>
      )}
    </>
  );
}
