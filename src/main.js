// Main application entry point

import { dataLoader } from './utils/loadData.js';
import { a11yManager } from './utils/a11y.js';
import { svgExporter } from './utils/exportSvg.js';
import { scroller } from './scroller.js';

// Import scene components dynamically to avoid module resolution errors
// Components will be loaded dynamically when needed

class AIEnergyApp {
  private data: any = null;
  private loadingElement: HTMLElement | null = null;
  private chartContainer: HTMLElement | null = null;
  private exportControls: HTMLElement | null = null;

  constructor() {
    this.loadingElement = document.getElementById('loading-skeleton');
    this.chartContainer = document.getElementById('chart-container');
    this.exportControls = document.getElementById('export-controls');
  }

  async init() {
    try {
      // Show loading state
      this.showLoading(true);

      // Initialize accessibility features
      this.initAccessibility();

      // Load all data
      console.log('Loading data...');
      this.data = await dataLoader.loadAllData();
      console.log('Data loaded:', this.data);

      // Initialize scenes
      await this.initScenes();

      // Initialize UI components
      this.initUI();

      // Hide loading state
      this.showLoading(false);

      // Set data for scroller
      scroller.setData(this.data);

      // Add progress indicator
      scroller.addProgressIndicator();

      console.log('Application initialized successfully');

    } catch (error) {
      console.error('Failed to initialize application:', error);
      this.showError('Failed to load data. Please refresh the page.');
    }
  }

  private showLoading(show: boolean) {
    if (this.loadingElement) {
      this.loadingElement.style.display = show ? 'flex' : 'none';
    }
  }

  private showError(message: string) {
    if (this.chartContainer) {
      this.chartContainer.innerHTML = `
        <div class="error-state">
          <h3>Error Loading Data</h3>
          <p>${message}</p>
          <button onclick="location.reload()" class="retry-btn">Retry</button>
        </div>
      `;
    }
  }

  private initAccessibility() {
    // Add skip links
    a11yManager.addSkipLinks();

    // Set main content id for skip link
    const mainElement = document.querySelector('main');
    if (mainElement) {
      mainElement.id = 'main-content';
    }
  }

  private async initScenes() {
    // Register all scene managers with the scroller
    try {
      const { TilesEquivalencesScene } = await import('./components/tilesEquivalences.js');
      const { StatCardsScene } = await import('./components/statCards.js');
      const { BarPromptSizeScene } = await import('./components/barPromptSize.js');
      const { ScatterParamsEnergyScene } = await import('./components/scatterParamsEnergy.js');
      const { BandBarsScene } = await import('./components/bandBars.js');
      const { ReboundSimulatorScene } = await import('./components/reboundSimulator.js');
      const { ActionCardsScene } = await import('./components/actionCards.js');

      // Use placeholder scenes for now
      scroller.registerScene('training', new TilesEquivalencesScene()); // Temporary placeholder
      scroller.registerScene('inference-overview', new TilesEquivalencesScene()); // Temporary placeholder
      scroller.registerScene('gpt4o-case', new TilesEquivalencesScene());
      scroller.registerScene('mistral-case', new StatCardsScene());
      scroller.registerScene('energy-drivers', new BarPromptSizeScene());
      scroller.registerScene('datacenters', new BandBarsScene());
      scroller.registerScene('rebound', new ReboundSimulatorScene());
      scroller.registerScene('solutions', new ActionCardsScene());
    } catch (error) {
      console.error('Error loading scene components:', error);
      // Create a simple fallback scene
      const fallbackScene = {
        enter: () => {
          const container = document.getElementById('chart-container');
          if (container) {
            container.innerHTML = '<div style="text-align: center; padding: 2rem; color: var(--muted);">Loading visualization...</div>';
          }
        }
      };
      
      scroller.registerScene('training', fallbackScene);
      scroller.registerScene('inference-overview', fallbackScene);
      scroller.registerScene('gpt4o-case', fallbackScene);
      scroller.registerScene('mistral-case', fallbackScene);
      scroller.registerScene('energy-drivers', fallbackScene);
      scroller.registerScene('datacenters', fallbackScene);
      scroller.registerScene('rebound', fallbackScene);
      scroller.registerScene('solutions', fallbackScene);
    }
  }

  private initUI() {
    // Initialize sources modal
    this.initSourcesModal();

    // Initialize export controls
    this.initExportControls();

    // Initialize miscellaneous UI
    this.initMiscUI();
  }

  private initSourcesModal() {
    const sourcesBtn = document.querySelector('.sources-btn');
    const sourcesModal = document.getElementById('sources-modal');
    const sourcesClose = sourcesModal?.querySelector('.modal-close');
    const sourcesList = document.getElementById('sources-list');

    // Populate sources
    if (sourcesList && this.data) {
      const sources = dataLoader.getAllSources(this.data);
      sourcesList.innerHTML = sources.length > 0 
        ? sources.map(source => `
            <div class="source-item">
              <a href="${source}" target="_blank" rel="noopener noreferrer">
                ${this.formatSourceTitle(source)}
              </a>
            </div>
          `).join('')
        : '<p>No sources available</p>';
    }

    // Modal interactions
    sourcesBtn?.addEventListener('click', () => {
      if (sourcesModal) {
        sourcesModal.setAttribute('aria-hidden', 'false');
        a11yManager.trapFocus(sourcesModal);
      }
    });

    sourcesClose?.addEventListener('click', () => {
      if (sourcesModal) {
        a11yManager.closeModal(sourcesModal);
      }
    });

    // Close on backdrop click
    sourcesModal?.addEventListener('click', (e) => {
      if (e.target === sourcesModal) {
        a11yManager.closeModal(sourcesModal);
      }
    });
  }

