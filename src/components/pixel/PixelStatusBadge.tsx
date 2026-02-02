import { cn } from '../../lib/utils';
import { CheckCircle, XCircle, Clock } from 'lucide-react';

interface PixelStatusBadgeProps {
  isInstalled: boolean;
  lastSeenAt?: string | null;
}

export function PixelStatusBadge({
  isInstalled,
  lastSeenAt,
}: PixelStatusBadgeProps) {
  const getStatus = () => {
    if (!isInstalled) {
      return {
        label: 'Nao Instalado',
        color: 'text-red-500 bg-red-500/10 border-red-500/30',
        icon: XCircle,
      };
    }

    // Check if seen in last 24 hours
    if (lastSeenAt) {
      const lastSeen = new Date(lastSeenAt);
      const now = new Date();
      const hoursDiff =
        (now.getTime() - lastSeen.getTime()) / (1000 * 60 * 60);

      if (hoursDiff < 24) {
        return {
          label: 'Ativo',
          color: 'text-flux-active bg-flux-active/10 border-flux-active/30',
          icon: CheckCircle,
        };
      }
    }

    return {
      label: 'Inativo',
      color: 'text-yellow-500 bg-yellow-500/10 border-yellow-500/30',
      icon: Clock,
    };
  };

  const status = getStatus();
  const Icon = status.icon;

  return (
    <div
      className={cn(
        'inline-flex items-center gap-2 px-3 py-1.5 rounded-sm border text-xs font-mono uppercase',
        status.color
      )}
    >
      <Icon className="w-3.5 h-3.5" />
      {status.label}
    </div>
  );
}
