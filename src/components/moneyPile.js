// Scene 1: Training Energy - Money Pile and City Glow
import { SceneManager } from '../scroller.js';
import { a11yManager } from '../utils/a11y.js';

export class MoneyPileScene {
  container = null;
  animationFrameId  = null;

  enter(data) {
    this.container = document.getElementById('chart-container');
    if (!this.container || !data?.trainingClaimsData) return;

    // Clear previous content
    this.container.innerHTML = '';

    // Create the visualization
    this.createMoneyPileVisualization(data.trainingClaimsData);

    // Add accessibility
    a11yManager.addChartDescription(
      this.container,
      `Training GPT-4 cost $${data.trainingClaimsData.gpt4_training_cost_usd_millions} million and used ${data.trainingClaimsData.gpt4_training_energy_gwh} GWh of energy, enough to power ${data.trainingClaimsData.equivalence_city} for ${data.trainingClaimsData.equivalence_days_powered} days.`
    );

    // Notify app of chart update
    (window).aiEnergyApp?.notifyChartUpdate();
  }

  exit() {
    if (this.animationFrameId) {
      cancelAnimationFrame(this.animationFrameId);
      this.animationFrameId = null;
    }
  }

  createMoneyPileVisualization(data) {
    if (!this.container) return;

    const width = Math.min(800, this.container.clientWidth);
    const height = Math.min(600, this.container.clientHeight);

    // Create main container
    const vizContainer = d3.select(this.container)
      .append('div')
      .style('display', 'flex')
      .style('width', '100%')
      .style('height', '100%')
      .style('align-items', 'center')
      .style('justify-content', 'space-around')
      .style('flex-wrap', 'wrap')
      .style('gap', '2rem');

    // Left side: Money pile
    const moneySection = vizContainer
      .append('div')
      .style('flex', '1')
      .style('min-width', '300px')
      .style('text-align', 'center');

    // Money pile SVG
    const moneySvg = moneySection
      .append('svg')
      .attr('width', width / 2)
      .attr('height', height * 0.6)
      .attr('viewBox', `0 0 ${width / 2} ${height * 0.6}`)
      .style('overflow', 'visible');

    // Create money stack
    this.createMoneyStack(moneySvg, width / 2, height * 0.6, data.gpt4_training_cost_usd_millions);

    // Money counter
    const counterElement = moneySection
      .append('div')
      .style('margin-top', '1rem')
      .style('font-size', '2rem')
      .style('font-weight', 'bold')
      .style('color', 'var(--accent)')
      .style('font-family', 'var(--font-mono)')
      .text('$0M');

    // Right side: City power equivalent
    const citySection = vizContainer
      .append('div')
      .style('flex', '1')
      .style('min-width', '300px')
      .style('text-align', 'center');

    // City SVG
    const citySvg = citySection
      .append('svg')
      .attr('width', width / 2)
      .attr('height', height * 0.6)
      .attr('viewBox', `0 0 ${width / 2} ${height * 0.6}`)
      .style('overflow', 'visible');

    // Create city silhouette
    this.createCitySilhouette(citySvg, width / 2, height * 0.6);

    // Day counter
    const dayCounterElement = citySection
      .append('div')
      .style('margin-top', '1rem')
      .style('font-size', '1.5rem')
      .style('font-weight', 'bold')
      .style('color', 'var(--fg)')
      .text(`Powers ${data.equivalence_city} for`);

    const dayBadge = citySection
      .append('div')
      .style('margin-top', '0.5rem')
      .style('font-size', '2.5rem')
      .style('font-weight', 'bold')
      .style('color', 'var(--warn)')
      .style('font-family', 'var(--font-mono)')
      .text('0 days');

    // Start animations
    this.animateMoneyCounter(counterElement, data.gpt4_training_cost_usd_millions);
    this.animateCityGlow(citySvg);
    this.animateDayCounter(dayBadge, data.equivalence_days_powered);
  }

  createMoneyStack(svg, width, height, targetAmount) {
    const stackCount = Math.min(10, Math.floor(targetAmount / 10)); // Stack representation
    const billWidth = 60;
    const billHeight = 30;
    
    // Create bill stacks
    for (let i = 0; i < stackCount; i++) {
      const stackHeight = Math.random() * 3 + 2; // 2-5 bills per stack
      const x = (width / 2) + (i - stackCount / 2) * (billWidth * 0.8);
      const baseY = height - 50;

      for (let j = 0; j < stackHeight; j++) {
        const bill = svg.append('rect')
          .attr('x', x - billWidth / 2)
          .attr('y', baseY - (j * billHeight * 0.3))
          .attr('width', billWidth)
          .attr('height', billHeight)
          .attr('rx', 3)
          .attr('fill', j % 2 === 0 ? 'var(--ok)' : '#2d7d32')
          .attr('stroke', '#1b5e20')
          .attr('stroke-width', 1)
          .style('opacity', 0)
          .transition()
          .delay(i * 100 + j * 50)
          .duration(500)
          .style('opacity', 1)
          .attr('transform', `rotate(${(Math.random() - 0.5) * 10})`);

        // Add dollar sign
        svg.append('text')
          .attr('x', x)
          .attr('y', baseY - (j * billHeight * 0.3) + billHeight / 2)
          .attr('text-anchor', 'middle')
          .attr('dominant-baseline', 'central')
          .attr('fill', 'white')
          .attr('font-size', '14px')
          .attr('font-weight', 'bold')
          .style('opacity', 0)
          .text('$')
          .transition()
          .delay(i * 100 + j * 50 + 200)
          .duration(300)
          .style('opacity', 1);
      }
    }
  }

