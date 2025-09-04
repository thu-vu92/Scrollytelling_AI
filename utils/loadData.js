// Data loading utility
export async function loadData() {
  const dataFiles = {
    popularLlms: 'data/popular_llms_energy_parameters.txt',
    llmsLeaderboard: 'data/llms_leaderboad_energy_consumption.csv',
    aiDcElectricity: 'data/ai_dc_electricity_estimates.json',
    mistralFootprint: 'data/mistral_footprint_training_inference.json',
    trainingClaims: 'data/training_claims.json',
    inferenceGpt4o: 'data/inference_case_gpt4o.json'
  };

  const data = {};

  for (const [key, path] of Object.entries(dataFiles)) {
    try {
      data[key] = await loadFile(path);
    } catch (error) {
      console.warn(`Failed to load ${path}:`, error);
      data[key] = null;
    }
  }

  return data;
}

async function loadFile(path) {
  const response = await fetch(path);
  if (!response.ok) {
    throw new Error(`Failed to fetch ${path}: ${response.status}`);
  }

  if (path.endsWith('.json')) {
    return await response.json();
  } else if (path.endsWith('.csv')) {
    const text = await response.text();
    return parseCSV(text);
  } else if (path.endsWith('.txt')) {
    const text = await response.text();
    return parseMarkdownTable(text);
  }

  throw new Error(`Unsupported file type: ${path}`);
}

function parseCSV(text) {
  const lines = text.trim().split('\n');
  const headers = lines[0].split('\t'); // TSV format
  
  return lines.slice(1).map(line => {
    const values = line.split('\t');
    const row = {};
    
    headers.forEach((header, index) => {
      const value = values[index]?.trim();
      
      // Try to parse as number
      if (value && !isNaN(value) && value !== '') {
        row[header.trim()] = parseFloat(value);
      } else {
        row[header.trim()] = value || null;
      }
    });
    
    return row;
  });
}

function parseMarkdownTable(text) {
  const lines = text.trim().split('\n');
  
  // Find table start (line with | separators)
  let headerIndex = -1;
  for (let i = 0; i < lines.length; i++) {
    if (lines[i].includes('|')) {
      headerIndex = i;
      break;
    }
  }
  
  if (headerIndex === -1) {
    throw new Error('No markdown table found');
  }
  
  // Parse header
  const headerLine = lines[headerIndex];
  const headers = headerLine.split('|')
    .map(h => h.trim())
    .filter(h => h)
    .map(h => h.replace(/‑/g, '-')); // Replace en-dash with hyphen
  
  // Skip separator line
  const dataStartIndex = headerIndex + 2;
  const dataLines = lines.slice(dataStartIndex);
  
  const data = [];
  
  for (const line of dataLines) {
    if (!line.includes('|')) continue;
    
    const values = line.split('|')
      .map(v => v.trim())
      .filter((v, i) => i > 0 && i <= headers.length); // Skip first empty and excess columns
    
    if (values.length === 0) continue;
    
    const row = {};
    headers.forEach((header, index) => {
      let value = values[index]?.trim() || null;
      
      if (value === '—' || value === '-' || value === '') {
        value = null;
      } else if (header.toLowerCase().includes('parameters')) {
        // Parse parameters (handle "~200 B", "1.76 T", etc.)
        if (value && typeof value === 'string') {
          const match = value.match(/([\d.]+)\s*([BTK])/i);
          if (match) {
            const num = parseFloat(match[1]);
            const unit = match[2].toUpperCase();
            switch (unit) {
              case 'T': value = num * 1000; break; // Convert to billions
              case 'B': value = num; break;
              case 'K': value = num / 1000; break; // Convert to billions
              default: value = num;
            }
          }
        }
      } else if (header.toLowerCase().includes('energy')) {
        // Parse energy values (handle "1.978 ± 0.419", etc.)
        if (value && typeof value === 'string') {
          const match = value.match(/([\d.]+)/);
          if (match) {
            value = parseFloat(match[1]);
          }
        }
      }
      
      // Map to consistent field names
      let fieldName = header;
      if (header === 'Model') fieldName = 'model';
      else if (header.includes('Parameters')) fieldName = 'params_billion';
      else if (header.includes('100→300')) fieldName = 'energy_small_wh';
      else if (header.includes('1k→1k')) fieldName = 'energy_medium_wh';
      else if (header.includes('10k→1.5k')) fieldName = 'energy_large_wh';
      else if (header.includes('Source')) fieldName = 'sources';
      
      row[fieldName] = value;
    });
    
    if (row.model) {
      data.push(row);
    }
  }
  
  return data;
}

// Helper function to get energy value for specific prompt size
export function getEnergyForPromptSize(modelData, promptSize) {
  switch (promptSize) {
    case 'small':
      return modelData.energy_small_wh;
    case 'medium':
      return modelData.energy_medium_wh;
    case 'large':
      return modelData.energy_large_wh;
    default:
      return null;
  }
}

// Helper function to convert energy units
export function convertToWh(value, fromUnit = 'J') {
  switch (fromUnit.toLowerCase()) {
    case 'j':
    case 'joules':
      return value / 3600; // 1 Wh = 3600 J
    case 'wh':
    case 'watthours':
      return value;
    case 'kwh':
      return value * 1000;
    case 'mwh':
      return value * 1000000;
    case 'gwh':
      return value * 1000000000;
    default:
      return value;
  }
} 