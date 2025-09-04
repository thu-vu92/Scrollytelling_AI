// Scene 5: Solutions - Action cards with recommendations
import { SceneManager } from '../scroller.js';

export class ActionCardsScene {
  enter(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3>Action Areas for AI Energy Efficiency</h3>
        <p style="color: var(--muted); margin-bottom: 2rem;">Multiple approaches can reduce AI's environmental impact</p>
      </div>
    `;

    // Populate action cards in footer
    this.populateActionCards();

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }

  populateActionCards() {
    const actionGrid = document.getElementById('action-grid');
    if (!actionGrid) return;

    const actions = [
      {
        icon: '🧠',
        title: 'Model-Level Optimizations',
        description: 'Reduce computational requirements without sacrificing performance',
        benefit: '↓ 2-10x energy per inference through sparsity and quantization',
        tradeoff: 'May require retraining or slight accuracy trade-offs',
        link: '#',
        linkText: 'Learn about model compression'
      },
      {
        icon: '⚡',
        title: 'Hardware Efficiency',
        description: 'Purpose-built AI chips and improved cooling systems',
        benefit: '↓ 3-5x energy through specialized processors',
        tradeoff: 'High upfront costs and vendor lock-in',
        link: '#',
        linkText: 'Explore AI hardware trends'
      },
      {
        icon: '🌱',
        title: 'Clean Energy Sourcing',
        description: 'Power data centers with renewable energy sources',
        benefit: '↓ 50-90% carbon footprint with same energy use',
        tradeoff: 'Limited by grid availability and intermittency',
        link: '#',
        linkText: 'See renewable energy projects'
      },
      {
        icon: '🏭',
        title: 'Heat Recovery & Reuse',
        description: 'Capture waste heat for district heating and other uses',
        benefit: '↑ 20-40% overall energy efficiency through waste heat recovery',
        tradeoff: 'Requires infrastructure investment and urban integration',
        link: '#',
        linkText: 'View heat recovery examples'
      },
      {
        icon: '📊',
        title: 'Usage Optimization',
        description: 'Smart scheduling and workload distribution',
        benefit: '↓ 10-30% energy through better resource utilization',
        tradeoff: 'May increase latency for non-critical workloads',
        link: '#',
        linkText: 'Read about smart scheduling'
      },
      {
        icon: '📏',
        title: 'Policy & Standards',
        description: 'Set energy, water, and carbon thresholds per inference',
        benefit: 'Drives industry-wide adoption of efficient practices',
        tradeoff: 'Regulatory complexity and compliance costs',
        link: '#',
        linkText: 'View policy recommendations'
      }
    ];

    actionGrid.innerHTML = actions.map(action => `
      <div class="action-card">
        <h4>
          <span style="font-size: 1.5rem; margin-right: 0.5rem;" aria-hidden="true">${action.icon}</span>
          ${action.title}
        </h4>
        ${action.description}</p>
        <div class="benefit">✓ ${action.benefit}</div>
        <div class="tradeoff">⚠ ${action.tradeoff}</div>
        <a href="${action.link}" target="_blank" rel="noopener noreferrer">${action.linkText} →</a>
      </div>
    `).join('');
  }
} 