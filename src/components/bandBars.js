// Scene 3: Data Center Electricity - Band bars showing 2024 vs 2028 projections
import { SceneManager } from '../scroller.js';

export class BandBarsScene {
  enter(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3>AI-Specific Electricity Consumption</h3>
        <svg width="600" height="400" style="margin: 2rem 0;">
          <g transform="translate(100, 50)">
            <!-- 2024 Band -->
            <rect x="50" y="200" width="120" height="40" fill="var(--accent)" opacity="0.6">
              <animate attributeName="width" from="0" to="120" dur="1s"/>
            </rect>
            <rect x="50" y="205" width="90" height="30" fill="var(--accent)" opacity="0.8">
              <animate attributeName="width" from="0" to="90" dur="1s" begin="0.2s"/>
            </rect>
            
            <!-- 2028 Band -->
            <rect x="250" y="150" width="200" height="40" fill="var(--bad)" opacity="0.6">
              <animate attributeName="width" from="0" to="200" dur="1s" begin="0.5s"/>
            </rect>
            <rect x="250" y="155" width="160" height="30" fill="var(--bad)" opacity="0.8">
              <animate attributeName="width" from="0" to="160" dur="1s" begin="0.7s"/>
            </rect>
            
            <!-- Labels -->
            <text x="110" y="190" text-anchor="middle" fill="var(--muted)" class="chart-axis">2024</text>
            <text x="350" y="140" text-anchor="middle" fill="var(--muted)" class="chart-axis">2028</text>
            
            <!-- Values -->
            <text x="110" y="280" text-anchor="middle" fill="var(--accent)" font-weight="bold">53-76 TWh</text>
            <text x="350" y="280" text-anchor="middle" fill="var(--bad)" font-weight="bold">165-326 TWh</text>
            
            <!-- Y-axis -->
            <line x1="30" y1="100" x2="30" y2="250" stroke="var(--grid)" stroke-width="1"/>
            <text x="15" y="175" text-anchor="middle" fill="var(--muted)" class="chart-axis" transform="rotate(-90, 15, 175)">TWh/year</text>
          </g>
        </svg>
        <div style="background: var(--card); padding: 1rem; border-radius: var(--radius); margin-top: 1rem;">
          <p style="color: var(--warn); font-weight: bold;">By 2028: >50% of data center power may be AI-specific</p>
          <p style="color: var(--muted);">US data center share of national electricity may triple</p>
        </div>
      </div>
    `;

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }
} 