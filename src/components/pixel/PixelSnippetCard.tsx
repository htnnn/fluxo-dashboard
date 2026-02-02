import { CodeBlock } from '../ui/CodeBlock';
import { PixelStatusBadge } from './PixelStatusBadge';

interface PixelSnippetCardProps {
  pixelId: string;
  snippet: string;
  isInstalled: boolean;
  lastSeenAt?: string | null;
}

export function PixelSnippetCard({
  pixelId,
  snippet,
  isInstalled,
  lastSeenAt,
}: PixelSnippetCardProps) {
  return (
    <div className="bg-flux-dark border border-flux-border rounded-sm">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-flux-border">
        <div>
          <h3 className="text-sm font-display font-semibold text-white">
            Codigo de Instalacao
          </h3>
          <p className="text-xs font-mono text-flux-text mt-1">
            Pixel ID: <span className="text-flux-orange">{pixelId}</span>
          </p>
        </div>
        <PixelStatusBadge isInstalled={isInstalled} lastSeenAt={lastSeenAt} />
      </div>

      {/* Instructions */}
      <div className="p-4 border-b border-flux-border bg-flux-black/50">
        <p className="text-xs text-flux-text leading-relaxed">
          Cole este codigo no{' '}
          <code className="text-flux-orange">&lt;head&gt;</code> de todas as
          paginas do seu site, antes de qualquer outro script.
        </p>
      </div>

      {/* Snippet */}
      <div className="p-4">
        <CodeBlock code={snippet} language="html" />
      </div>
    </div>
  );
}
