// Scene 2c: Bar Chart - Prompt Size vs Energy
import { makeChartAccessible } from '../utils/a11y.js';
import { getEnergyForPromptSize } from '../utils/loadData.js';

export function createBarPromptSizeScene(popularLlmsData, container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s2c';
  
  scene.innerHTML = `
    <div class="bar-chart-scene">
      <div class="chart-header">
        <h3>GPT-4o Energy by Prompt Size</h3>
      </div>
      <svg class="bar-chart" width="500" height="300"></svg>
      <div class="chart-footer">
        <div class="size-legend">
          <div class="legend-item">
            <span class="size-label">Small:</span> 100→300 tokens
          </div>
          <div class="legend-item">
            <span class="size-label">Medium:</span> 1k→1k tokens
          </div>
          <div class="legend-item">
            <span class="size-label">Large:</span> 10k→1.5k tokens
          </div>
        </div>
      </div>
    </div>
  `;

  function createBarChart() {
    if (!popularLlmsData || !Array.isArray(popularLlmsData)) {
      scene.innerHTML = '<div class="error-message">Data not available</div>';
      return;
    }

    // Find GPT-4o data
    const gpt4oData = popularLlmsData.find(d => d.model && d.model.includes('GPT‑4o'));
    
    if (!gpt4oData) {
      scene.innerHTML = '<div class="error-message">GPT-4o data not found</div>';
      return;
    }

    const data = [
      { size: 'Small', energy: gpt4oData.energy_small_wh, tokens: '100→300' },
      { size: 'Medium', energy: gpt4oData.energy_medium_wh, tokens: '1k→1k' },
      { size: 'Large', energy: gpt4oData.energy_large_wh, tokens: '10k→1.5k' }
    ].filter(d => d.energy != null);

    const svg = d3.select(scene.querySelector('.bar-chart'));
    svg.selectAll('*').remove();

    const margin = { top: 20, right: 30, bottom: 40, left: 60 };
    const width = 500 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleBand()
      .domain(data.map(d => d.size))
      .range([0, width])
      .padding(0.3);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.energy) * 1.1])
      .nice()
      .range([height, 0]);

    // Axes
    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale));

    g.append('g')
      .attr('class', 'y-axis')
      .call(d3.axisLeft(yScale));

    // Y-axis label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - margin.left)
      .attr('x', 0 - (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('fill', 'var(--muted)')
      .text('Energy (Wh per response)');

    // Bars
    g.selectAll('.bar')
      .data(data)
      .enter().append('rect')
      .attr('class', 'bar')
      .attr('x', d => xScale(d.size))
      .attr('width', xScale.bandwidth())
      .attr('y', height)
      .attr('height', 0)
      .attr('fill', 'var(--accent)')
      .transition()
      .duration(1000)
      .delay((d, i) => i * 200)
      .attr('y', d => yScale(d.energy))
      .attr('height', d => height - yScale(d.energy));

    // Value labels
    g.selectAll('.value-label')
      .data(data)
      .enter().append('text')
      .attr('class', 'value-label')
      .attr('x', d => xScale(d.size) + xScale.bandwidth() / 2)
      .attr('y', d => yScale(d.energy) - 5)
      .attr('text-anchor', 'middle')
      .style('font-size', '12px')
      .style('font-weight', '600')
      .style('fill', 'var(--fg)')
      .style('opacity', 0)
      .text(d => `${d.energy.toFixed(2)} Wh`)
      .transition()
      .duration(500)
      .delay((d, i) => i * 200 + 800)
      .style('opacity', 1);
  }

  function activate() {
    createBarChart();
  }

  // Make accessible
  makeChartAccessible(
    scene,
    popularLlmsData,
    'Bar chart showing GPT-4o energy consumption by prompt size: small, medium, and large prompts'
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 