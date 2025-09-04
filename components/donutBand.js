// Scene 2: Inference Dominance (Donut Band Chart)
import { makeChartAccessible } from '../utils/a11y.js';

export function createDonutBandScene(container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s2';
  
  scene.innerHTML = `
    <div class="donut-scene">
      <div class="chart-container">
        <svg class="donut-chart" width="400" height="400"></svg>
        <div class="chart-legend">
          <div class="legend-item">
            <div class="legend-color" style="background: var(--muted)"></div>
            <span>Training (10-20%)</span>
          </div>
          <div class="legend-item">
            <div class="legend-color" style="background: var(--accent)"></div>
            <span>Inference (80-90%)</span>
          </div>
        </div>
      </div>
    </div>
  `;

  const svg = d3.select(scene.querySelector('.donut-chart'));
  const width = 400;
  const height = 400;
  const radius = Math.min(width, height) / 2;
  const innerRadius = radius * 0.5;

  // Data for training vs inference
  const data = [
    { label: 'Training', min: 10, max: 20, color: 'var(--muted)' },
    { label: 'Inference', min: 80, max: 90, color: 'var(--accent)' }
  ];

  function createDonutChart() {
    svg.selectAll('*').remove();

    const g = svg.append('g')
      .attr('transform', `translate(${width/2}, ${height/2})`);

    // Create arc generators
    const arcInner = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(radius - 10);

    const arcOuter = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(radius);

    // Create pie layout
    const pie = d3.pie()
      .value(d => (d.min + d.max) / 2) // Use average for display
      .sort(null)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    const pieData = pie(data);

    // Add background ring
    g.append('circle')
      .attr('r', radius)
      .attr('fill', 'none')
      .attr('stroke', 'var(--grid)')
      .attr('stroke-width', 2);

    // Create bands for uncertainty
    const bands = g.selectAll('.uncertainty-band')
      .data(pieData)
      .enter().append('g')
      .attr('class', 'uncertainty-band');

    // Add inner arcs (minimum values)
    const pieMin = d3.pie()
      .value(d => d.min)
      .sort(null)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    const pieMax = d3.pie()
      .value(d => d.max)
      .sort(null)
      .startAngle(0)
      .endAngle(2 * Math.PI);

    const minData = pieMin(data);
    const maxData = pieMax(data);

    // Create gradient for uncertainty bands
    const defs = svg.append('defs');
    
    data.forEach((d, i) => {
      const gradient = defs.append('linearGradient')
        .attr('id', `gradient-${i}`)
        .attr('gradientUnits', 'userSpaceOnUse');
      
      gradient.append('stop')
        .attr('offset', '0%')
        .attr('stop-color', d.color)
        .attr('stop-opacity', 0.6);
      
      gradient.append('stop')
        .attr('offset', '100%')
        .attr('stop-color', d.color)
        .attr('stop-opacity', 0.9);
    });

    // Add uncertainty bands
    bands.each(function(d, i) {
      const band = d3.select(this);
      const minArc = arcOuter(minData[i]);
      const maxArc = arcOuter(maxData[i]);
      
      // Create path that represents the uncertainty band
      const startAngleMin = minData[i].startAngle;
      const endAngleMin = minData[i].endAngle;
      const startAngleMax = maxData[i].startAngle;
      const endAngleMax = maxData[i].endAngle;
      
      // Calculate band path
      const outerArcMin = d3.arc()
        .innerRadius(innerRadius)
        .outerRadius(radius)
        .startAngle(startAngleMin)
        .endAngle(endAngleMin);
      
      const outerArcMax = d3.arc()
        .innerRadius(innerRadius)
        .outerRadius(radius)
        .startAngle(startAngleMax)
        .endAngle(endAngleMax);

      // Add the band
      band.append('path')
        .attr('d', outerArcMax)
        .attr('fill', `url(#gradient-${i})`)
        .attr('stroke', d.data.color)
        .attr('stroke-width', 1)
        .attr('opacity', 0)
        .transition()
        .delay(i * 400)
        .duration(800)
        .attr('opacity', 1);

      // Add percentage labels
      const labelArc = d3.arc()
        .innerRadius(radius * 0.75)
        .outerRadius(radius * 0.75);

      band.append('text')
        .attr('transform', `translate(${labelArc.centroid(maxData[i])})`)
        .attr('text-anchor', 'middle')
        .attr('font-size', '14px')
        .attr('font-weight', '600')
        .attr('fill', 'var(--fg)')
        .attr('opacity', 0)
        .text(`${d.data.min}-${d.data.max}%`)
        .transition()
        .delay(i * 400 + 600)
        .duration(400)
        .attr('opacity', 1);
    });

    // Add center label
    const centerText = g.append('g')
      .attr('class', 'center-text')
      .attr('text-anchor', 'middle');

    centerText.append('text')
      .attr('y', -10)
      .attr('font-size', '24px')
      .attr('font-weight', '700')
      .attr('fill', 'var(--fg)')
      .attr('opacity', 0)
      .text('AI Compute')
      .transition()
      .delay(1200)
      .duration(400)
      .attr('opacity', 1);

    centerText.append('text')
      .attr('y', 15)
      .attr('font-size', '16px')
      .attr('fill', 'var(--muted)')
      .attr('opacity', 0)
      .text('Distribution')
      .transition()
      .delay(1400)
      .duration(400)
      .attr('opacity', 1);
  }

  function activate() {
    createDonutChart();
  }

  // Make accessible
  makeChartAccessible(
    scene,
    data,
    'Donut chart showing AI compute distribution: Training uses 10-20% while Inference dominates with 80-90% of total compute'
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 