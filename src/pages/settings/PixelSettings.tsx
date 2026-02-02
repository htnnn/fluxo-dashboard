import { usePixel } from '../../hooks/usePixel';
import { PixelSnippetCard } from '../../components/pixel/PixelSnippetCard';
import { Loader2 } from 'lucide-react';

export function PixelSettings() {
  const { pixel, status, loading, error } = usePixel();

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="w-6 h-6 text-flux-orange animate-spin" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="bg-red-500/10 border border-red-500/30 rounded-sm p-4">
        <p className="text-sm text-red-400">Erro ao carregar pixel: {error}</p>
      </div>
    );
  }

  if (!pixel) {
    return <div className="text-flux-text">Nenhum pixel encontrado.</div>;
  }

  return (
    <div className="space-y-6">
      {/* Page Description */}
      <div className="bg-flux-dark border border-flux-border rounded-sm p-4">
        <h2 className="text-sm font-display font-semibold text-white mb-2">
          Fluxo Pixel
        </h2>
        <p className="text-xs text-flux-text leading-relaxed">
          O Fluxo Pixel permite rastrear visitantes e eventos no seu site.
          Instale o codigo abaixo para comecar a coletar dados automaticamente.
        </p>
      </div>

      {/* Snippet Card */}
      <PixelSnippetCard
        pixelId={pixel.pixelId}
        snippet={pixel.installSnippet}
        isInstalled={status?.isInstalled ?? false}
        lastSeenAt={status?.lastSeenAt}
      />

      {/* Settings Form (Future Sprint) */}
      <div className="bg-flux-dark border border-flux-border rounded-sm p-4 opacity-50">
        <h3 className="text-sm font-display font-semibold text-white mb-2">
          Configuracoes Avancadas
        </h3>
        <p className="text-xs text-flux-text">
          Opcoes de configuracao disponiveis em breve.
        </p>
      </div>
    </div>
  );
}
