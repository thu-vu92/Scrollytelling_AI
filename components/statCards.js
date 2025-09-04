// Scene 2b: Mistral Footprint (Training + Inference Cards)
import { makeChartAccessible } from '../utils/a11y.js';

export function createStatCardsScene(mistralData, container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s2b';
  
  scene.innerHTML = `
    <div class="mistral-scene">
      <div class="toggle-controls">
        <button class="toggle-btn active" data-view="training">Training Footprint</button>
        <button class="toggle-btn" data-view="inference">Inference Impact</button>
      </div>
      <div class="cards-container">
        <div class="view-section" id="training-view">
          <div class="stat-cards">
            <!-- Training cards will be populated -->
          </div>
        </div>
        <div class="view-section hidden" id="inference-view">
          <div class="stat-cards">
            <!-- Inference cards will be populated -->
          </div>
        </div>
      </div>
      <div class="source-link">
        <a href="${mistralData?.source || '#'}" target="_blank" rel="noopener">
          View Mistral's full environmental report →
        </a>
      </div>
    </div>
  `;

  const trainingCards = [
    {
      icon: '☁️',
      value: mistralData?.training_large2?.ghg_ktco2e || 20.4,
      unit: 'ktCO₂e',
      label: 'GHG Emissions',
      color: 'var(--bad)'
    },
    {
      icon: '💧',
      value: mistralData?.training_large2?.water_m3 || 281000,
      unit: 'm³',
      label: 'Water Usage',
      color: 'var(--ok)',
      format: (val) => val.toLocaleString()
    },
    {
      icon: '⛏️',
      value: mistralData?.training_large2?.resource_depletion_kg_sb_eq || 660,
      unit: 'kg Sb eq',
      label: 'Resource Depletion',
      color: 'var(--warn)'
    }
  ];

  const inferenceCards = [
    {
      icon: '☁️',
      value: mistralData?.inference_lechat_400tokens?.gco2e || 1.14,
      unit: 'gCO₂e',
      label: 'per 400 tokens',
      equivalent: `${mistralData?.inference_lechat_400tokens?.equivalences?.gco2e_to_streaming_seconds || 10}s streaming`,
      color: 'var(--bad)'
    },
    {
      icon: '💧',
      value: mistralData?.inference_lechat_400tokens?.water_ml || 45,
      unit: 'mL',
      label: 'Water per query',
      equivalent: `${mistralData?.inference_lechat_400tokens?.equivalences?.water_ml_to_pink_radish || 1} pink radish`,
      color: 'var(--ok)'
    },
    {
      icon: '⛏️',
      value: mistralData?.inference_lechat_400tokens?.resource_depletion_mg_sb_eq || 0.16,
      unit: 'mg Sb eq',
      label: 'Resource impact',
      equivalent: `${mistralData?.inference_lechat_400tokens?.equivalences?.sb_eq_to_two_cent_coin || 1} €0.02 coin`,
      color: 'var(--warn)'
    }
  ];

  function createCards(cards, containerId) {
    const container = scene.querySelector(`#${containerId} .stat-cards`);
    container.innerHTML = '';

    cards.forEach((card, index) => {
      const cardElement = document.createElement('div');
      cardElement.className = 'stat-card';
      
      cardElement.innerHTML = `
        <div class="card-icon" style="color: ${card.color}">${card.icon}</div>
        <div class="card-value" style="color: ${card.color}">
          <span class="value-number" id="value-${containerId}-${index}">0</span>
          <span class="value-unit">${card.unit}</span>
        </div>
        <div class="card-label">${card.label}</div>
        ${card.equivalent ? `<div class="card-equivalent">≈ ${card.equivalent}</div>` : ''}
      `;

      container.appendChild(cardElement);

      // Animate value
      setTimeout(() => {
        animateValue(`value-${containerId}-${index}`, card.value, card.format);
      }, index * 200);
    });
  }

  function animateValue(elementId, targetValue, formatter = null) {
    const element = document.getElementById(elementId);
    if (!element) return;

    const startValue = 0;
    const duration = 1500;
    const startTime = performance.now();

    function updateValue(currentTime) {
      const elapsed = currentTime - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentValue = startValue + (targetValue - startValue) * easeProgress;
      
      if (formatter) {
        element.textContent = formatter(currentValue);
      } else {
        element.textContent = currentValue.toFixed(currentValue < 10 ? 2 : 0);
      }

      if (progress < 1) {
        requestAnimationFrame(updateValue);
      }
    }

    requestAnimationFrame(updateValue);
  }

  function setupToggle() {
    const toggleBtns = scene.querySelectorAll('.toggle-btn');
    const trainingView = scene.querySelector('#training-view');
    const inferenceView = scene.querySelector('#inference-view');

    toggleBtns.forEach(btn => {
      btn.addEventListener('click', () => {
        // Update active button
        toggleBtns.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Switch views
        const view = btn.dataset.view;
        if (view === 'training') {
          trainingView.classList.remove('hidden');
          inferenceView.classList.add('hidden');
        } else {
          trainingView.classList.add('hidden');
          inferenceView.classList.remove('hidden');
        }
      });
    });
  }

  function activate() {
    createCards(trainingCards, 'training-view');
    createCards(inferenceCards, 'inference-view');
    setupToggle();
  }

  // Make accessible
  makeChartAccessible(
    scene,
    { training: trainingCards, inference: inferenceCards },
    'Mistral environmental impact data showing training footprint and per-inference resource consumption with real-world equivalences'
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 