  private formatSourceTitle(url: string): string {
    try {
      const urlObj = new URL(url);
      const hostname = urlObj.hostname;
      
      if (hostname.includes('arxiv.org')) {
        return `arXiv Paper: ${url.split('/').pop()}`;
      } else if (hostname.includes('technologyreview.com')) {
        return 'MIT Technology Review';
      } else if (hostname.includes('iea.org')) {
        return 'International Energy Agency (IEA)';
      } else if (hostname.includes('mistral.ai')) {
        return 'Mistral AI Environmental Report';
      } else {
        return hostname;
      }
    } catch {
      return url;
    }
  }

  private initExportControls() {
    const exportSvgBtn = document.getElementById('export-svg');
    const exportPngBtn = document.getElementById('export-png');

    exportSvgBtn?.addEventListener('click', () => {
      const svg = this.chartContainer?.querySelector('svg');
      if (svg) {
        const sceneName = scroller.getCurrentScene() || 'chart';
        const filename = svgExporter.generateFilename(`ai-energy-${sceneName}`, 'svg');
        svgExporter.exportAsSVG(svg, filename);
      }
    });

    exportPngBtn?.addEventListener('click', () => {
      const svg = this.chartContainer?.querySelector('svg');
      if (svg) {
        const sceneName = scroller.getCurrentScene() || 'chart';
        const filename = svgExporter.generateFilename(`ai-energy-${sceneName}`, 'png');
        svgExporter.exportAsPNG(svg, filename);
      }
    });

    // Show/hide export controls based on chart presence
    this.updateExportVisibility();
  }

  updateExportVisibility() {
    if (this.exportControls) {
      const hasSvg = this.chartContainer?.querySelector('svg') !== null;
      this.exportControls.style.display = hasSvg ? 'flex' : 'none';
    }
  }

  private initMiscUI() {
    // Initialize toggle controls for Mistral scene
    const toggleBtns = document.querySelectorAll('.toggle-btn');
    toggleBtns.forEach(btn => {
      btn.addEventListener('click', (e) => {
        const target = e.target as HTMLElement;
        const view = target.dataset.view;
        
        // Update active state
        toggleBtns.forEach(b => b.classList.remove('active'));
        target.classList.add('active');
        
        // Trigger scene update if it's the Mistral scene
        if (scroller.getCurrentScene() === 'mistral-case') {
          const scene = scroller['scenes'].get('mistral-case') as any;
          if (scene && scene.switchView) {
            scene.switchView(view);
          }
        }
      });
    });

    // Initialize rebound simulator controls
    const efficiencySlider = document.getElementById('efficiency-slider') as HTMLInputElement;
    const demandSlider = document.getElementById('demand-slider') as HTMLInputElement;
    const efficiencyValue = document.getElementById('efficiency-value');
    const demandValue = document.getElementById('demand-value');

    efficiencySlider?.addEventListener('input', (e) => {
      const value = (e.target as HTMLInputElement).value;
      if (efficiencyValue) {
        efficiencyValue.textContent = `${parseFloat(value).toFixed(1)}x`;
      }
      this.updateReboundSimulation();
    });

    demandSlider?.addEventListener('input', (e) => {
      const value = (e.target as HTMLInputElement).value;
      if (demandValue) {
        demandValue.textContent = `${parseFloat(value).toFixed(1)}x`;
      }
      this.updateReboundSimulation();
    });
  }

  private updateReboundSimulation() {
    if (scroller.getCurrentScene() === 'rebound') {
      const scene = scroller['scenes'].get('rebound') as any;
      if (scene && scene.updateSimulation) {
        const efficiency = parseFloat((document.getElementById('efficiency-slider') as HTMLInputElement)?.value || '1');
        const demand = parseFloat((document.getElementById('demand-slider') as HTMLInputElement)?.value || '1');
        scene.updateSimulation(efficiency, demand);
      }
    }
  }

  // Public method to get data (for use by scene components)
  getData() {
    return this.data;
  }

  // Public method to update export controls visibility
  notifyChartUpdate() {
    this.updateExportVisibility();
  }
}

// Global app instance
let app: AIEnergyApp | undefined;

// Initialize when DOM is loaded
document.addEventListener('DOMContentLoaded', async () => {
  app = new AIEnergyApp();
  await app.init();
});

// Make app available globally for scene components
(window as any).aiEnergyApp = app;

// Error handling
window.addEventListener('error', (event) => {
  console.error('Global error:', event.error);
});

window.addEventListener('unhandledrejection', (event) => {
  console.error('Unhandled promise rejection:', event.reason);
});

export { app }; 