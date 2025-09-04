// Scene 2a: GPT-4o Equivalences (Tile Grid)
import { makeChartAccessible } from '../utils/a11y.js';

export function createTilesEquivalencesScene(gpt4oData, container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s2a';
  
  scene.innerHTML = `
    <div class="equivalences-scene">
      <div class="query-info">
        <div class="query-stat">
          <span class="stat-value">${gpt4oData?.wh_per_query || 0.42}</span>
          <span class="stat-label">Wh per query</span>
        </div>
        <div class="query-stat">
          <span class="stat-value">${gpt4oData?.queries_per_day_millions || 700}M</span>
          <span class="stat-label">queries/day</span>
        </div>
      </div>
      <div class="equivalence-tiles" id="equivalence-tiles">
        <!-- Tiles will be populated by JavaScript -->
      </div>
      <div class="data-note">
        <span class="data-missing">As provided – not recomputed</span>
      </div>
    </div>
  `;

  const tilesContainer = scene.querySelector('#equivalence-tiles');

  // Create equivalence data
  const equivalences = [
    {
      id: 'homes',
      icon: createHomeIcon(),
      value: gpt4oData?.provided_equivalences?.us_homes_electricity_equiv || 35000,
      label: 'U.S. homes annual electricity',
      color: 'var(--accent)',
      format: (val) => val.toLocaleString()
    },
    {
      id: 'water',
      icon: createWaterIcon(),
      value: gpt4oData?.provided_equivalences?.freshwater_evap_people_drinking_needs || 1200000,
      label: 'people annual drinking water',
      color: 'var(--ok)',
      format: (val) => (val / 1000000).toFixed(1) + 'M'
    },
    {
      id: 'forest',
      icon: createForestIcon(),
      value: gpt4oData?.provided_equivalences?.forest_equiv_city || 'Chicago',
      label: 'forest equivalent',
      color: 'var(--warn)',
      format: (val) => typeof val === 'string' ? val : val.toString()
    }
  ];

  function createHomeIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M10 20v-6h4v6h5v-8h3L12 3 2 12h3v8z"/>
      </svg>
    `;
  }

  function createWaterIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M12 2c-5.33 4.55-8 8.48-8 11.8 0 4.98 3.8 8.2 8 8.2s8-3.22 8-8.2c0-3.32-2.67-7.25-8-11.8z"/>
      </svg>
    `;
  }

  function createForestIcon() {
    return `
      <svg viewBox="0 0 24 24" fill="currentColor">
        <path d="M16.5 12c0-1.77-1.02-3.29-2.5-4.03v2.21l2.45 2.45c.03-.21.05-.42.05-.63zm2.5 0c0 .94-.2 1.82-.54 2.64l1.51 1.51C20.63 14.91 21 13.5 21 12c0-4.28-2.99-7.86-7-8.77v2.06c2.89.86 5 3.54 5 6.71zm-9-8.77C5.51 4.14 2.5 7.72 2.5 12s3.01 7.86 7.5 8.77v-2.06c-2.89-.86-5-3.54-5-6.71s2.11-5.85 5-6.71V3.23z"/>
      </svg>
    `;
  }

  function createTiles() {
    tilesContainer.innerHTML = '';

    equivalences.forEach((eq, index) => {
      const tile = document.createElement('div');
      tile.className = 'equivalence-tile';
      tile.setAttribute('data-equivalence', eq.id);
      
      tile.innerHTML = `
        <div class="tile-icon" style="color: ${eq.color}">
          ${eq.icon}
        </div>
        <div class="tile-value" id="value-${eq.id}">0</div>
        <div class="tile-label">${eq.label}</div>
      `;

      // Add tooltip
      tile.setAttribute('title', `Annual impact equivalent: ${eq.format(eq.value)} ${eq.label}`);
      
      tilesContainer.appendChild(tile);

      // Animate tile appearance
      setTimeout(() => {
        tile.style.opacity = '0';
        tile.style.transform = 'translateY(20px)';
        tile.style.transition = 'opacity 0.6s ease, transform 0.6s ease';
        
        requestAnimationFrame(() => {
          tile.style.opacity = '1';
          tile.style.transform = 'translateY(0)';
        });

        // Animate counter
        animateCounter(`value-${eq.id}`, eq.value, eq.format, 1500 + index * 200);
      }, index * 300);
    });
  }

  function animateCounter(elementId, targetValue, formatter, delay) {
    setTimeout(() => {
      const element = document.getElementById(elementId);
      if (!element) return;

      if (typeof targetValue === 'string') {
        // For text values like "Chicago"
        element.textContent = targetValue;
        return;
      }

      // For numeric values
      const startValue = 0;
      const duration = 2000;
      const startTime = performance.now();

      function updateCounter(currentTime) {
        const elapsed = currentTime - startTime;
        const progress = Math.min(elapsed / duration, 1);
        
        // Ease out animation
        const easeProgress = 1 - Math.pow(1 - progress, 3);
        const currentValue = startValue + (targetValue - startValue) * easeProgress;
        
        element.textContent = formatter(Math.round(currentValue));

        if (progress < 1) {
          requestAnimationFrame(updateCounter);
        }
      }

      requestAnimationFrame(updateCounter);
    }, delay);
  }

  // Create grid visualization for homes
  function createHomesGrid() {
    const homesData = equivalences.find(eq => eq.id === 'homes');
    if (!homesData) return;

    const tile = tilesContainer.querySelector('[data-equivalence="homes"]');
    if (!tile) return;

    // Add a mini grid visualization
    const gridContainer = document.createElement('div');
    gridContainer.className = 'homes-grid';
    gridContainer.style.cssText = `
      position: absolute;
      bottom: 8px;
      left: 50%;
      transform: translateX(-50%);
      width: 40px;
      height: 20px;
      display: grid;
      grid-template-columns: repeat(8, 1fr);
      grid-template-rows: repeat(4, 1fr);
      gap: 1px;
    `;

    // Add mini home icons
    for (let i = 0; i < 32; i++) {
      const miniHome = document.createElement('div');
      miniHome.style.cssText = `
        background: ${homesData.color};
        width: 100%;
        height: 100%;
        opacity: 0;
        border-radius: 1px;
      `;
      
      setTimeout(() => {
        miniHome.style.opacity = '0.7';
        miniHome.style.transition = 'opacity 0.3s ease';
      }, i * 50 + 2000);

      gridContainer.appendChild(miniHome);
    }

    tile.style.position = 'relative';
    tile.appendChild(gridContainer);
  }

  function activate() {
    createTiles();
    setTimeout(() => {
      createHomesGrid();
    }, 1000);
  }

  // Make accessible
  const equivalencesSummary = equivalences.map(eq => 
    `${eq.format(eq.value)} ${eq.label}`
  ).join(', ');

  makeChartAccessible(
    scene,
    equivalences,
    `GPT-4o daily impact equivalences: ${equivalencesSummary}. Based on ${gpt4oData?.wh_per_query || 0.42} Wh per query and ${gpt4oData?.queries_per_day_millions || 700} million queries per day.`
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 