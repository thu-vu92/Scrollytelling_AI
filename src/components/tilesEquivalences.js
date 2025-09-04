// Scene 2a: GPT-4o Case Study - Tiles showing equivalences
import { SceneManager } from '../scroller.js';

export class TilesEquivalencesScene {
  enter(data) {
    const container = document.getElementById('chart-container');
    if (!container) return;

    container.innerHTML = `
      <div style="text-align: center; padding: 2rem;">
        <h3>GPT-4o Daily Impact</h3>
        <div style="display: grid; grid-template-columns: repeat(auto-fit, minmax(200px, 1fr)); gap: 1rem; margin-top: 2rem;">
          <div style="background: var(--card); padding: 1rem; border-radius: var(--radius); border: var(--border);">
            <div style="font-size: 2rem;">🏠</div>
            <div style="font-size: 1.2rem; font-weight: bold; color: var(--accent);">35,000</div>
            <div style="color: var(--muted);">U.S. homes powered annually</div>
          </div>
          <div style="background: var(--card); padding: 1rem; border-radius: var(--radius); border: var(--border);">
            <div style="font-size: 2rem;">💧</div>
            <div style="font-size: 1.2rem; font-weight: bold; color: var(--accent);">1.2M</div>
            <div style="color: var(--muted);">People's annual drinking water</div>
          </div>
          <div style="background: var(--card); padding: 1rem; border-radius: var(--radius); border: var(--border);">
            <div style="font-size: 2rem;">🌳</div>
            <div style="font-size: 1.2rem; font-weight: bold; color: var(--accent);">Chicago</div>
            <div style="color: var(--muted);">Forest equivalent</div>
          </div>
        </div>
      </div>
    `;
  }
} 