// SVG Export utilities for chart downloads

export class SVGExporter {
  // Export SVG element file
  exportAsSVG(svgElement: SVGElement, filename = 'chart.svg') {
    try {
      // Clone the SVG to avoid modifying the original
      const clonedSvg = svgElement.cloneNode(true);
      
      // Add styles inline for proper export
      this.inlineStyles(clonedSvg);
      
      // Create SVG string
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const svgBlob = new Blob([svgData], { type: 'image/svg+xml;charset=utf-8' });
      
      // Download
      this.downloadBlob(svgBlob, filename);
    } catch (error) {
      console.error('Error exporting SVG:', error);
    }
  }

  // Export SVG element file
  exportAsPNG(svgElement: SVGElement, filename = 'chart.png', scale = 2) {
    try {
      const clonedSvg = svgElement.cloneNode(true);
      this.inlineStyles(clonedSvg);
      
      const svgData = new XMLSerializer().serializeToString(clonedSvg);
      const canvas = document.createElement('canvas');
      const ctx = canvas.getContext('2d');
      
      if (!ctx) {
        throw new Error('Canvas context not available');
      }
      
      const img = new Image();
      
      img.onload = () => {
        // Set canvas size
        canvas.width = img.width * scale;
        canvas.height = img.height * scale;
        
        // Scale context for high-DPI export
        ctx.scale(scale, scale);
        
        // Fill background (SVGs are transparent by default)
        ctx.fillStyle = this.getBackgroundColor();
        ctx.fillRect(0, 0, img.width, img.height);
        
        // Draw SVG
        ctx.drawImage(img, 0, 0);
        
        // Convert to blob and download
        canvas.toBlob((blob) => {
          if (blob) {
            this.downloadBlob(blob, filename);
          }
        }, 'image/png');
      };
      
      img.onerror = () => {
        console.error('Error loading SVG for PNG export');
      };
      
      // Convert SVG to data URL
      const svgUrl = 'data:image/svg+xml;charset=utf-8,' + encodeURIComponent(svgData);
      img.src = svgUrl;
      
    } catch (error) {
      console.error('Error exporting PNG:', error);
    }
  }

  inlineStyles(svgElement: SVGElement) {
    // Get computed styles and inline them
    const computedStyles = window.getComputedStyle(document.documentElement);
    
    // Create style element with CSS variables
    const styleElement = document.createElementNS('http://www.w3.org/2000/svg', 'style');
    styleElement.textContent = `
      :root {
        --bg: ${computedStyles.getPropertyValue('--bg')};
        --fg: ${computedStyles.getPropertyValue('--fg')};
        --muted: ${computedStyles.getPropertyValue('--muted')};
        --accent: ${computedStyles.getPropertyValue('--accent')};
        --ok: ${computedStyles.getPropertyValue('--ok')};
        --warn: ${computedStyles.getPropertyValue('--warn')};
        --bad: ${computedStyles.getPropertyValue('--bad')};
        --card: ${computedStyles.getPropertyValue('--card')};
        --grid: ${computedStyles.getPropertyValue('--grid')};
      }
      .chart-axis { font-size: 12px; fill: var(--muted); }
      .chart-grid { stroke: var(--grid); stroke-width: 1; }
      .chart-title { font-size: 14px; font-weight: 600; fill: var(--fg); }
      text { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif; }
    `;
    
    // Insert style child
    svgElement.insertBefore(styleElement, svgElement.firstChild);
    
    // Set explicit width and height if not present
    if (!svgElement.getAttribute('width') || !svgElement.getAttribute('height')) {
      try {
        const bbox = (svgElement).getBBox();
        svgElement.setAttribute('width', bbox.width.toString());
        svgElement.setAttribute('height', bbox.height.toString());
      } catch (e) {
        // Fallback dimensions if getBBox fails
        svgElement.setAttribute('width', '800');
        svgElement.setAttribute('height', '600');
      }
    }
    
    // Set viewBox if not present
    if (!svgElement.getAttribute('viewBox')) {
      const width = svgElement.getAttribute('width') || '800';
      const height = svgElement.getAttribute('height') || '600';
      svgElement.setAttribute('viewBox', `0 0 ${width} ${height}`);
    }
  }

  getBackgroundColor() {
    const computedStyles = window.getComputedStyle(document.documentElement);
    return computedStyles.getPropertyValue('--bg') || '#ffffff';
  }

  downloadBlob(blob: Blob, filename) {
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = filename;
    link.style.display = 'none';
    
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    
    // Clean up
    setTimeout(() => URL.revokeObjectURL(url), 100);
  }

  // Get current timestamp for unique filenames
  getTimestamp() {
    return new Date().toISOString().slice(0, 19).replace(/[:.]/g, '-');
  }

  // Generate filename with timestamp
  generateFilename(baseName, extension) {
    return `${baseName}-${this.getTimestamp()}.${extension}`;
  }
}

export const svgExporter = new SVGExporter(); 