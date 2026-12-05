'use client';

import { FileText, Square } from 'lucide-react';
import { useMemo } from 'react';

import { Button } from '@/components/ui/button';
import { cn } from '@/lib/utils';

interface PrintField {
  id: string;
  label: string;
  category: string;
}

interface PrintFieldSelectorProps {
  fields: PrintField[];
  categoryLabels: Record<string, string>;
  selected: string[];
  onChange: (selected: string[]) => void;
}

// Seleção dos campos da ficha, agrupados por categoria (mesma escolha da
// impressão individual).
export function PrintFieldSelector({ fields, categoryLabels, selected, onChange }: PrintFieldSelectorProps) {
  const categories = useMemo(() => {
    const map = new Map<string, PrintField[]>();
    for (const field of fields) {
      map.set(field.category, [...(map.get(field.category) ?? []), field]);
    }
    return Array.from(map.entries()).map(([key, items]) => ({
      key,
      label: categoryLabels[key] ?? key,
      items,
    }));
  }, [fields, categoryLabels]);

  const total = fields.length;
  const count = selected.length;
  const isAll = count === total;
  const isNone = count === 0;

  const toggle = (id: string) =>
    onChange(selected.includes(id) ? selected.filter((item) => item !== id) : [...selected, id]);

  const toggleButtonClass = (active: boolean) =>
    cn(
      'h-7 px-2.5 text-xs transition-colors',
      active
        ? 'font-semibold text-orange-600 hover:bg-orange-500/10 disabled:opacity-100 dark:text-orange-400'
        : 'text-muted-foreground hover:bg-muted hover:text-foreground',
    );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2 rounded-lg border border-border bg-muted/40 p-2.5 text-xs">
        <div className="flex items-center gap-1.5 font-medium text-foreground">
          <FileText className="size-4 text-muted-foreground" />
          <span>
            {count} de {total} {count === 1 ? 'campo selecionado' : 'campos selecionados'}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={isAll}
            className={toggleButtonClass(isAll)}
            onClick={() => onChange(fields.map((f) => f.id))}
            disabled={isAll}
          >
            <Square className="size-3.5" />
            Marcar todos
          </Button>
          <Button
            type="button"
            variant="ghost"
            size="sm"
            aria-pressed={isNone}
            className={toggleButtonClass(isNone)}
            onClick={() => onChange([])}
            disabled={isNone}
          >
            <Square className="size-3.5" />
            Desmarcar todos
          </Button>
        </div>
      </div>

      {categories.map(({ key, label, items }) => (
        <div key={key} className="space-y-2">
          <p className="border-b border-border pb-1 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
            {label}
          </p>
          <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
            {items.map((field) => (
              <label
                key={field.id}
                className="flex cursor-pointer select-none items-center gap-2.5 rounded-md border border-border/60 bg-card p-2 text-xs font-medium text-foreground transition-colors hover:bg-muted/50"
              >
                <input
                  type="checkbox"
                  className="size-4 rounded border-input accent-orange-600"
                  checked={selected.includes(field.id)}
                  onChange={() => toggle(field.id)}
                />
                <span className="flex-1 truncate">{field.label}</span>
              </label>
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}
