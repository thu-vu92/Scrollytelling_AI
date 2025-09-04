// Scene 2c: Energy Drivers - Bar chart for prompt size and scatter plots
import { SceneManager } from '../scroller.js';

export class BarPromptSizeScene {
  enter(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3>GPT-4o Energy by Prompt Size</h3>
        <svg width="500" height="300" style="margin: 2rem 0;">
          <g transform="translate(80, 20)">
            <!-- Bars -->
            <rect x="50" y="180" width="80" height="80" fill="var(--accent)" opacity="0.8">
              <animate attributeName="height" from="0" to="80" dur="1s" begin="0s"/>
              <animate attributeName="y" from="260" to="180" dur="1s" begin="0s"/>
            </rect>
            <rect x="150" y="120" width="80" height="140" fill="var(--accent)" opacity="0.8">
              <animate attributeName="height" from="0" to="140" dur="1s" begin="0.3s"/>
              <animate attributeName="y" from="260" to="120" dur="1s" begin="0.3s"/>
            </rect>
            <rect x="250" y="80" width="80" height="180" fill="var(--accent)" opacity="0.8">
              <animate attributeName="height" from="0" to="180" dur="1s" begin="0.6s"/>
              <animate attributeName="y" from="260" to="80" dur="1s" begin="0.6s"/>
            </rect>
            
            <!-- Labels -->
            <text x="90" y="280" text-anchor="middle" fill="var(--muted)" class="chart-axis">Small</text>
            <text x="190" y="280" text-anchor="middle" fill="var(--muted)" class="chart-axis">Medium</text>
            <text x="290" y="280" text-anchor="middle" fill="var(--muted)" class="chart-axis">Large</text>
            
            <!-- Values -->
            <text x="90" y="170" text-anchor="middle" fill="white" font-weight="bold">0.42</text>
            <text x="190" y="110" text-anchor="middle" fill="white" font-weight="bold">1.21</text>
            <text x="290" y="70" text-anchor="middle" fill="white" font-weight="bold">1.79</text>
            
            <!-- Y-axis -->
            <line x1="40" y1="60" x2="40" y2="260" stroke="var(--grid)" stroke-width="1"/>
            <text x="25" y="160" text-anchor="middle" fill="var(--muted)" class="chart-axis" transform="rotate(-90, 25, 160)">Energy (Wh)</text>
          </g>
        </svg>
        <p style="color: var(--muted); margin-top: 1rem;">Energy consumption scales with prompt length and response size</p>
      </div>
    `;

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }
} 