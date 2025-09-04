// Scene 2: Inference Overview - Donut Chart showing Training vs Inference split
import { SceneManager } from '../scroller.js';
import { a11yManager } from '../utils/a11y.js';

export class DonutBandScene {
  container = null;

  enter(data) {
    this.container = document.getElementById('chart-container');
    if (!this.container) return;

    // Clear previous content
    this.container.innerHTML = '';

    // Create the donut visualization
    this.createDonutVisualization();

    // Add accessibility
    a11yManager.addChartDescription(
      this.container,
      'Donut chart showing that inference dominates AI energy consumption, accounting for 80-90% of total AI compute, while training represents only 10-20%.'
    );

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }

  exit() {
    // Clean up if needed
  }

  createDonutVisualization() {
    if (!this.container) return;

    const containerRect = this.container.getBoundingClientRect();
    const width = Math.min(500, containerRect.width * 0.8);
    const height = Math.min(500, containerRect.height * 0.8);
    const radius = Math.min(width, height) / 2 - 40;

    // Create SVG
    const svg = d3.select(this.container)
      .append('svg')
      .attr('width', width)
      .attr('height', height)
      .attr('viewBox', `0 0 ${width} ${height}`)
      .style('overflow', 'visible');

    const g = svg.append('g')
      .attr('transform', `translate(${width / 2}, ${height / 2})`);

    // Data for the donut
    const data = [
      { label: 'Training', value: 15, color: 'var(--warn)', description: '10-20%' },
      { label: 'Inference', value: 85, color: 'var(--accent)', description: '80-90%' }
    ];

    // Create pie layout
    const pie = d3.pie()
      .value(d => d.value)
      .sort(null)
      .startAngle(-Math.PI / 2)
      .endAngle(Math.PI * 1.5);

    // Create arc generators
    const outerRadius = radius;
    const innerRadius = radius * 0.6;
    
    const arc = d3.arc()
      .innerRadius(innerRadius)
      .outerRadius(outerRadius);

    const bandArc = d3.arc()
      .innerRadius(innerRadius - 15)
      .outerRadius(outerRadius + 15);

    // Create uncertainty band for inference (showing range)
    const uncertaintyData = [
      { label: 'Inference Range', value: 85, startAngle: -Math.PI / 2, endAngle: Math.PI * 1.5 * 0.9 }
    ];

    // Add uncertainty band
    g.selectAll('.uncertainty-band')
      .data(uncertaintyData)
      .enter()
      .append('path')
      .attr('class', 'uncertainty-band')
      .attr('d', d => {
        const bandGenerator = d3.arc()
          .innerRadius(innerRadius - 10)
          .outerRadius(outerRadius + 10)
          .startAngle(d.startAngle)
          .endAngle(d.endAngle);
        return bandGenerator(d);
      })
      .attr('fill', 'var(--accent)')
      .attr('opacity', 0.2)
      .attr('stroke', 'var(--accent)')
      .attr('stroke-width', 1)
      .attr('stroke-dasharray', '3,3');

    // Create main donut segments
    const segments = g.selectAll('.segment')
      .data(pie(data))
      .enter()
      .append('g')
      .attr('class', 'segment');

    // Add paths with animation
    segments.append('path')
      .attr('d', arc)
      .attr('fill', d => d.data.color)
      .attr('stroke', 'var(--bg)')
      .attr('stroke-width', 3)
      .style('opacity', 0)
      .transition()
      .delay((d, i) => i * 500)
      .duration(800)
      .style('opacity', 1)
      .attrTween('d', function(d) {
        const interpolate = d3.interpolate({ startAngle: d.startAngle, endAngle: d.startAngle }, d);
        return (t) => arc(interpolate(t));
      });

    // Add percentage labels on segments
    segments.append('text')
      .attr('transform', d => `translate(${arc.centroid(d)})`)
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'white')
      .attr('font-size', '16px')
      .attr('font-weight', 'bold')
      .style('opacity', 0)
      .text(d => d.data.description)
      .transition()
      .delay((d, i) => i * 500 + 800)
      .duration(400)
      .style('opacity', 1);

    // Add center title
    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'var(--fg)')
      .attr('font-size', '18px')
      .attr('font-weight', 'bold')
      .style('opacity', 0)
      .text('AI Compute')
      .transition()
      .delay(1200)
      .duration(600)
      .style('opacity', 1);

    g.append('text')
      .attr('text-anchor', 'middle')
      .attr('dominant-baseline', 'middle')
      .attr('y', 20)
      .attr('fill', 'var(--muted)')
      .attr('font-size', '14px')
      .style('opacity', 0)
      .text('Energy Usage')
      .transition()
      .delay(1400)
      .duration(600)
      .style('opacity', 1);

    // Add legend
    const legend = svg.append('g')
      .attr('class', 'legend')
      .attr('transform', `translate(20, ${height - 100})`);

    const legendItems = legend.selectAll('.legend-item')
      .data(data)
      .enter()
      .append('g')
      .attr('class', 'legend-item')
      .attr('transform', (d, i) => `translate(0, ${i * 25})`);

    legendItems.append('rect')
      .attr('width', 18)
      .attr('height', 18)
      .attr('rx', 3)
      .attr('fill', d => d.color)
      .style('opacity', 0)
      .transition()
      .delay((d, i) => 1600 + i * 200)
      .duration(400)
      .style('opacity', 1);

    legendItems.append('text')
      .attr('x', 25)
      .attr('y', 9)
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'var(--fg)')
      .attr('font-size', '14px')
      .style('opacity', 0)
      .text(d => `${d.label} (${d.description})`)
      .transition()
      .delay((d, i) => 1600 + i * 200)
      .duration(400)
      .style('opacity', 1);

    // Add uncertainty explanation
    const uncertaintyNote = svg.append('g')
      .attr('class', 'uncertainty-note')
      .attr('transform', `translate(${width - 200}, ${height - 60})`);

    uncertaintyNote.append('rect')
      .attr('width', 15)
      .attr('height', 3)
      .attr('fill', 'var(--accent)')
      .attr('opacity', 0.5)
      .attr('stroke', 'var(--accent)')
      .attr('stroke-dasharray', '3,3');

    uncertaintyNote.append('text')
      .attr('x', 20)
      .attr('y', 2)
      .attr('dominant-baseline', 'middle')
      .attr('fill', 'var(--muted)')
      .attr('font-size', '12px')
      .style('opacity', 0)
      .text('Range estimate')
      .transition()
      .delay(2000)
      .duration(400)
      .style('opacity', 1);

    // Add interactive hover effects
    segments.selectAll('path')
      .on('mouseover', function(event, d) {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', 'scale(1.05)');
        
        // Show tooltip
        const tooltip = d3.select('body')
          .append('div')
          .attr('class', 'chart-tooltip')
          .style('opacity', 0)
          .style('position', 'absolute')
          .style('pointer-events', 'none');

        tooltip.transition()
          .duration(200)
          .style('opacity', 1);

        tooltip.html(`
          ${d.data.label}</strong><br/>
          ${d.data.description} of AI compute<br/>
          Estimated range based on current usage</em>
        `);

        tooltip.style('left', (event.pageX + 10) + 'px')
          .style('top', (event.pageY - 10) + 'px');
      })
      .on('mouseout', function() {
        d3.select(this)
          .transition()
          .duration(200)
          .attr('transform', 'scale(1)');
        
        d3.selectAll('.chart-tooltip').remove();
      });

    // Make accessible for keyboard users
    const allPaths = segments.selectAll('path').nodes();
    a11yManager.makeChartAccessible(svg.node(), d3.selectAll(allPaths));
  }
} 