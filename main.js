// Main application entry point
import { loadData } from './utils/loadData.js';
import { setupA11y } from './utils/a11y.js';
import { setupExportButtons } from './utils/exportSvg.js';

// Scene components
import { createMoneyPileScene } from './components/moneyPile.js';
import { createDonutBandScene } from './components/donutBand.js';
import { createTilesEquivalencesScene } from './components/tilesEquivalences.js';
import { createStatCardsScene } from './components/statCards.js';
import { createBarPromptSizeScene } from './components/barPromptSize.js';
import { createScatterParamsEnergyScene } from './components/scatterParamsEnergy.js';
import { createBandBarsScene } from './components/bandBars.js';
import { createReboundSimulatorScene } from './components/reboundSimulator.js';
import { createActionCardsScene } from './components/actionCards.js';

// Scrollytelling framework using IntersectionObserver
class Scroller {
  constructor({ container, steps, vizContainer, onSceneChange }) {
    this.container = container;
    this.steps = Array.from(steps);
    this.vizContainer = vizContainer;
    this.onSceneChange = onSceneChange;
    
    this.currentStep = null;
    this.currentStepIndex = 0;
    this.observers = [];
    
    this.init();
  }

  init() {
    this.setupIntersectionObserver();
    this.setupKeyboardNavigation();
    
    // Initial state - check which step is currently visible
    setTimeout(() => {
      this.checkInitialVisibility();
    }, 100);
  }

  checkInitialVisibility() {
    // Find the step that's currently most visible
    let mostVisibleStep = null;
    let maxVisibility = 0;

    this.steps.forEach(step => {
      const rect = step.getBoundingClientRect();
      const viewportHeight = window.innerHeight;
      
      // Calculate how much of the step is visible
      const visibleTop = Math.max(0, rect.top);
      const visibleBottom = Math.min(viewportHeight, rect.bottom);
      const visibleHeight = Math.max(0, visibleBottom - visibleTop);
      const visibility = visibleHeight / rect.height;
      
      if (visibility > maxVisibility) {
        maxVisibility = visibility;
        mostVisibleStep = step;
      }
    });

    if (mostVisibleStep) {
      this.activateStep(mostVisibleStep);
    } else if (this.steps.length > 0) {
      this.activateStep(this.steps[0]);
    }
  }

  setupIntersectionObserver() {
    const options = {
      root: null,
      rootMargin: '-20% 0px -20% 0px',
      threshold: 0.1
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.activateStep(entry.target);
        }
      });
    }, options);

    this.steps.forEach(step => {
      observer.observe(step);
    });

    this.observers.push(observer);
  }

  setupKeyboardNavigation() {
    document.addEventListener('keydown', (e) => {
      if (e.target.matches('input, textarea, select, button, [contenteditable]')) {
        return;
      }

      switch (e.key) {
        case 'ArrowDown':
        case 'PageDown':
          e.preventDefault();
          this.navigateToNext();
          break;
        case 'ArrowUp':
        case 'PageUp':
          e.preventDefault();
          this.navigateToPrevious();
          break;
      }
    });
  }

  activateStep(step) {
    if (this.currentStep === step) return;

    if (this.currentStep) {
      this.currentStep.classList.remove('active');
    }

    step.classList.add('active');
    this.currentStep = step;
    this.currentStepIndex = this.steps.indexOf(step);

    const sceneId = step.dataset.scene;
    if (sceneId && this.onSceneChange) {
      this.onSceneChange(sceneId);
    }

    if (sceneId) {
      history.replaceState(null, null, `#${sceneId}`);
    }
  }

  navigateToNext() {
    const currentIndex = this.steps.indexOf(this.currentStep);
    if (currentIndex < this.steps.length - 1) {
      const nextStep = this.steps[currentIndex + 1];
      this.scrollToStep(nextStep);
    }
  }

  navigateToPrevious() {
    const currentIndex = this.steps.indexOf(this.currentStep);
    if (currentIndex > 0) {
      const prevStep = this.steps[currentIndex - 1];
      this.scrollToStep(prevStep);
    }
  }

  scrollToStep(step) {
    step.scrollIntoView({
      behavior: 'smooth',
      block: 'center'
    });
  }
}

class AIEnergyScrollytelling {
  constructor() {
    this.data = {};
    this.scroller = null;
    this.scenes = new Map();
    this.currentScene = null;
    this.loading = document.getElementById('loading');
    this.vizContent = document.getElementById('viz-content');
    
    this.init();
  }

  async init() {
    try {
      this.data = await loadData();
      setupA11y();
      setupExportButtons();
      
      this.scroller = new Scroller({
        container: document.querySelector('.scroller'),
        steps: document.querySelectorAll('.step'),
        vizContainer: this.vizContent,
        onSceneChange: this.handleSceneChange.bind(this)
      });
      
      await this.createScenes();
      this.setupModal();
      this.setupSourcesList();
      
      // Initialize first scene
      this.initializeFirstScene();
      
      this.hideLoading();
      
      console.log('AI Energy Scrollytelling initialized successfully');
    } catch (error) {
      console.error('Failed to initialize scrollytelling:', error);
      this.showError('Failed to load data. Please refresh the page.');
    }
  }

