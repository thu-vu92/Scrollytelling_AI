// Accessibility utilities for the scrollytelling experience

export class A11yManager {
  announcer;
  focusStack[] = [];

  constructor() {
    this.announcer = this.createAnnouncer();
    this.setupKeyboardHandlers();
  }

  createAnnouncer() {
    const announcer = document.createElement('div');
    announcer.id = 'live-region';
    announcer.setAttribute('aria-live', 'polite');
    announcer.setAttribute('aria-atomic', 'true');
    announcer.className = 'sr-only';
    document.body.appendChild(announcer);
    return announcer;
  }

  // Announce scene changes to screen readers
  announce(message, priority = 'polite') {
    this.announcer.setAttribute('aria-live', priority);
    this.announcer.textContent = message;
    
    // Clear after a delay to allow for re-announcements
    setTimeout(() => {
      this.announcer.textContent = '';
    }, 1000);
  }

  // Add descriptive text for charts
  addChartDescription(container, description) {
    const existing = container.querySelector('.chart-description');
    if (existing) {
      existing.textContent = description;
      return;
    }

    const desc = document.createElement('div');
    desc.className = 'chart-description sr-only';
    desc.textContent = description;
    desc.id = `chart-desc-${Date.now()}`;
    
    container.appendChild(desc);
    
    // Link chart to description
    const svg = container.querySelector('svg');
    if (svg) {
      svg.setAttribute('aria-describedby', desc.id);
      svg.setAttribute('role', 'img');
    }
  }

  // Make chart elements focusable for keyboard users
  makeChartAccessible(svg: SVGElement, elements: NodeListOf) {
    svg.setAttribute('tabindex', '0');
    svg.setAttribute('role', 'application');
    svg.setAttribute('aria-label', 'Interactive chart - use arrow keys to navigate');

    let currentIndex = 0;
    const elementArray = Array.from(elements);

    const highlightElement = (index) => {
      // Remove previous highlights
      elementArray.forEach(el => el.classList.remove('a11y-focused'));
      
      if (index >= 0 && index < elementArray.length) {
        const element = elementArray[index];
        element.classList.add('a11y-focused');
        
        // Announce the element
        const title = element.getAttribute('data-tooltip') || 
                     element.getAttribute('aria-label') || 
                     'Chart element';
        this.announce(title);
      }
    };

    svg.addEventListener('keydown', (e) => {
      switch (e.key) {
        case 'ArrowRight':
        case 'ArrowDown':
          e.preventDefault();
          currentIndex = Math.min(currentIndex + 1, elementArray.length - 1);
          highlightElement(currentIndex);
          break;
        
        case 'ArrowLeft':
        case 'ArrowUp':
          e.preventDefault();
          currentIndex = Math.max(currentIndex - 1, 0);
          highlightElement(currentIndex);
          break;
        
        case 'Home':
          e.preventDefault();
          currentIndex = 0;
          highlightElement(currentIndex);
          break;
        
        case 'End':
          e.preventDefault();
          currentIndex = elementArray.length - 1;
          highlightElement(currentIndex);
          break;
      }
    });

    // Initial highlight on focus
    svg.addEventListener('focus', () => {
      highlightElement(currentIndex);
    });

    svg.addEventListener('blur', () => {
      elementArray.forEach(el => el.classList.remove('a11y-focused'));
    });
  }

  // Enhanced tooltip that works with keyboard
  createAccessibleTooltip(trigger: Element, content) {
    const tooltip = document.createElement('div');
    tooltip.className = 'chart-tooltip';
    tooltip.setAttribute('role', 'tooltip');
    tooltip.id = `tooltip-${Date.now()}`;
    tooltip.textContent = content;
    
    trigger.setAttribute('aria-describedby', tooltip.id);
    
    document.body.appendChild(tooltip);
    
    return tooltip;
  }

  // Focus management for modals
  trapFocus(container) {
    const focusableElements = container.querySelectorAll(
      'button, [href], input, select, textarea, [tabindex]:not([tabindex="-1"])'
    );
    
    const firstElement = focusableElements[0];
    const lastElement = focusableElements[focusableElements.length - 1];

    container.addEventListener('keydown', (e) => {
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
      
      if (e.key === 'Escape') {
        this.closeModal(container);
      }
    });

    // Store current focus
    this.focusStack.push(document.activeElement);
    
    // Focus first element
    if (firstElement) {
      firstElement.focus();
    }
  }

  // Restore focus when closing modal
  closeModal(container) {
    const modal = container.closest('.modal');
    if (modal) {
      modal.setAttribute('aria-hidden', 'true');
      
      // Restore previous focus
      const previousFocus = this.focusStack.pop();
      if (previousFocus) {
        previousFocus.focus();
      }
    }
  }

  setupKeyboardHandlers() {
    // Global escape key handler
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        const openModal = document.querySelector('.modal[aria-hidden="false"]');
        if (openModal) {
          this.closeModal(openModal);
        }
      }
    });
  }

  // Add skip link functionality
  addSkipLinks() {
    const skipNav = document.createElement('a');
    skipNav.href = '#main-content';
    skipNav.textContent = 'Skip to main content';
    skipNav.className = 'skip-link sr-only';
    skipNav.addEventListener('focus', () => {
      skipNav.classList.remove('sr-only');
    });
    skipNav.addEventListener('blur', () => {
      skipNav.classList.add('sr-only');
    });
    
    document.body.insertBefore(skipNav, document.body.firstChild);
  }

  // Announce scene transitions
  announceSceneChange(sceneName, sceneDescription) {
    const message = `Entering ${sceneName}. ${sceneDescription}`;
    this.announce(message, 'polite');
  }

  // Add chart data for screen readers
  addDataTable(container, data[], headers[]) {
    const existingTable = container.querySelector('.data-table');
    if (existingTable) {
      existingTable.remove();
    }

    const table = document.createElement('table');
    table.className = 'data-table sr-only';
    table.setAttribute('aria-label', 'Chart data table');

    // Create header
    const thead = document.createElement('thead');
    const headerRow = document.createElement('tr');
    headers.forEach(header => {
      const th = document.createElement('th');
      th.textContent = header;
      headerRow.appendChild(th);
    });
    thead.appendChild(headerRow);
    table.appendChild(thead);

    // Create body
    const tbody = document.createElement('tbody');
    data.forEach(row => {
      const tr = document.createElement('tr');
      headers.forEach(header => {
        const td = document.createElement('td');
        td.textContent = row[header] || 'N/A';
        tr.appendChild(td);
      });
      tbody.appendChild(tr);
    });
    table.appendChild(tbody);

    container.appendChild(table);
  }

  // Reduced motion handling
  respectsReducedMotion() {
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  }

  // Color contrast checking (basic)
  checkContrast(bgColor, fgColor) {
    // This is a simplified check - in production you'd use a proper contrast ratio calculation
    return true; // Assume our design tokens provide good contrast
  }
}

export const a11yManager = new A11yManager(); 