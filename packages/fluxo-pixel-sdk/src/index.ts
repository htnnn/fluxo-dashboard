import { FluxoPixel } from './core/FluxoPixel';
import type { FluxoConfig } from './types';

export { FluxoPixel };
export * from './types';

/**
 * Initialize Fluxo Pixel from URL parameter or config
 */
function init(): void {
  // Get pixel ID from script src
  const scripts = document.getElementsByTagName('script');
  let pixelId: string | null = null;

  for (let i = 0; i < scripts.length; i++) {
    const script = scripts[i];
    const src = script.src || '';
    const match = src.match(/[?&]id=(FP-[A-Z0-9]+)/);
    if (match) {
      pixelId = match[1];
      break;
    }
  }

  // Also check fluxoLayer for config
  const layer = window.fluxoLayer || [];

  if (!pixelId) {
    // Try to get from layer
    for (let i = 0; i < layer.length; i++) {
      const item = layer[i];
      if (typeof item === 'object' && item && 'pixelId' in item) {
        pixelId = (item as { pixelId: string }).pixelId;
        break;
      }
    }
  }

  if (!pixelId) {
    console.error('[FluxoPixel] No pixel ID found');
    return;
  }

  const config: FluxoConfig = {
    pixelId,
    debug: false,
    trackPageViews: true,
  };

  // Create global instance
  window.FluxoPixel = new FluxoPixel(config);

  // Process queued commands
  for (let i = 0; i < layer.length; i++) {
    const item = layer[i];
    if (Array.isArray(item)) {
      const [method, ...args] = item;
      if (
        typeof method === 'string' &&
        method in window.FluxoPixel &&
        typeof (window.FluxoPixel as Record<string, unknown>)[method] ===
          'function'
      ) {
        (
          window.FluxoPixel as Record<string, (...a: unknown[]) => unknown>
        )[method](...args);
      }
    }
  }
}

// Auto-init when DOM is ready
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', init);
} else {
  init();
}
