// Scene 2b: Mistral Case Study - Stat cards for training and inference
import { SceneManager } from '../scroller.js';

export class StatCardsScene {
  currentView = 'training';

  enter(data) {
    this.renderView(data);
  }

  switchView(view) {
    this.currentView = view;
    this.renderView((window).aiEnergyApp?.getData());
  }

  renderView(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    if (this.currentView === 'training') {
      container.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
          <h3>Mistral Large 2 - Training Footprint</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(250px, 1fr)); gap: 1rem; margin-top: 2rem;">
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="font-size: 2rem;">☁️</div>
              <div style="font-size: 1.5rem; font-weight: bold; color: var(--bad);">20.4 ktCO₂e</div>
              <div style="color: var(--muted);">Greenhouse gas emissions</div>
            </div>
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="font-size: 2rem;">💧</div>
              <div style="font-size: 1.5rem; font-weight: bold; color: var(--accent);">281,000 m³</div>
              <div style="color: var(--muted);">Water consumption</div>
            </div>
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="font-size: 2rem;">⛏️</div>
              <div style="font-size: 1.5rem; font-weight: bold; color: var(--warn);">660 kg Sb eq</div>
              <div style="color: var(--muted);">Resource depletion</div>
            </div>
          </div>
        </div>
      `;
    } else {
      container.innerHTML = `
        <div style="text-align: center; padding: 2rem;">
          <h3>Mistral - Per 400-Token Response</h3>
          <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(280px, 1fr)); gap: 1rem; margin-top: 2rem;">
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                <div style="font-size: 1.2rem; font-weight: bold;">1.14 gCO₂e</div>
                <div style="color: var(--muted);">=</div>
                <div style="color: var(--accent);">10s streaming</div>
              </div>
              <div style="color: var(--muted); font-size: 0.9rem;">Carbon equivalent to online video</div>
            </div>
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                <div style="font-size: 1.2rem; font-weight: bold;">45 mL water</div>
                <div style="color: var(--muted);">=</div>
                <div style="color: var(--accent);">1 pink radish</div>
              </div>
              <div style="color: var(--muted); font-size: 0.9rem;">Water to grow a small vegetable</div>
            </div>
            <div style="background: var(--card); padding: 1.5rem; border-radius: var(--radius); border: var(--border);">
              <div style="display: flex; align-items: center; justify-content: space-between; margin-bottom: 1rem;">
                <div style="font-size: 1.2rem; font-weight: bold;">0.16 mg Sb eq</div>
                <div style="color: var(--muted);">=</div>
                <div style="color: var(--accent);">2¢ coin</div>
              </div>
              <div style="color: var(--muted); font-size: 0.9rem;">Resource depletion equivalent</div>
            </div>
          </div>
        </div>
      `;
    }
  }
} 