// SVG Export Utility
export function setupExportButtons() {
  // Add export buttons to charts when they become active
  document.addEventListener('click', (e) => {
    if (e.target.classList.contains('chart-export')) {
      const chart = e.target.closest('.chart-container, .viz-scene');
      const svg = chart?.querySelector('svg');
      
      if (svg) {
        const format = e.target.dataset.format || 'svg';
        exportChart(svg, format);
      }
    }
  });
}

export function addExportButton(container, svg) {
  const existingBtn = container.querySelector('.chart-export');
  if (existingBtn) return; // Don't add duplicate buttons

  const exportBtn = document.createElement('button');
  exportBtn.className = 'chart-export';
  exportBtn.innerHTML = '⬇️ Export';
  exportBtn.setAttribute('title', 'Export chart');
  exportBtn.dataset.format = 'svg';
  
  container.style.position = 'relative';
  container.appendChild(exportBtn);
  
  exportBtn.addEventListener('click', () => {
    exportChart(svg, 'svg');
  });
}

function exportChart(svg, format = 'svg') {
  try {
    if (format === 'svg') {
      exportAsSVG(svg);
    } else if (format === 'png') {
      exportAsPNG(svg);
    }
  } catch (error) {
    console.error('Export failed:', error);
    alert('Export failed. Please try again.');
  }
}

function exportAsSVG(svg) {
  // Clone the SVG to avoid modifying the original
  const svgClone = svg.cloneNode(true);
  
  // Add styles inline
  addInlineStyles(svgClone);
  
  // Create blob and download
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgClone);
  const blob = new Blob([svgString], { type: 'image/svg+xml' });
  
  downloadBlob(blob, 'ai-energy-chart.svg');
}

function exportAsPNG(svg) {
  const svgClone = svg.cloneNode(true);
  addInlineStyles(svgClone);
  
  const canvas = document.createElement('canvas');
  const ctx = canvas.getContext('2d');
  const img = new Image();
  
  // Get SVG dimensions
  const svgRect = svg.getBoundingClientRect();
  canvas.width = svgRect.width * 2; // Higher resolution
  canvas.height = svgRect.height * 2;
  
  img.onload = function() {
    ctx.fillStyle = getComputedStyle(document.documentElement)
      .getPropertyValue('--bg').trim();
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    
    ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
    
    canvas.toBlob((blob) => {
      downloadBlob(blob, 'ai-energy-chart.png');
    }, 'image/png');
  };
  
  const serializer = new XMLSerializer();
  const svgString = serializer.serializeToString(svgClone);
  const svgDataURL = 'data:image/svg+xml;base64,' + btoa(svgString);
  
  img.src = svgDataURL;
}

function addInlineStyles(svg) {
  // Get computed styles and add them inline for export
  const styles = window.getComputedStyle(document.documentElement);
  
  const defs = svg.querySelector('defs') || svg.insertBefore(
    document.createElementNS('http://www.w3.org/2000/svg', 'defs'),
    svg.firstChild
  );
  
  const style = document.createElementNS('http://www.w3.org/2000/svg', 'style');
  style.textContent = `
    text {
      font-family: ${styles.getPropertyValue('--font-base')};
      fill: ${styles.getPropertyValue('--fg')};
    }
    .axis {
      font-size: 12px;
      fill: ${styles.getPropertyValue('--muted')};
    }
    .grid-line {
      stroke: ${styles.getPropertyValue('--grid')};
      stroke-width: 1;
      stroke-dasharray: 2,2;
    }
  `;
  
  defs.appendChild(style);
}

function downloadBlob(blob, filename) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
} 