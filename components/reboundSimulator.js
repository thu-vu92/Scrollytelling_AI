// Scene 4: Rebound Effects Simulator
import { makeChartAccessible } from '../utils/a11y.js';

export function createReboundSimulatorScene(container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s4';
  
  scene.innerHTML = `
    <div class="rebound-scene">
      <div class="simulator-container">
        <h3>Jevons Paradox in AI</h3>
        <p class="rebound-intro">As AI becomes more efficient, usage often increases faster than efficiency improves, leading to higher total energy consumption.</p>
        
        <div class="simulator-controls">
          <div class="slider-group">
            <label for="efficiency-slider">Energy Efficiency Improvement:</label>
            <input type="range" id="efficiency-slider" min="0.1" max="1.0" step="0.05" value="1.0" aria-describedby="efficiency-desc">
            <span id="efficiency-value">1.0x (baseline)</span>
            <small id="efficiency-desc">Lower values = more efficient</small>
          </div>
          
          <div class="slider-group">
            <label for="demand-slider">Usage Growth Multiplier:</label>
            <input type="range" id="demand-slider" min="1" max="10" step="0.2" value="1" aria-describedby="demand-desc">
            <span id="demand-value">1.0x (no growth)</span>
            <small id="demand-desc">Higher values = more usage</small>
          </div>
        </div>
        
        <div class="result-display">
          <div class="result-metrics">
            <div class="result-metric efficiency">
              <span class="metric-label">Energy per Query:</span>
              <span class="metric-value" id="per-query-energy">1.0x</span>
            </div>
            <div class="result-metric demand">
              <span class="metric-label">Total Queries:</span>
              <span class="metric-value" id="total-queries">1.0x</span>
            </div>
            <div class="result-metric total">
              <span class="metric-label">Total Energy:</span>
              <span class="metric-value" id="total-energy">1.0x</span>
            </div>
          </div>
          
          <div class="paradox-indicator">
            <div id="paradox-status" class="paradox-neutral">
              <span class="status-icon">⚖️</span>
              <span class="status-text">Efficiency = Usage Growth</span>
            </div>
          </div>
        </div>
        
        <svg class="rebound-chart" width="100%" height="300" viewBox="0 0 500 300"></svg>
        
        <div class="scenario-examples">
          <button class="scenario-btn" data-efficiency="0.5" data-demand="1.2">Modest Efficiency Gain</button>
          <button class="scenario-btn" data-efficiency="0.3" data-demand="2.5">Major Breakthrough</button>
          <button class="scenario-btn" data-efficiency="0.1" data-demand="8">Revolutionary Efficiency</button>
          <button class="scenario-btn" data-efficiency="1.0" data-demand="1.0">Reset</button>
        </div>
      </div>
    </div>
  `;

  let isInitialized = false;
  let chart = null;

  function initializeChart() {
    const svg = d3.select(scene.querySelector('.rebound-chart'));
    svg.selectAll('*').remove();

    const margin = { top: 40, right: 60, bottom: 60, left: 80 };
    const width = 500 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Scales
    const xScale = d3.scaleLinear()
      .domain([2020, 2030])
      .range([0, width]);

    const yScale = d3.scaleLinear()
      .domain([0, 10])
      .range([height, 0]);

    // Axes
    const xAxis = d3.axisBottom(xScale)
      .tickFormat(d3.format('d'))
      .ticks(5);

    const yAxis = d3.axisLeft(yScale)
      .tickFormat(d => `${d}x`);

    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(xAxis);

    g.append('g')
      .attr('class', 'y-axis')
      .call(yAxis);

    // Axis labels
    g.append('text')
      .attr('class', 'axis-label')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - margin.left)
      .attr('x', 0 - (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .style('fill', 'var(--muted)')
      .style('font-size', '12px')
      .text('Relative to 2020 Baseline');

    g.append('text')
      .attr('class', 'axis-label')
      .attr('transform', `translate(${width / 2}, ${height + margin.bottom - 10})`)
      .style('text-anchor', 'middle')
      .style('fill', 'var(--muted)')
      .style('font-size', '12px')
      .text('Year');

    // Chart title
    svg.append('text')
      .attr('x', 250)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', '600')
      .style('fill', 'var(--fg)')
      .text('AI Energy Consumption Over Time');

    // Add legend
    const legend = svg.append('g')
      .attr('class', 'chart-legend')
      .attr('transform', `translate(${margin.left + width - 150}, ${margin.top + 20})`);

    const legendData = [
      { label: 'Energy per Query', color: 'var(--ok)', style: 'dashed' },
      { label: 'Total Usage', color: 'var(--warn)', style: 'solid' },
      { label: 'Total Energy', color: 'var(--bad)', style: 'solid' }
    ];

    legendData.forEach((item, i) => {
      const legendItem = legend.append('g')
        .attr('transform', `translate(0, ${i * 20})`);

      // Legend line
      legendItem.append('line')
        .attr('x1', 0)
        .attr('x2', 20)
        .attr('y1', 0)
        .attr('y2', 0)
        .attr('stroke', item.color)
        .attr('stroke-width', 3)
        .attr('stroke-dasharray', item.style === 'dashed' ? '5,5' : 'none');

      // Legend text
      legendItem.append('text')
        .attr('x', 25)
        .attr('y', 0)
        .attr('alignment-baseline', 'middle')
        .style('font-size', '11px')
        .style('font-weight', '500')
        .style('fill', 'var(--muted)')
        .text(item.label);
    });

    return { svg, g, xScale, yScale, width, height };
  }

  function updateChart(efficiencyFactor, demandGrowth) {
    if (!chart) return;

    const { g, xScale, yScale } = chart;

    // Clear existing curves
    g.selectAll('.curve-line').remove();
    g.selectAll('.curve-area').remove();
    g.selectAll('.curve-label').remove();
    g.selectAll('.point-marker').remove();

    // Generate data points
    const years = d3.range(2020, 2031);
    
    const efficiencyData = years.map(year => {
      const progress = (year - 2020) / 10;
      const efficiency = 1 - (1 - efficiencyFactor) * progress;
      return { year, value: efficiency };
    });

    const demandData = years.map(year => {
      const progress = (year - 2020) / 10;
      const demand = 1 + (demandGrowth - 1) * progress;
      return { year, value: demand };
    });

    const totalData = years.map(year => {
      const efficiencyPoint = efficiencyData.find(d => d.year === year);
      const demandPoint = demandData.find(d => d.year === year);
      return { 
        year, 
        value: efficiencyPoint.value * demandPoint.value 
      };
    });

    // Line generators
    const line = d3.line()
      .x(d => xScale(d.year))
      .y(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    const area = d3.area()
      .x(d => xScale(d.year))
      .y0(yScale(1))
      .y1(d => yScale(d.value))
      .curve(d3.curveMonotoneX);

    // Draw efficiency curve (decreasing)
    g.append('path')
      .datum(efficiencyData)
      .attr('class', 'curve-line efficiency-line')
      .attr('d', line)
      .attr('fill', 'none')
      .attr('stroke', 'var(--ok)')
      .attr('stroke-width', 3)
      .attr('stroke-dasharray', '5,5')
      .attr('opacity', 0.8);

    // Draw demand curve (increasing)
    g.append('path')
      .datum(demandData)
      .attr('class', 'curve-line demand-line')
      .attr('d', line)
      .attr('fill', 'none')
      .attr('stroke', 'var(--warn)')
      .attr('stroke-width', 3)
      .attr('opacity', 0.8);

    // Draw total energy area and line
    g.append('path')
      .datum(totalData)
      .attr('class', 'curve-area total-area')
      .attr('d', area)
      .attr('fill', 'var(--bad)')
      .attr('opacity', 0.2);

    g.append('path')
      .datum(totalData)
      .attr('class', 'curve-line total-line')
      .attr('d', line)
      .attr('fill', 'none')
      .attr('stroke', 'var(--bad)')
      .attr('stroke-width', 4)
      .attr('opacity', 0.9);

    // Add baseline reference line
    g.append('line')
      .attr('x1', 0)
      .attr('x2', xScale(2030))
      .attr('y1', yScale(1))
      .attr('y2', yScale(1))
      .attr('stroke', 'var(--muted)')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3')
      .attr('opacity', 0.5);

    // Add curve labels with intelligent positioning to prevent overlap
    const labels = [
      { data: efficiencyData, label: 'Energy per Query', color: 'var(--ok)', position: 'start' },
      { data: demandData, label: 'Total Usage', color: 'var(--warn)', position: 'mid' },
      { data: totalData, label: 'Total Energy', color: 'var(--bad)', position: 'end' }
    ];

    // Calculate optimal label positions
    const labelPositions = [];
    
    labels.forEach(({ data, label, color, position }, index) => {
      let point, x, y;
      
      if (position === 'start') {
        point = data[0];
        x = xScale(point.year) - 15;
        y = yScale(point.value);
      } else if (position === 'mid') {
        // Place demand label in the middle of the timeline
        const midIndex = Math.floor(data.length / 2);
        point = data[midIndex];
        x = xScale(point.year);
        y = yScale(point.value) - 15; // Above the line
      } else { // end
        point = data[data.length - 1];
        x = xScale(point.year) + 15;
        y = yScale(point.value);
        
        // If this is the total energy line and it's high, adjust position
        if (label === 'Total Energy' && point.value > 6) {
          y = yScale(point.value) - 10; // Move above the line
        }
      }
      
      // Ensure labels stay within bounds
      x = Math.max(15, Math.min(x, width - 15));
      y = Math.max(15, Math.min(y, height - 5));
      
      labelPositions.push({ x, y, label, color, position, point });

      // Add endpoint markers (only for start and end)
      if (position !== 'mid') {
        g.append('circle')
          .attr('class', 'point-marker')
          .attr('cx', xScale(point.year))
          .attr('cy', yScale(point.value))
          .attr('r', 4)
          .attr('fill', color)
          .attr('opacity', 0.8);
      }
    });

    // Draw labels with calculated positions
    labelPositions.forEach(({ x, y, label, color, position }) => {
      const textAnchor = position === 'start' ? 'end' : 
                        position === 'mid' ? 'middle' : 'start';
      
      g.append('text')
        .attr('class', 'curve-label')
        .attr('x', x)
        .attr('y', y)
        .attr('text-anchor', textAnchor)
        .attr('alignment-baseline', 'middle')
        .style('font-size', '12px')
        .style('font-weight', '600')
        .style('fill', color)
        .style('text-shadow', '1px 1px 2px var(--bg)')
        .text(label);
    });

    // Add 2030 values annotation
    const final2030 = totalData[totalData.length - 1];
    g.append('text')
      .attr('class', 'final-value')
      .attr('x', xScale(2030))
      .attr('y', yScale(final2030.value) - 15)
      .attr('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('font-weight', 'bold')
      .style('fill', 'var(--bad)')
      .text(`${final2030.value.toFixed(1)}x by 2030`);

    // Make chart accessible
    makeChartAccessible(scene.querySelector('.rebound-chart'), 
      'Interactive chart showing the rebound effect in AI energy consumption',
      `Efficiency improvement to ${efficiencyFactor.toFixed(1)}x and demand growth to ${demandGrowth.toFixed(1)}x results in total energy consumption of ${(efficiencyFactor * demandGrowth).toFixed(1)}x`);
  }

  function updateParadoxStatus(efficiency, demand, total) {
    const statusElement = scene.querySelector('#paradox-status');
    const iconElement = statusElement.querySelector('.status-icon');
    const textElement = statusElement.querySelector('.status-text');

    // Remove existing classes
    statusElement.className = 'paradox-indicator';

    if (total > 1.1) {
      statusElement.classList.add('paradox-active');
      iconElement.textContent = '📈';
      textElement.textContent = 'Jevons Paradox: Efficiency ↑ but Total Energy ↑';
    } else if (total < 0.9) {
      statusElement.classList.add('paradox-beneficial');
      iconElement.textContent = '📉';
      textElement.textContent = 'Net Benefit: Total Energy Reduced';
    } else {
      statusElement.classList.add('paradox-neutral');
      iconElement.textContent = '⚖️';
      textElement.textContent = 'Balanced: Efficiency ≈ Usage Growth';
    }
  }

  function activate() {
    if (isInitialized) return;

    // Initialize chart
    chart = initializeChart();

    // Get control elements
    const efficiencySlider = scene.querySelector('#efficiency-slider');
    const demandSlider = scene.querySelector('#demand-slider');
    const efficiencyValue = scene.querySelector('#efficiency-value');
    const demandValue = scene.querySelector('#demand-value');
    const totalEnergy = scene.querySelector('#total-energy');
    const perQueryEnergy = scene.querySelector('#per-query-energy');
    const totalQueries = scene.querySelector('#total-queries');

    function updateValues() {
      const efficiency = parseFloat(efficiencySlider.value);
      const demand = parseFloat(demandSlider.value);
      const total = efficiency * demand;

      // Update display values
      const efficiencyImprovement = (1 / efficiency);
      efficiencyValue.textContent = `${efficiencyImprovement.toFixed(1)}x more efficient`;
      demandValue.textContent = `${demand.toFixed(1)}x usage growth`;
      
      if (perQueryEnergy) perQueryEnergy.textContent = `${efficiency.toFixed(2)}x`;
      if (totalQueries) totalQueries.textContent = `${demand.toFixed(1)}x`;
      totalEnergy.textContent = `${total.toFixed(2)}x`;

      // Update chart
      updateChart(efficiency, demand);
      
      // Update paradox status
      updateParadoxStatus(efficiency, demand, total);
    }

    // Add event listeners
    efficiencySlider.addEventListener('input', updateValues);
    demandSlider.addEventListener('input', updateValues);

    // Scenario buttons
    const scenarioButtons = scene.querySelectorAll('.scenario-btn');
    scenarioButtons.forEach(btn => {
      btn.addEventListener('click', () => {
        const efficiency = parseFloat(btn.dataset.efficiency);
        const demand = parseFloat(btn.dataset.demand);
        
        efficiencySlider.value = efficiency;
        demandSlider.value = demand;
        
        updateValues();
        
        // Animate button press
        btn.style.transform = 'scale(0.95)';
        setTimeout(() => {
          btn.style.transform = 'scale(1)';
        }, 150);
      });
    });

    // Initial render
    updateValues();
    
    // Add accessibility features
    efficiencySlider.setAttribute('aria-label', 'Adjust energy efficiency improvement factor');
    demandSlider.setAttribute('aria-label', 'Adjust usage demand growth factor');
    
    isInitialized = true;
  }

  function cleanup() {
    isInitialized = false;
    chart = null;
  }

  return {
    container: scene,
    activate,
    cleanup
  };
} 