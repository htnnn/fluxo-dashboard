import { useState } from 'react';
import { Sidebar } from '../components/layout/Sidebar';
import { PixelSettings } from './settings/PixelSettings';
import { cn } from '../lib/utils';
import { Code, Settings as SettingsIcon } from 'lucide-react';

type SettingsTab = 'pixel' | 'general';

export function Settings() {
  const [activeTab, setActiveTab] = useState<SettingsTab>('pixel');

  const tabs = [
    { id: 'pixel' as const, label: 'Pixel', icon: Code },
    { id: 'general' as const, label: 'Geral', icon: SettingsIcon },
  ];

  return (
    <div className="min-h-screen bg-[#050505] text-white font-sans antialiased relative flex overflow-hidden">
      <Sidebar />

      <div className="flex-1 ml-64 min-h-screen flex flex-col">
        {/* Header */}
        <div className="h-20 border-b border-flux-border bg-flux-black/50 backdrop-blur-md flex items-center px-6">
          <h1 className="text-xl font-display font-semibold">Configuracoes</h1>
        </div>

        {/* Content */}
        <div className="flex-1 p-6">
          {/* Tab Navigation */}
          <div className="flex gap-2 mb-6 border-b border-flux-border pb-4">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={cn(
                  'flex items-center gap-2 px-4 py-2 rounded-sm text-xs font-mono uppercase transition-all',
                  activeTab === tab.id
                    ? 'bg-flux-orange/10 text-flux-orange border border-flux-orange/30'
                    : 'text-flux-text hover:text-white hover:bg-white/5 border border-transparent'
                )}
              >
                <tab.icon className="w-4 h-4" />
                {tab.label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {activeTab === 'pixel' && <PixelSettings />}
          {activeTab === 'general' && (
            <div className="text-flux-text text-sm">
              Configuracoes gerais em breve...
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
