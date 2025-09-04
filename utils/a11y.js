// Accessibility utilities
export function setupA11y() {
  // Add skip link
  addSkipLink();
  
  // Setup focus management
  setupFocusManagement();
  
  // Setup reduced motion preferences
  setupReducedMotion();
  
  // Add ARIA labels to interactive elements
  setupAriaLabels();
}

function addSkipLink() {
  const skipLink = document.createElement('a');
  skipLink.href = '#steps';
  skipLink.className = 'skip-link';
  skipLink.textContent = 'Skip to main content';
  
  document.body.insertBefore(skipLink, document.body.firstChild);
}

function setupFocusManagement() {
  // Track focus for keyboard users
  let hadKeyboardEvent = true;
  
  const keyboardThrottleTimeout = 100;
  
  const handleKeydown = () => {
    hadKeyboardEvent = true;
  };
  
  const handleMousedown = () => {
    hadKeyboardEvent = false;
  };
  
  const handleFocus = () => {
    if (hadKeyboardEvent) {
      document.body.classList.add('keyboard-focused');
    }
  };
  
  const handleBlur = () => {
    document.body.classList.remove('keyboard-focused');
  };
  
  document.addEventListener('keydown', handleKeydown, true);
  document.addEventListener('mousedown', handleMousedown, true);
  document.addEventListener('focusin', handleFocus, true);
  document.addEventListener('focusout', handleBlur, true);
}

function setupReducedMotion() {
  const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
  
  function handleReducedMotion(e) {
    if (e.matches) {
      document.body.classList.add('reduced-motion');
    } else {
      document.body.classList.remove('reduced-motion');
    }
  }
  
  handleReducedMotion(mediaQuery);
  mediaQuery.addListener(handleReducedMotion);
}

function setupAriaLabels() {
  // Add aria-labels to charts and interactive elements
  const charts = document.querySelectorAll('[data-chart]');
  charts.forEach(chart => {
    if (!chart.getAttribute('aria-label')) {
      const title = chart.querySelector('.chart-title')?.textContent;
      if (title) {
        chart.setAttribute('aria-label', `Chart: ${title}`);
      }
    }
  });
  
  // Add role and aria-labels to buttons
  const buttons = document.querySelectorAll('button:not([aria-label]):not([aria-labelledby])');
  buttons.forEach(button => {
    if (!button.getAttribute('aria-label')) {
      const text = button.textContent?.trim();
      if (text) {
        button.setAttribute('aria-label', text);
      }
    }
  });
}

// Utility to create accessible tooltips
export function createTooltip(target, content) {
  const tooltip = document.createElement('div');
  tooltip.className = 'tooltip';
  tooltip.setAttribute('role', 'tooltip');
  tooltip.setAttribute('id', `tooltip-${Math.random().toString(36).substr(2, 9)}`);
  
  if (typeof content === 'string') {
    tooltip.textContent = content;
  } else {
    tooltip.appendChild(content);
  }
  
  document.body.appendChild(tooltip);
  
  // Associate with target
  target.setAttribute('aria-describedby', tooltip.id);
  
  const showTooltip = (event) => {
    tooltip.style.left = `${event.pageX + 10}px`;
    tooltip.style.top = `${event.pageY + 10}px`;
    tooltip.classList.add('visible');
  };
  
  const hideTooltip = () => {
    tooltip.classList.remove('visible');
  };
  
  target.addEventListener('mouseenter', showTooltip);
  target.addEventListener('mouseleave', hideTooltip);
  target.addEventListener('focus', showTooltip);
  target.addEventListener('blur', hideTooltip);
  
  return {
    element: tooltip,
    destroy: () => {
      target.removeAttribute('aria-describedby');
      target.removeEventListener('mouseenter', showTooltip);
      target.removeEventListener('mouseleave', hideTooltip);
      target.removeEventListener('focus', showTooltip);
      target.removeEventListener('blur', hideTooltip);
      if (tooltip.parentNode) {
        tooltip.parentNode.removeChild(tooltip);
      }
    }
  };
}

// Utility to announce content to screen readers
export function announceToScreenReader(message, priority = 'polite') {
  const announcement = document.createElement('div');
  announcement.setAttribute('aria-live', priority);
  announcement.setAttribute('aria-atomic', 'true');
  announcement.style.position = 'absolute';
  announcement.style.left = '-10000px';
  announcement.style.width = '1px';
  announcement.style.height = '1px';
  announcement.style.overflow = 'hidden';
  announcement.textContent = message;
  
  document.body.appendChild(announcement);
  
  setTimeout(() => {
    if (announcement.parentNode) {
      document.body.removeChild(announcement);
    }
  }, 1000);
}

// Utility to make SVG charts accessible
export function makeChartAccessible(svg, data, description) {
  svg.setAttribute('role', 'img');
  svg.setAttribute('aria-label', description);
  
  // Add title element
  const title = document.createElementNS('http://www.w3.org/2000/svg', 'title');
  title.textContent = description;
  svg.insertBefore(title, svg.firstChild);
  
  // Add description element with data summary
  const desc = document.createElementNS('http://www.w3.org/2000/svg', 'desc');
  desc.textContent = generateDataSummary(data);
  svg.insertBefore(desc, title.nextSibling);
  
  return svg;
}

function generateDataSummary(data) {
  if (!data || !Array.isArray(data)) return 'Chart data unavailable';
  
  const count = data.length;
  if (count === 0) return 'No data available';
  
  // Generate basic summary
  return `Chart contains ${count} data points`;
}

// Focus trap utility for modals
export function createFocusTrap(container) {
  const focusableElements = container.querySelectorAll(
    'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
  );
  
  const firstElement = focusableElements[0];
  const lastElement = focusableElements[focusableElements.length - 1];
  
  const handleKeydown = (e) => {
    if (e.key === 'Tab') {
      if (e.shiftKey) {
        if (document.activeElement === firstElement) {
          e.preventDefault();
          lastElement.focus();
        }
      } else {
        if (document.activeElement === lastElement) {
          e.preventDefault();
          firstElement.focus();
        }
      }
    }
  };
  
  container.addEventListener('keydown', handleKeydown);
  
  return {
    activate: () => {
      firstElement?.focus();
    },
    destroy: () => {
      container.removeEventListener('keydown', handleKeydown);
    }
  };
} 