  async createScenes() {
    const sceneConfigs = [
      { id: 's1', create: () => createMoneyPileScene(this.data.trainingClaims, this.vizContent) },
      { id: 's2', create: () => createDonutBandScene(this.vizContent) },
      { id: 's2a', create: () => createTilesEquivalencesScene(this.data.inferenceGpt4o, this.vizContent) },
      { id: 's2b', create: () => createStatCardsScene(this.data.mistralFootprint, this.vizContent) },
      { id: 's2c', create: () => createBarPromptSizeScene(this.data.popularLlms, this.vizContent) },
      { id: 's3', create: () => createBandBarsScene(this.data.aiDcElectricity, this.vizContent) },
      { id: 's4', create: () => createReboundSimulatorScene(this.vizContent) },
      { id: 's5', create: () => createActionCardsScene(this.vizContent) }
    ];

    for (const config of sceneConfigs) {
      try {
        const scene = await config.create();
        this.scenes.set(config.id, scene);
      } catch (error) {
        console.error(`Failed to create scene ${config.id}:`, error);
        this.scenes.set(config.id, this.createFallbackScene(config.id));
      }
    }
  }

  createFallbackScene(sceneId) {
    const container = document.createElement('div');
    container.className = 'viz-scene fallback-scene';
    container.innerHTML = `
      <div style="text-align: center; color: var(--muted);">
        <p>Scene ${sceneId} is temporarily unavailable</p>
        <div class="data-missing">Data loading error</div>
      </div>
    `;
    return { container, cleanup: () => {} };
  }

  handleSceneChange(sceneId) {
    console.log('Changing to scene:', sceneId);
    
    // Clear the viz container completely
    this.vizContent.innerHTML = '';

    // Show new scene
    const newSceneObj = this.scenes.get(sceneId);
    if (newSceneObj?.container) {
      // Add the scene to the container
      this.vizContent.appendChild(newSceneObj.container);
      
      // Activate scene immediately
      newSceneObj.container.classList.add('active');
      
      // Call scene-specific activation if available
      if (newSceneObj.activate) {
        newSceneObj.activate();
      }
    } else {
      console.warn('Scene not found:', sceneId);
    }

    this.currentScene = sceneId;
  }

  initializeFirstScene() {
    // Manually activate the first scene since it might already be in view
    const firstStep = document.querySelector('.step[data-scene="s1"]');
    if (firstStep) {
      firstStep.classList.add('active');
      this.handleSceneChange('s1');
    }
  }

  setupModal() {
    const modal = document.getElementById('sources-modal');
    const openBtn = document.querySelector('.sources-button');
    const closeBtn = document.querySelector('.modal-close');

    openBtn?.addEventListener('click', () => {
      modal.classList.add('open');
      modal.setAttribute('aria-hidden', 'false');
      closeBtn?.focus();
    });

    const closeModal = () => {
      modal.classList.remove('open');
      modal.setAttribute('aria-hidden', 'true');
      openBtn?.focus();
    };

    closeBtn?.addEventListener('click', closeModal);
    modal?.addEventListener('click', (e) => {
      if (e.target === modal) closeModal();
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape' && modal.classList.contains('open')) {
        closeModal();
      }
    });
  }

  setupSourcesList() {
    const sourcesList = document.getElementById('sources-list');
    if (!sourcesList) return;

    const sources = this.getAllSources();
    
    sourcesList.innerHTML = sources.map(source => `
      <div class="source-item">
        <div class="source-title">${source.title}</div>
        ${source.url ? `<a href="${source.url}" class="source-url" target="_blank" rel="noopener">${source.url}</a>` : ''}
        ${source.description ? `<div class="source-description">${source.description}</div>` : ''}
      </div>
    `).join('');
  }

  getAllSources() {
    const sources = [];
    
    if (this.data.aiDcElectricity?.sources) {
      this.data.aiDcElectricity.sources.forEach(url => {
        sources.push({
          title: url.includes('technologyreview') ? 'MIT Technology Review' : 'IEA Report',
          url,
          description: 'Data center electricity consumption estimates'
        });
      });
    }

    if (this.data.mistralFootprint?.source) {
      sources.push({
        title: 'Mistral AI Environmental Report',
        url: this.data.mistralFootprint.source,
        description: 'Training and inference environmental impact data'
      });
    }

    sources.push(
      {
        title: 'ArXiv 2505.09598',
        url: 'https://arxiv.org/abs/2505.09598',
        description: 'LLM energy consumption research'
      },
      {
        title: 'ArXiv 2501.16548',
        url: 'https://arxiv.org/abs/2501.16548',
        description: 'Jevons Paradox in AI systems'
      }
    );

    return sources;
  }

  hideLoading() {
    if (this.loading) {
      this.loading.classList.add('hidden');
      setTimeout(() => {
        this.loading.style.display = 'none';
      }, 300);
    }
  }

  showError(message) {
    if (this.loading) {
      this.loading.innerHTML = `
        <div style="text-align: center; color: var(--bad);">
          <p>${message}</p>
          <button onclick="window.location.reload()" style="margin-top: 1rem; padding: 0.5rem 1rem; background: var(--accent); color: var(--bg); border: none; border-radius: 4px; cursor: pointer;">
            Retry
          </button>
        </div>
      `;
    }
  }
}

// Initialize when DOM is loaded
if (document.readyState === 'loading') {
  document.addEventListener('DOMContentLoaded', () => new AIEnergyScrollytelling());
} else {
  new AIEnergyScrollytelling();
} 