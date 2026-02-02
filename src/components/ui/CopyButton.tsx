import { Copy, Check } from 'lucide-react';
import { useClipboard } from '../../hooks/useClipboard';
import { cn } from '../../lib/utils';

interface CopyButtonProps {
  text: string;
  className?: string;
}

export function CopyButton({ text, className }: CopyButtonProps) {
  const { copied, copy } = useClipboard();

  return (
    <button
      onClick={() => copy(text)}
      className={cn(
        'flex items-center gap-2 px-3 py-2 rounded-sm border transition-all duration-200',
        copied
          ? 'border-flux-active bg-flux-active/10 text-flux-active'
          : 'border-flux-border bg-flux-dark text-flux-text hover:border-flux-orange hover:text-flux-orange',
        className
      )}
    >
      {copied ? (
        <>
          <Check className="w-4 h-4" />
          <span className="text-xs font-mono uppercase">Copiado!</span>
        </>
      ) : (
        <>
          <Copy className="w-4 h-4" />
          <span className="text-xs font-mono uppercase">Copiar</span>
        </>
      )}
    </button>
  );
}