  createCitySilhouette(svg, width, height) {
    // Simple city skyline using rectangles
    const buildings = [
      { x: 0.1, width: 0.15, height: 0.6 },
      { x: 0.3, width: 0.12, height: 0.8 },
      { x: 0.45, width: 0.18, height: 0.9 },
      { x: 0.65, width: 0.14, height: 0.7 },
      { x: 0.82, width: 0.16, height: 0.65 }
    ];

    const baseY = height * 0.8;

    buildings.forEach((building, i) => {
      const buildingHeight = height * building.height;
      
      // Building
      svg.append('rect')
        .attr('x', width * building.x)
        .attr('y', baseY - buildingHeight)
        .attr('width', width * building.width)
        .attr('height', buildingHeight)
        .attr('fill', 'var(--muted)')
        .attr('stroke', 'var(--grid)')
        .attr('stroke-width', 1)
        .style('opacity', 0)
        .transition()
        .delay(i * 150)
        .duration(600)
        .style('opacity', 0.8);

      // Windows
      const windowRows = Math.floor(buildingHeight / 20);
      const windowCols = Math.floor((width * building.width) / 15);
      
      for (let row = 0; row < windowRows; row++) {
        for (let col = 0; col < windowCols; col++) {
          if (Math.random() > 0.3) { // Some windows are lit
            svg.append('rect')
              .attr('x', width * building.x + col * 15 + 3)
              .attr('y', baseY - buildingHeight + row * 20 + 3)
              .attr('width', 8)
              .attr('height', 12)
              .attr('fill', Math.random() > 0.5 ? 'var(--warn)' : 'var(--accent)')
              .style('opacity', 0)
              .transition()
              .delay(i * 150 + row * 100 + col * 50)
              .duration(300)
              .style('opacity', 0.8);
          }
        }
      }
    });

    // Add ground line
    svg.append('line')
      .attr('x1', 0)
      .attr('x2', width)
      .attr('y1', baseY)
      .attr('y2', baseY)
      .attr('stroke', 'var(--grid)')
      .attr('stroke-width', 2);
  }

  animateMoneyCounter(element, targetAmount) {
    const duration = 2000;
    const startTime = Date.now();

    const animate = () => {
      const elapsed = Date.now() - startTime;
      const progress = Math.min(elapsed / duration, 1);
      
      // Ease out cubic
      const easeProgress = 1 - Math.pow(1 - progress, 3);
      const currentAmount = Math.floor(easeProgress * targetAmount);
      
      element.text(`$${currentAmount}M`);
      
      if (progress < 1) {
        this.animationFrameId = requestAnimationFrame(animate);
      }
    };

    animate();
  }

  animateDayCounter(element, targetDays) {
    const duration = 3000;
    const startTime = Date.now() + 1000; // Start after money animation

    const animate = () => {
      const elapsed = Math.max(0, Date.now() - startTime);
      const progress = Math.min(elapsed / duration, 1);
      
      if (progress > 0) {
        const currentDay = Math.floor(progress * targetDays);
        element.text(`${currentDay} days`);
        
        if (currentDay > 0) {
          element.style('color', 'var(--accent)');
        }
      }
      
      if (progress < 1) {
        this.animationFrameId = requestAnimationFrame(animate);
      }
    };

    animate();
  }

  animateCityGlow(svg) {
    // Add pulsing glow effect to represent energy consumption
    const defs = svg.append('defs');
    
    // Glow filter
    const filter = defs.append('filter')
      .attr('id', 'city-glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    filter.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'coloredBlur');

    const feMerge = filter.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Apply glow to all buildings
    setTimeout(() => {
      svg.selectAll('rect')
        .filter(function() {
          return d3.select(this).attr('fill') === 'var(--muted)';
        })
        .style('filter', 'url(#city-glow)')
        .transition()
        .duration(1000)
        .style('filter', 'url(#city-glow)')
        .transition()
        .duration(1000)
        .style('filter', 'none')
        .on('end', function() {
          // Repeat the glow effect
          d3.select(this)
            .transition()
            .duration(2000)
            .style('filter', 'url(#city-glow)')
            .transition()
            .duration(2000)
            .style('filter', 'none');
        });
    }, 1500);
  }
} 