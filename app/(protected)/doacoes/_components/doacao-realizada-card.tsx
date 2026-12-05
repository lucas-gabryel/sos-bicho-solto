'use client';

import { Calendar, FileText, HandHeart, Loader2, Users } from 'lucide-react';
import { useState } from 'react';
import { toast } from 'sonner';

import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { getComprovanteDoacaoRealizada } from '@/services/doacao-realizada.service';
import type { DoacaoRealizada } from '@/types/doacao';

function formatDate(dateStr: string) {
  const [year, month, day] = dateStr.slice(0, 10).split('-');
  return year && month && day ? `${day}/${month}/${year}` : dateStr;
}

export function DoacaoRealizadaCard({ doacao }: { doacao: DoacaoRealizada }) {
  const [isOpening, setIsOpening] = useState(false);

  // A aba é aberta antes do download para o navegador não bloquear o pop-up.
  const abrirComprovante = async () => {
    const aba = window.open('', '_blank');
    setIsOpening(true);
    try {
      const blob = await getComprovanteDoacaoRealizada(doacao.id);
      const url = URL.createObjectURL(new Blob([blob], { type: doacao.documento.tipo }));
      if (aba) {
        aba.location.href = url;
      } else {
        window.location.href = url;
      }
      setTimeout(() => URL.revokeObjectURL(url), 60_000);
    } catch (error) {
      aba?.close();
      toast.error(error instanceof Error ? error.message : 'Não foi possível abrir o comprovante.');
    } finally {
      setIsOpening(false);
    }
  };

  return (
    <Card className="flex flex-col justify-between rounded-2xl border border-border bg-card p-5 transition-shadow hover:shadow-md">
      <div>
        <div className="flex items-start justify-between gap-3">
          <div className="flex size-10 shrink-0 items-center justify-center rounded-xl bg-sky-100 text-sky-700 dark:bg-sky-950/40 dark:text-sky-400">
            <HandHeart className="size-5" />
          </div>
          <div className="flex items-center gap-1.5 text-xs text-muted-foreground">
            <Calendar className="size-3.5" />
            <span>{formatDate(doacao.dataDoacao)}</span>
          </div>
        </div>
        <p className="mt-3 line-clamp-3 text-sm font-medium text-foreground">{doacao.descricao}</p>
      </div>

      <div className="mt-4 space-y-2 border-t border-border pt-3.5 text-xs">
        <div className="flex items-center justify-between gap-2">
          <span className="text-muted-foreground">Beneficiário:</span>
          <span className="inline-flex min-w-0 items-center gap-1 font-medium text-foreground">
            <Users className="size-3 shrink-0" />
            <span className="max-w-40 truncate">{doacao.beneficiario || 'Não informado'}</span>
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="w-full justify-start bg-card text-xs"
          onClick={abrirComprovante}
          disabled={isOpening}
          title={doacao.documento.nome}
        >
          {isOpening ? <Loader2 className="size-3.5 animate-spin" /> : <FileText className="size-3.5" />}
          <span className="truncate">Ver comprovante · {doacao.documento.nome}</span>
        </Button>
      </div>
    </Card>
  );
}
