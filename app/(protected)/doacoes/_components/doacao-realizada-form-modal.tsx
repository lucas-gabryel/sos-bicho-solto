'use client';

import { Paperclip, X } from 'lucide-react';
import { useRef, useState, type FormEvent } from 'react';

import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { getTodayDateString } from '@/lib/utils';
import type { DoacaoRealizadaFormValues } from '@/types/doacao';

const MAX_DOCUMENT_BYTES = 10 * 1024 * 1024;
const ACCEPTED_TYPES = [
  'image/jpeg',
  'image/png',
  'image/webp',
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
];

interface DoacaoRealizadaFormModalProps {
  open: boolean;
  isPending?: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (values: DoacaoRealizadaFormValues) => Promise<void>;
}

export function DoacaoRealizadaFormModal({
  open,
  isPending = false,
  onOpenChange,
  onSubmit,
}: DoacaoRealizadaFormModalProps) {
  if (!open) return null;

  // Remontado a cada abertura: o formulário sempre começa vazio.
  return (
    <DoacaoRealizadaForm isPending={isPending} onOpenChange={onOpenChange} onSubmit={onSubmit} />
  );
}

function DoacaoRealizadaForm({
  isPending,
  onOpenChange,
  onSubmit,
}: Omit<DoacaoRealizadaFormModalProps, 'open'>) {
  const today = getTodayDateString();
  const [descricao, setDescricao] = useState('');
  const [beneficiario, setBeneficiario] = useState('');
  const [dataDoacao, setDataDoacao] = useState(today);
  const [documento, setDocumento] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFile = (file: File | null) => {
    if (fileInputRef.current) fileInputRef.current.value = '';
    if (!file) return;
    if (!ACCEPTED_TYPES.includes(file.type)) {
      setError('Envie uma imagem (JPG, PNG, WEBP) ou documento (PDF, DOC, DOCX).');
      return;
    }
    if (file.size > MAX_DOCUMENT_BYTES) {
      setError('O documento comprobatório deve ter no máximo 10 MB.');
      return;
    }
    setError(null);
    setDocumento(file);
  };

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!descricao.trim()) {
      setError('Descreva o que foi doado.');
      return;
    }
    if (!dataDoacao) {
      setError('Informe a data da doação.');
      return;
    }
    if (dataDoacao > today) {
      setError('A data da doação não pode ser futura.');
      return;
    }
    if (!documento) {
      setError('Anexe o documento comprobatório da doação.');
      return;
    }

    setError(null);
    try {
      await onSubmit({ descricao, beneficiario, dataDoacao, documento });
      onOpenChange(false);
    } catch {
      // Erro exibido pelo toast global da mutation.
    }
  };

  return (
    <Dialog open onOpenChange={onOpenChange}>
      <DialogContent className="max-h-[90vh] max-w-xl overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Registrar doação realizada</DialogTitle>
          <DialogDescription>
            Registre uma doação feita pela ONG, com a data e o documento que a comprova.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={submit} noValidate className="space-y-4">
          <div className="space-y-1.5">
            <Label htmlFor="realizada-descricao">Descrição *</Label>
            <textarea
              id="realizada-descricao"
              rows={3}
              value={descricao}
              maxLength={2000}
              onChange={(e) => setDescricao(e.target.value)}
              placeholder="Ex.: 20 kg de ração entregues ao abrigo municipal"
              className="flex min-h-20 w-full rounded-lg border border-input bg-card px-3 py-2 text-sm shadow-xs transition-colors outline-none placeholder:text-muted-foreground focus-visible:border-ring focus-visible:ring-3 focus-visible:ring-ring/50"
            />
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5">
              <Label htmlFor="realizada-beneficiario">Beneficiário (opcional)</Label>
              <Input
                id="realizada-beneficiario"
                value={beneficiario}
                maxLength={200}
                onChange={(e) => setBeneficiario(e.target.value)}
                placeholder="Quem recebeu a doação"
              />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="realizada-data">Data da doação *</Label>
              <Input
                id="realizada-data"
                type="date"
                max={today}
                value={dataDoacao}
                onChange={(e) => setDataDoacao(e.target.value)}
              />
            </div>
          </div>

          <div className="space-y-1.5">
            <Label htmlFor="realizada-documento">
              Documento comprobatório * <span className="font-normal text-muted-foreground">(imagem, PDF, DOC/DOCX até 10 MB)</span>
            </Label>
            <input
              ref={fileInputRef}
              id="realizada-documento"
              type="file"
              accept="image/jpeg,image/png,image/webp,.pdf,.doc,.docx"
              className="hidden"
              onChange={(e) => handleFile(e.target.files?.[0] ?? null)}
            />
            {documento ? (
              <div className="flex items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 px-3 py-2 text-xs">
                <span className="flex min-w-0 items-center gap-1.5">
                  <Paperclip className="size-3.5 shrink-0 text-muted-foreground" />
                  <span className="truncate font-medium text-foreground">{documento.name}</span>
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-7 px-2"
                  onClick={() => setDocumento(null)}
                  aria-label="Remover documento"
                >
                  <X className="size-3.5" />
                </Button>
              </div>
            ) : (
              <Button
                type="button"
                variant="outline"
                size="sm"
                className="bg-card"
                onClick={() => fileInputRef.current?.click()}
              >
                <Paperclip className="size-3.5" />
                Anexar documento
              </Button>
            )}
          </div>

          {error && <p className="text-xs text-destructive">{error}</p>}

          <div className="flex flex-col-reverse gap-2 border-t border-border pt-4 sm:flex-row sm:justify-end">
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={isPending}>
              Cancelar
            </Button>
            <Button type="submit" variant="primary" disabled={isPending}>
              {isPending ? 'Registrando...' : 'Registrar doação'}
            </Button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
