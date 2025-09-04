// Scene 5: Action Cards - What can be done
import { makeChartAccessible } from '../utils/a11y.js';

export function createActionCardsScene(container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s5';
  
  scene.innerHTML = `
    <div class="actions-scene">
      <div class="actions-grid" id="actions-grid">
        <!-- Action cards will be populated by JavaScript -->
      </div>
    </div>
  `;

  const actionsGrid = scene.querySelector('#actions-grid');

  // Action data
  const actions = [
    {
      category: 'Model-level',
      icon: '⚡',
      title: 'Efficiency Techniques',
      description: 'Sparsity, quantization, and distillation to reduce model size',
      benefit: 'Up to 90% reduction in inference energy',
      tradeoff: 'Potential accuracy loss',
      link: 'https://arxiv.org/abs/2103.13630'
    },
    {
      category: 'Infrastructure',
      icon: '🏭',
      title: 'Efficient Hardware',
      description: 'Specialized AI chips and optimized data center design',
      benefit: '2-10x better energy efficiency',
      tradeoff: 'High upfront capital costs',
      link: 'https://www.nature.com/articles/s41928-019-0246-6'
    },
    {
      category: 'Infrastructure',
      icon: '🌱',
      title: 'Clean Energy',
      description: 'Renewable energy sourcing and carbon-neutral hosting',
      benefit: 'Near-zero operational emissions',
      tradeoff: 'Geographic and timing constraints',
      link: 'https://www.nature.com/articles/s41558-022-01377-7'
    },
    {
      category: 'Infrastructure',
      icon: '❄️',
      title: 'Advanced Cooling',
      description: 'Liquid cooling, heat reuse for district heating',
      benefit: '20-40% reduction in total energy',
      tradeoff: 'Complex implementation',
      link: 'https://ieeexplore.ieee.org/document/9064721'
    },
    {
      category: 'Policy',
      icon: '📊',
      title: 'Energy Thresholds',
      description: 'Per-inference limits on energy, water, and CO₂e',
      benefit: 'Market-driven efficiency incentives',
      tradeoff: 'Potential innovation constraints',
      link: 'https://arxiv.org/abs/2104.10350'
    },
    {
      category: 'Policy',
      icon: '🔋',
      title: 'Storage Pairing',
      description: 'Battery storage with renewable energy sources',
      benefit: 'Enables 24/7 clean energy',
      tradeoff: 'Additional infrastructure costs',
      link: 'https://www.nature.com/articles/s41560-020-0587-y'
    }
  ];

  function createActionCards() {
    actionsGrid.innerHTML = '';

    actions.forEach((action, index) => {
      const card = document.createElement('div');
      card.className = 'action-card';
      card.setAttribute('data-category', action.category.toLowerCase().replace('-', ''));
      
      card.innerHTML = `
        <div class="action-header">
          <div class="action-icon">${action.icon}</div>
          <div class="action-meta">
            <div class="action-category">${action.category}</div>
            <div class="action-title">${action.title}</div>
          </div>
        </div>
        <div class="action-content">
          <div class="action-description">${action.description}</div>
          <div class="action-impact">
            <div class="impact-item benefit">
              <strong>Benefit:</strong> ${action.benefit}
            </div>
            <div class="impact-item tradeoff">
              <strong>Tradeoff:</strong> ${action.tradeoff}
            </div>
          </div>
        </div>
        <div class="action-footer">
          <a href="${action.link}" target="_blank" rel="noopener" class="action-link">
            Learn more →
          </a>
        </div>
      `;

      // Add hover interaction
      card.addEventListener('mouseenter', () => {
        card.style.transform = 'translateY(-4px)';
        card.style.boxShadow = '0 8px 25px rgba(0, 0, 0, 0.15)';
      });

      card.addEventListener('mouseleave', () => {
        card.style.transform = 'translateY(0)';
        card.style.boxShadow = 'none';
      });

      actionsGrid.appendChild(card);

      // Animate card appearance
      setTimeout(() => {
        card.style.opacity = '0';
        card.style.transform = 'translateY(30px)';
        card.style.transition = 'all 0.6s ease';
        
        requestAnimationFrame(() => {
          card.style.opacity = '1';
          card.style.transform = 'translateY(0)';
        });
      }, index * 150);
    });
  }

  function addCategoryFilter() {
    const categories = [...new Set(actions.map(a => a.category))];
    
    const filterContainer = document.createElement('div');
    filterContainer.className = 'category-filter';
    filterContainer.innerHTML = `
      <div class="filter-label">Filter by category:</div>
      <div class="filter-buttons">
        <button class="filter-btn active" data-category="all">All</button>
        ${categories.map(cat => 
          `<button class="filter-btn" data-category="${cat.toLowerCase().replace('-', '')}">${cat}</button>`
        ).join('')}
      </div>
    `;

    scene.querySelector('.actions-scene').insertBefore(filterContainer, actionsGrid);

    // Add filter functionality
    filterContainer.addEventListener('click', (e) => {
      if (e.target.classList.contains('filter-btn')) {
        // Update active button
        filterContainer.querySelectorAll('.filter-btn').forEach(btn => 
          btn.classList.remove('active')
        );
        e.target.classList.add('active');

        // Filter cards
        const selectedCategory = e.target.dataset.category;
        const cards = actionsGrid.querySelectorAll('.action-card');
        
        cards.forEach(card => {
          if (selectedCategory === 'all' || card.dataset.category === selectedCategory) {
            card.style.display = 'block';
            card.style.opacity = '1';
          } else {
            card.style.opacity = '0.3';
          }
        });
      }
    });
  }

  function activate() {
    createActionCards();
    setTimeout(() => {
      addCategoryFilter();
    }, 500);
  }

  // Make accessible
  makeChartAccessible(
    scene,
    actions,
    `Action cards showing ${actions.length} approaches to reduce AI energy consumption across model-level, infrastructure, and policy categories`
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 