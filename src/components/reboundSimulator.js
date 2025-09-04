// Scene 4: Rebound Effects - Interactive simulator
import { SceneManager } from '../scroller.js';

export class ReboundSimulatorScene {
  enter(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3>Jevons Paradox in AI</h3>
        <svg width="500" height="300" style="margin: 2rem 0;">
          <g transform="translate(50, 50)">
            <!-- Efficiency curve -->
            <path d="M 0 200 Q 200 100 400 50" stroke="var(--ok)" stroke-width="3" fill="none" opacity="0.8"/>
            <text x="200" y="40" text-anchor="middle" fill="var(--ok)" font-size="12px">Energy per inference ↓</text>
            
            <!-- Usage curve -->
            <path d="M 0 180 Q 200 120 400 20" stroke="var(--accent)" stroke-width="3" fill="none" opacity="0.8"/>
            <text x="200" y="15" text-anchor="middle" fill="var(--accent)" font-size="12px">Total usage ↑</text>
            
            <!-- Total energy curve -->
            <path d="M 0 190 Q 200 140 400 80" stroke="var(--bad)" stroke-width="4" fill="none"/>
            <text x="200" y="75" text-anchor="middle" fill="var(--bad)" font-size="14px" font-weight="bold">Total energy ↑</text>
            
            <!-- Axes -->
            <line x1="0" y1="220" x2="400" y2="220" stroke="var(--grid)" stroke-width="1"/>
            <line x1="0" y1="220" x2="0" y2="0" stroke="var(--grid)" stroke-width="1"/>
            <text x="200" y="240" text-anchor="middle" fill="var(--muted)" class="chart-axis">Time</text>
            <text x="-20" y="110" text-anchor="middle" fill="var(--muted)" class="chart-axis" transform="rotate(-90, -20, 110)">Energy</text>
          </g>
        </svg>
        <div id="simulation-output" style="background: var(--card); padding: 1rem; border-radius: var(--radius); margin-top: 1rem;">
          Current simulation:</strong></p>
          Efficiency: <span id="sim-efficiency">1.0x</span> | Demand: <span id="sim-demand">1.0x</span></p>
          Total energy impact: <span id="sim-total" style="color: var(--accent);">1.0x</span></p>
        </div>
      </div>
    `;

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }

  updateSimulation(efficiency, demand) {
    const total = (efficiency * demand).toFixed(1);
    
    const efficiencySpan = document.getElementById('sim-efficiency');
    const demandSpan = document.getElementById('sim-demand');
    const totalSpan = document.getElementById('sim-total');
    
    if (efficiencySpan) efficiencySpan.textContent = `${efficiency.toFixed(1)}x`;
    if (demandSpan) demandSpan.textContent = `${demand.toFixed(1)}x`;
    if (totalSpan) {
      totalSpan.textContent = `${total}x`;
      totalSpan.style.color = parseFloat(total) > 1 ? 'var(--bad)' : 'var(--ok)';
    }
  }
} 