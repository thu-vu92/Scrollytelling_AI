// Scene 3: Data Center Electricity (Band Bars)
import { makeChartAccessible } from '../utils/a11y.js';

export function createBandBarsScene(dcData, container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s3';
  
  let isInitialized = false;
  
  scene.innerHTML = `
    <div class="datacenter-scene">
      <div class="country-comparison">
        <div class="silhouette-container">
          <h4>US Data Centers 2024 ≈ ${dcData?.us_dc_2024_equiv_country || 'Thailand'}</h4>
          <svg class="country-silhouette" width="300" height="150"></svg>
        </div>
      </div>
      <div class="chart-container">
        <h3>AI-Specific Electricity Consumption</h3>
        <svg class="band-chart" width="500" height="300"></svg>
        <div class="chart-annotations">
          <div class="annotation">
            <span class="annotation-label">By 2028:</span>
            <span class="annotation-text">>50% of data center power may be AI-specific</span>
          </div>
          <div class="annotation">
            <span class="annotation-label">Projection:</span>
            <span class="annotation-text">US data center share of national electricity may triple</span>
          </div>
        </div>
      </div>
    </div>
  `;

  function createCountrySilhouette() {
    const svg = d3.select(scene.querySelector('.country-silhouette'));
    svg.selectAll('*').remove();

    // Create a stylized representation instead of exact Thailand outline
    // Focus on clear communication rather than geographic accuracy
    
    // Add glow effect
    const defs = svg.append('defs');
    const glow = defs.append('filter')
      .attr('id', 'country-glow')
      .attr('x', '-20%')
      .attr('y', '-20%')
      .attr('width', '140%')
      .attr('height', '140%');

    glow.append('feGaussianBlur')
      .attr('stdDeviation', '4')
      .attr('result', 'coloredBlur');

    const feMerge = glow.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Create a stylized country representation with flag colors
    const flagGroup = svg.append('g').attr('transform', 'translate(150, 75)');
    
    // Thai flag stripes (red-white-blue-white-red)
    const flagColors = ['#ED1C24', '#FFFFFF', '#2E5CBA', '#FFFFFF', '#ED1C24'];
    const stripeHeight = 12;
    
    flagColors.forEach((color, i) => {
      flagGroup.append('rect')
        .attr('x', -60)
        .attr('y', -30 + i * stripeHeight)
        .attr('width', 0)
        .attr('height', stripeHeight)
        .attr('fill', color)
        .attr('stroke', '#333')
        .attr('stroke-width', 0.5)
        .transition()
        .delay(i * 100)
        .duration(800)
        .attr('width', 120);
    });

    // Add country outline around flag
    flagGroup.append('rect')
      .attr('x', -60)
      .attr('y', -30)
      .attr('width', 120)
      .attr('height', 60)
      .attr('fill', 'none')
      .attr('stroke', 'var(--accent)')
      .attr('stroke-width', 3)
      .attr('opacity', 0)
      .style('filter', 'url(#country-glow)')
      .transition()
      .delay(800)
      .duration(1000)
      .attr('opacity', 0.8);

    // Add country label with better positioning
    svg.append('text')
      .attr('x', 150)
      .attr('y', 130)
      .attr('text-anchor', 'middle')
      .attr('font-size', '16px')
      .attr('font-weight', '600')
      .attr('fill', 'var(--fg)')
      .attr('opacity', 0)
      .text(dcData?.us_dc_2024_equiv_country || 'Thailand')
      .transition()
      .delay(1200)
      .duration(800)
      .attr('opacity', 1);

    // Add electricity consumption comparison
    svg.append('text')
      .attr('x', 150)
      .attr('y', 145)
      .attr('text-anchor', 'middle')
      .attr('font-size', '12px')
      .attr('fill', 'var(--muted)')
      .attr('opacity', 0)
      .text('Annual Electricity Equivalent')
      .transition()
      .delay(1400)
      .duration(600)
      .attr('opacity', 1);

    // Add animated power symbols around the flag
    const powerSymbols = [
      { x: 100, y: 50, symbol: '⚡' },
      { x: 200, y: 60, symbol: '🔌' },
      { x: 120, y: 100, symbol: '💡' },
      { x: 180, y: 90, symbol: '⚡' }
    ];

    powerSymbols.forEach((power, i) => {
      svg.append('text')
        .attr('x', power.x)
        .attr('y', power.y)
        .attr('text-anchor', 'middle')
        .attr('font-size', '16px')
        .attr('opacity', 0)
        .text(power.symbol)
        .transition()
        .delay(1600 + i * 150)
        .duration(400)
        .attr('opacity', 0.6)
        .transition()
        .duration(1000)
        .attr('opacity', 0.3);
    });
  }

  function createBandChart() {
    const svg = d3.select(scene.querySelector('.band-chart'));
    svg.selectAll('*').remove();

    if (!dcData) {
      svg.append('text')
        .attr('x', 250)
        .attr('y', 150)
        .attr('text-anchor', 'middle')
        .style('fill', 'var(--bad)')
        .text('Data not available');
      return;
    }

    const margin = { top: 40, right: 60, bottom: 60, left: 80 };
    const width = 500 - margin.left - margin.right;
    const height = 300 - margin.top - margin.bottom;

    const g = svg.append('g')
      .attr('transform', `translate(${margin.left},${margin.top})`);

    // Data for the bands
    const data = [
      {
        year: '2024',
        min: dcData.ai_specific_twh_2024_min || 53,
        max: dcData.ai_specific_twh_2024_max || 76,
        avg: ((dcData.ai_specific_twh_2024_min || 53) + (dcData.ai_specific_twh_2024_max || 76)) / 2
      },
      {
        year: '2028',
        min: dcData.ai_specific_twh_2028_min || 165,
        max: dcData.ai_specific_twh_2028_max || 326,
        avg: ((dcData.ai_specific_twh_2028_min || 165) + (dcData.ai_specific_twh_2028_max || 326)) / 2
      }
    ];

    // Scales
    const xScale = d3.scaleBand()
      .domain(data.map(d => d.year))
      .range([0, width])
      .padding(0.4);

    const yScale = d3.scaleLinear()
      .domain([0, d3.max(data, d => d.max) * 1.1])
      .nice()
      .range([height, 0]);

    // Add grid lines
    const yTicks = yScale.ticks(5);
    g.selectAll('.grid-line')
      .data(yTicks)
      .enter().append('line')
      .attr('class', 'grid-line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', d => yScale(d))
      .attr('y2', d => yScale(d))
      .attr('stroke', 'var(--grid)')
      .attr('stroke-dasharray', '2,2')
      .attr('opacity', 0.5);

    // Create axes
    g.append('g')
      .attr('class', 'x-axis')
      .attr('transform', `translate(0,${height})`)
      .call(d3.axisBottom(xScale))
      .selectAll('text')
      .style('font-size', '14px')
      .style('fill', 'var(--fg)');

    g.append('g')
      .attr('class', 'y-axis')
      .call(d3.axisLeft(yScale))
      .selectAll('text')
      .style('font-size', '12px')
      .style('fill', 'var(--muted)');

    // Y-axis label
    g.append('text')
      .attr('transform', 'rotate(-90)')
      .attr('y', 0 - margin.left)
      .attr('x', 0 - (height / 2))
      .attr('dy', '1em')
      .style('text-anchor', 'middle')
      .style('font-size', '14px')
      .style('fill', 'var(--fg)')
      .text('Electricity Consumption (TWh)');

    // Create uncertainty bands
    const bandWidth = xScale.bandwidth();
    
    data.forEach((d, i) => {
      const x = xScale(d.year);
      const yMin = yScale(d.min);
      const yMax = yScale(d.max);
      const bandHeight = yMin - yMax;

      // Background band (uncertainty range)
      g.append('rect')
        .attr('x', x)
        .attr('y', yMax)
        .attr('width', bandWidth)
        .attr('height', 0)
        .attr('fill', 'var(--accent)')
        .attr('opacity', 0.3)
        .attr('rx', 4)
        .transition()
        .delay(i * 600)
        .duration(1000)
        .attr('height', bandHeight);

      // Average line
      g.append('line')
        .attr('x1', x)
        .attr('x2', x + bandWidth)
        .attr('y1', yScale(d.avg))
        .attr('y2', yScale(d.avg))
        .attr('stroke', 'var(--accent)')
        .attr('stroke-width', 3)
        .attr('opacity', 0)
        .transition()
        .delay(i * 600 + 800)
        .duration(600)
        .attr('opacity', 1);

      // Min/Max labels
      g.append('text')
        .attr('x', x + bandWidth/2)
        .attr('y', yMax - 5)
        .attr('text-anchor', 'middle')
        .style('font-size', '11px')
        .style('font-weight', '600')
        .style('fill', 'var(--fg)')
        .attr('opacity', 0)
        .text(`${d.max} TWh`)
        .transition()
        .delay(i * 600 + 1200)
        .duration(400)
        .attr('opacity', 1);

      g.append('text')
        .attr('x', x + bandWidth/2)
        .attr('y', yMin + 15)
        .attr('text-anchor', 'middle')
        .style('font-size', '11px')
        .style('font-weight', '600')
        .style('fill', 'var(--fg)')
        .attr('opacity', 0)
        .text(`${d.min} TWh`)
        .transition()
        .delay(i * 600 + 1200)
        .duration(400)
        .attr('opacity', 1);

      // Growth arrow between bars
      if (i === 0) {
        const arrow = g.append('g')
          .attr('class', 'growth-arrow')
          .attr('opacity', 0);

        const arrowX = x + bandWidth + 20;
        const arrowY = (yScale(d.avg) + yScale(data[1].avg)) / 2;

        arrow.append('line')
          .attr('x1', arrowX)
          .attr('y1', yScale(d.avg))
          .attr('x2', arrowX + 40)
          .attr('y2', yScale(data[1].avg))
          .attr('stroke', 'var(--warn)')
          .attr('stroke-width', 2)
          .attr('marker-end', 'url(#arrowhead)');

        // Add arrowhead marker
        const defs = svg.select('defs').empty() ? svg.append('defs') : svg.select('defs');
        defs.append('marker')
          .attr('id', 'arrowhead')
          .attr('viewBox', '0 -5 10 10')
          .attr('refX', 8)
          .attr('refY', 0)
          .attr('markerWidth', 6)
          .attr('markerHeight', 6)
          .attr('orient', 'auto')
          .append('path')
          .attr('d', 'M0,-5L10,0L0,5')
          .attr('fill', 'var(--warn)');

        arrow.append('text')
          .attr('x', arrowX + 20)
          .attr('y', arrowY - 10)
          .attr('text-anchor', 'middle')
          .style('font-size', '12px')
          .style('font-weight', '600')
          .style('fill', 'var(--warn)')
          .text('+' + Math.round(((data[1].avg - d.avg) / d.avg) * 100) + '%');

        arrow.transition()
          .delay(2000)
          .duration(800)
          .attr('opacity', 1);
      }
    });

    // Add title and context
    svg.append('text')
      .attr('x', margin.left + width/2)
      .attr('y', 25)
      .attr('text-anchor', 'middle')
      .style('font-size', '16px')
      .style('font-weight', '600')
      .style('fill', 'var(--fg)')
      .attr('opacity', 0)
      .text('Projected AI Electricity Demand')
      .transition()
      .delay(500)
      .duration(600)
      .attr('opacity', 1);
  }

  function createDataCenterInfographic() {
    // Check if power sources section already exists
    const existingPowerSources = scene.querySelector('.power-sources');
    if (existingPowerSources) {
      return; // Don't create duplicates
    }

    // Add power sources visualization
    const powerContainer = document.createElement('div');
    powerContainer.className = 'power-sources';
    powerContainer.innerHTML = `
      <div class="power-section">
        <h4>Power Sources Challenge</h4>
        <div class="power-badges">
          <div class="power-badge baseload">
            <span class="badge-icon">🏭</span>
            <span class="badge-label">Baseload</span>
            <span class="badge-status">24/7 Available</span>
          </div>
          <div class="power-badge intermittent">
            <span class="badge-icon">☀️</span>
            <span class="badge-label">Solar/Wind</span>
            <span class="badge-status">Intermittent</span>
          </div>
          <div class="power-badge storage">
            <span class="badge-icon">🔋</span>
            <span class="badge-label">Storage</span>
            <span class="badge-status">Limited Duration</span>
          </div>
        </div>
        <p class="power-note">AI data centers need constant power; reliance on intermittent sources is limited. New nuclear is slow to deploy.</p>
      </div>
    `;

    scene.querySelector('.datacenter-scene').appendChild(powerContainer);

    // Animate badges
    const badges = powerContainer.querySelectorAll('.power-badge');
    badges.forEach((badge, i) => {
      badge.style.opacity = '0';
      badge.style.transform = 'translateY(20px)';
      badge.style.transition = 'all 0.6s ease';
      
      setTimeout(() => {
        badge.style.opacity = '1';
        badge.style.transform = 'translateY(0)';
      }, 3000 + i * 200);
    });
  }

  function activate() {
    console.log('Activating Scene 3 - Data Center visualization');
    console.log('DC Data:', dcData);
    console.log('Is initialized:', isInitialized);
    
    if (!isInitialized) {
      createCountrySilhouette();
      createBandChart();
      setTimeout(() => {
        createDataCenterInfographic();
      }, 1000);
      isInitialized = true;
    }
  }

  // Make accessible
  const description = dcData 
    ? `Data center electricity consumption showing ${dcData.us_dc_2024_equiv_country} equivalence for 2024, with AI-specific consumption projected to grow from ${dcData.ai_specific_twh_2024_min}-${dcData.ai_specific_twh_2024_max} TWh in 2024 to ${dcData.ai_specific_twh_2028_min}-${dcData.ai_specific_twh_2028_max} TWh by 2028`
    : 'Data center electricity consumption visualization';

  makeChartAccessible(
    scene,
    dcData,
    description
  );

  return {
    container: scene,
    activate,
    cleanup: () => {}
  };
} 