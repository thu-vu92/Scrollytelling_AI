// Scrollytelling infrastructure with IntersectionObserver


export class Scroller {
  observer: IntersectionObserver;
  currentScene  = null;
  scenes: Map<string, SceneManager> = new Map();
  data = null;

  constructor() {
    this.observer = this.createObserver();
    this.setupSteps();
  }

  createObserver(): IntersectionObserver {
    return new IntersectionObserver(
      (entries) => {
        entries.forEach(entry => {
          const step = entry.target;
          const scene = step.dataset.scene;
          
          if (entry.isIntersecting && entry.intersectionRatio > 0.5) {
            this.activateScene(scene, step);
          }
        });
      },
      {
        root,
        rootMargin: '-20% 0px -20% 0px',
        threshold: [0, 0.25, 0.5, 0.75, 1]
      }
    );
  }

  setupSteps() {
    const steps = document.querySelectorAll('.step');
    steps.forEach(step => {
      this.observer.observe(step);
    });
  }

  activateScene(sceneName | undefined, stepElement) {
    if (!sceneName || sceneName === this.currentScene) return;

    // Exit previous scene
    if (this.currentScene) {
      const prevScene = this.scenes.get(this.currentScene);
      if (prevScene?.exit) {
        prevScene.exit();
      }
      
      // Remove active class from previous step
      const prevStep = document.querySelector('.step.active');
      if (prevStep) {
        prevStep.classList.remove('active');
      }
    }

    // Enter new scene
    this.currentScene = sceneName;
    stepElement.classList.add('active');
    
    const scene = this.scenes.get(sceneName);
    if (scene) {
      scene.enter(this.data);
    }

    // Announce scene change for accessibility
    this.announceSceneChange(sceneName, stepElement);
  }

  announceSceneChange(sceneName, stepElement) {
    const title = stepElement.querySelector('h2')?.textContent || sceneName;
    const description = stepElement.querySelector('p')?.textContent || '';
    
    // Import a11yManager dynamically to avoid circular imports
    import('./utils/a11y.js').then(({ a11yManager }) => {
      a11yManager.announceSceneChange(title, description);
    });
  }

  // Register a scene manager
  registerScene(name, manager: SceneManager) {
    this.scenes.set(name, manager);
  }

  // Set data for all scenes
  setData(data) {
    this.data = data;
    
    // Update current scene if it has an update method
    if (this.currentScene) {
      const scene = this.scenes.get(this.currentScene);
      if (scene?.update) {
        scene.update(data);
      }
    }
  }

  // Get current scene name
  getCurrentScene()  {
    return this.currentScene;
  }

  // Smooth scroll to a specific step
  scrollToStep(stepId) {
    const step = document.getElementById(stepId);
    if (step) {
      step.scrollIntoView({
        behavior: 'smooth',
        block: 'center'
      });
    }
  }

  // Get all registered scenes
  getScenes()[] {
    return Array.from(this.scenes.keys());
  }

  // Manually trigger scene activation (for testing or programmatic control)
  activateSceneManually(sceneName) {
    const step = document.querySelector(`[data-scene="${sceneName}"]`);
    if (step) {
      this.activateScene(sceneName, step);
    }
  }

  // Check if a scene is currently active
  isSceneActive(sceneName) {
    return this.currentScene === sceneName;
  }

  // Destroy the scroller and clean up observers
  destroy() {
    this.observer.disconnect();
    this.scenes.clear();
    this.currentScene = null;
  }

  // Get progress through the story (0-1)
  getProgress() {
    const steps = document.querySelectorAll('.step');
    const activeStep = document.querySelector('.step.active');
    
    if (!activeStep || steps.length === 0) return 0;
    
    const activeIndex = Array.from(steps).indexOf(activeStep);
    return activeIndex / (steps.length - 1);
  }

  // Add progress indicator
  addProgressIndicator() {
    const indicator = document.createElement('div');
    indicator.className = 'scroll-progress';
    indicator.innerHTML = `
      <div class="progress-bar">
        <div class="progress-fill"></div>
      </div>
      <div class="progress-text">
        <span class="current-step">1</span> / <span class="total-steps">${document.querySelectorAll('.step').length}</span>
      </div>
    `;
    
    // Add styles
    const style = document.createElement('style');
    style.textContent = `
      .scroll-progress {
        position: fixed;
        top: 1rem;
        right: 1rem;
        background: var(--card);
        border: var(--border);
        border-radius: calc(var(--radius) / 2);
        padding: 0.75rem;
        font-size: 0.85rem;
        z-index: 100;
        display: flex;
        align-items: center;
        gap: 0.75rem;
        box-shadow: var(--shadow);
      }
      
      .progress-bar {
        width: 60px;
        height: 4px;
        background: var(--grid);
        border-radius: 2px;
        overflow: hidden;
      }
      
      .progress-fill {
        height: 100%;
        background: var(--accent);
        transition: width 0.3s ease;
        width: 0%;
      }
      
      .progress-text {
        color: var(--muted);
        font-family: var(--font-mono);
        font-size: 0.8rem;
      }
      
      @media (max-width: 768px) {
        .scroll-progress {
          top: auto;
          bottom: 1rem;
          right: 1rem;
          left: 1rem;
          justify-content: center;
        }
      }
    `;
    
    if (!document.head.querySelector('style[data-progress]')) {
      style.setAttribute('data-progress', 'true');
      document.head.appendChild(style);
    }
    
    document.body.appendChild(indicator);
    
    // Update progress on scene changes
    const updateProgress = () => {
      const progress = this.getProgress();
      const steps = document.querySelectorAll('.step');
      const activeStep = document.querySelector('.step.active');
      const currentIndex = activeStep ? Array.from(steps).indexOf(activeStep) + 1 : 1;
      
      const progressFill = indicator.querySelector('.progress-fill');
      const currentStepSpan = indicator.querySelector('.current-step');
      
      if (progressFill) {
        progressFill.style.width = `${progress * 100}%`;
      }
      if (currentStepSpan) {
        currentStepSpan.textContent = currentIndex.toString();
      }
    };
    
    // Update on scroll
    const steps = document.querySelectorAll('.step');
    const progressObserver = new IntersectionObserver((entries) => {
      updateProgress();
    }, { threshold: 0.5 });
    
    steps.forEach(step => progressObserver.observe(step));
  }
}

export const scroller = new Scroller(); 