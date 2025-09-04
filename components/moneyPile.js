// Scene 1: Model Training's Energy Consumption (Money Pile + City Glow)
import { makeChartAccessible } from '../utils/a11y.js';

export function createMoneyPileScene(trainingData, container) {
  const scene = document.createElement('div');
  scene.className = 'viz-scene';
  scene.id = 'scene-s1';
  
  // Create layout
  scene.innerHTML = `
    <div class="training-scene">
      <div class="money-section">
        <div class="money-pile">
          <div class="money-amount" id="money-counter">$0M</div>
          <svg class="money-stack" width="200" height="150"></svg>
        </div>
      </div>
      <div class="city-section">
        <div class="city-glow">
          <svg class="city-silhouette" width="300" height="200"></svg>
          <div class="day-counter" id="day-counter">Day 0</div>
          <div class="energy-amount" id="energy-amount">0 GWh</div>
        </div>
      </div>
    </div>
  `;

  // Get elements
  const moneyCounter = scene.querySelector('#money-counter');
  const moneyStack = scene.querySelector('.money-stack');
  const citySilhouette = scene.querySelector('.city-silhouette');
  const dayCounter = scene.querySelector('#day-counter');
  const energyAmount = scene.querySelector('#energy-amount');

  // Create money stack visualization
  function createMoneyStack() {
    const svg = d3.select(moneyStack);
    svg.selectAll('*').remove();

    const billWidth = 30;
    const billHeight = 15;
    const stackHeight = 8;

    // Create stacks of bills
    for (let stack = 0; stack < 4; stack++) {
      for (let bill = 0; bill < stackHeight; bill++) {
        svg.append('rect')
          .attr('x', 20 + stack * (billWidth + 5))
          .attr('y', 120 - bill * 2)
          .attr('width', billWidth)
          .attr('height', billHeight)
          .attr('fill', '#22c55e')
          .attr('stroke', '#16a34a')
          .attr('stroke-width', 1)
          .attr('opacity', 0)
          .style('transform-origin', 'center')
          .transition()
          .delay(stack * 200 + bill * 50)
          .duration(300)
          .attr('opacity', 1)
          .style('transform', 'scale(1)');

        // Add dollar sign
        if (bill === stackHeight - 1) {
          svg.append('text')
            .attr('x', 20 + stack * (billWidth + 5) + billWidth/2)
            .attr('y', 120 - bill * 2 + billHeight/2 + 2)
            .attr('text-anchor', 'middle')
            .attr('font-size', '10px')
            .attr('font-weight', 'bold')
            .attr('fill', '#ffffff')
            .attr('opacity', 0)
            .text('$')
            .transition()
            .delay(stack * 200 + bill * 50 + 100)
            .duration(200)
            .attr('opacity', 1);
        }
      }
    }
  }

  // Create city silhouette
  function createCitySilhouette() {
    const svg = d3.select(citySilhouette);
    svg.selectAll('*').remove();

    // Simple city skyline
    const buildings = [
      { x: 20, y: 120, width: 30, height: 80 },
      { x: 55, y: 100, width: 25, height: 100 },
      { x: 85, y: 110, width: 35, height: 90 },
      { x: 125, y: 90, width: 28, height: 110 },
      { x: 158, y: 105, width: 32, height: 95 },
      { x: 195, y: 95, width: 30, height: 105 },
      { x: 230, y: 115, width: 25, height: 85 },
      { x: 260, y: 100, width: 20, height: 100 }
    ];

    // Add glow effect
    const defs = svg.append('defs');
    const glow = defs.append('filter')
      .attr('id', 'glow')
      .attr('x', '-50%')
      .attr('y', '-50%')
      .attr('width', '200%')
      .attr('height', '200%');

    glow.append('feGaussianBlur')
      .attr('stdDeviation', '3')
      .attr('result', 'coloredBlur');

    const feMerge = glow.append('feMerge');
    feMerge.append('feMergeNode').attr('in', 'coloredBlur');
    feMerge.append('feMergeNode').attr('in', 'SourceGraphic');

    // Draw buildings
    buildings.forEach((building, i) => {
      svg.append('rect')
        .attr('x', building.x)
        .attr('y', building.y)
        .attr('width', building.width)
        .attr('height', building.height)
        .attr('fill', '#374151')
        .attr('stroke', '#4b5563')
        .attr('stroke-width', 1)
        .attr('opacity', 0)
        .transition()
        .delay(i * 100)
        .duration(500)
        .attr('opacity', 1);

      // Add windows
      for (let row = 0; row < Math.floor(building.height / 15); row++) {
        for (let col = 0; col < Math.floor(building.width / 8); col++) {
          if (Math.random() > 0.3) { // Random windows
            svg.append('rect')
              .attr('x', building.x + 3 + col * 8)
              .attr('y', building.y + 5 + row * 15)
              .attr('width', 4)
              .attr('height', 6)
              .attr('fill', '#fbbf24')
              .attr('opacity', 0)
              .transition()
              .delay(i * 100 + 300)
              .duration(200)
              .attr('opacity', 0.8);
          }
        }
      }
    });

    return svg.node();
  }

  // Animation functions
  function animateMoneyCounter() {
    const targetAmount = trainingData?.gpt4_training_cost_usd_millions || 100;
    
    d3.select(moneyCounter)
      .transition()
      .duration(2000)
      .tween('text', function() {
        const i = d3.interpolate(0, targetAmount);
        return function(t) {
          this.textContent = `$${Math.round(i(t))}M`;
        };
      });
  }

  function animateDayCounter() {
    const targetDays = trainingData?.equivalence_days_powered || 3;
    
    let currentDay = 0;
    const dayInterval = setInterval(() => {
      currentDay++;
      dayCounter.textContent = `Day ${currentDay}`;
      
      // Pulse city glow
      d3.select(citySilhouette)
        .transition()
        .duration(200)
        .style('filter', 'url(#glow) brightness(1.3)')
        .transition()
        .duration(800)
        .style('filter', 'url(#glow) brightness(1)');
      
      if (currentDay >= targetDays) {
        clearInterval(dayInterval);
      }
    }, 1000);
  }

  function animateEnergyAmount() {
    const targetEnergy = trainingData?.gpt4_training_energy_gwh || 50;
    
    d3.select(energyAmount)
      .transition()
      .duration(2500)
      .tween('text', function() {
        const i = d3.interpolate(0, targetEnergy);
        return function(t) {
          this.textContent = `${Math.round(i(t))} GWh`;
        };
      });
  }

  // Activation function
  function activate() {
    // Sequential animation
    setTimeout(() => {
      createMoneyStack();
      animateMoneyCounter();
    }, 300);

    setTimeout(() => {
      animateEnergyAmount();
      animateDayCounter();
    }, 1500);
  }

  // Make accessible
  makeChartAccessible(
    scene,
    trainingData,
    `Training costs visualization showing $${trainingData?.gpt4_training_cost_usd_millions || 100}M cost and ${trainingData?.gpt4_training_energy_gwh || 50} GWh energy usage, equivalent to powering ${trainingData?.equivalence_city || 'San Francisco'} for ${trainingData?.equivalence_days_powered || 3} days`
  );

  // Initialize visualizations
  createCitySilhouette();

  return {
    container: scene,
    activate,
    cleanup: () => {
      // Clean up any intervals or event listeners
    }
  };
} 