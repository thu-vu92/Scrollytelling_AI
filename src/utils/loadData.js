





class DataLoader {
  cache: Map<string, any> = new Map();

  async loadJSON(filepath)) {
    if (this.cache.has(filepath)) {
      return this.cache.get(filepath);
    }

    try {
      const response = await fetch(filepath);
      if (!response.ok) {
        console.warn(`Failed to load ${filepath}: ${response.status}`);
        return null;
      }
      const data = await response.json();
      this.cache.set(filepath, data);
      return data;
    } catch (error) {
      console.error(`Error loading JSON from ${filepath}:`, error);
      return null;
    }
  }

  async loadCSV(filepath)) {
    if (this.cache.has(filepath)) {
      return this.cache.get(filepath);
    }

    try {
      const response = await fetch(filepath);
      if (!response.ok) {
        console.warn(`Failed to load ${filepath}: ${response.status}`);
        return null;
      }
      const text = await response.text();
      const data = this.parseCSV(text);
      this.cache.set(filepath, data);
      return data;
    } catch (error) {
      console.error(`Error loading CSV from ${filepath}:`, error);
      return null;
    }
  }

  async loadTXT(filepath)) {
    if (this.cache.has(filepath)) {
      return this.cache.get(filepath);
    }

    try {
      const response = await fetch(filepath);
      if (!response.ok) {
        console.warn(`Failed to load ${filepath}: ${response.status}`);
        return null;
      }
      const text = await response.text();
      this.cache.set(filepath, text);
      return text;
    } catch (error) {
      console.error(`Error loading TXT from ${filepath}:`, error);
      return null;
    }
  }

  parseCSV(text)[] {
    const lines = text.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split('\t').map(h => h.trim());
    const data = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split('\t').map(v => v.trim());
      const row = {};
      
      headers.forEach((header, index) => {
        let value = values[index] || '';
        
        // Try to convert to number if it looks like one
        if (value && !isNaN(Number(value))) {
          row[header] = Number(value);
        } else {
          row[header] = value |;
        }
      });
      
      data.push(row);
    }

    return data;
  }

  parseMarkdownTable(text): LLMEnergyData[] {
    const lines = text.trim().split('\n');
    const data: LLMEnergyData[] = [];

    // Skip header lines (first 2 lines)
    for (let i = 2; i < lines.length; i++) {
      const line = lines[i].trim();
      if (!line.startsWith('|')) continue;

      const columns = line.split('|').map(col => col.trim()).filter(col => col);
      if (columns.length < 6) continue;

      const model = columns[0].replace(/[‑−]/g, '-'); // Normalize dashes
      const paramsText = columns[1];
      const source = columns[2];
      const energySmallText = columns[3];
      const energyMediumText = columns[4];
      const energyLargeText = columns[5];

      // Parse parameters (extract number)
      let params_billion  = null;
      const paramMatch = paramsText.match(/(\d+(?:\.\d+)?)\s*[TB]/i);
      if (paramMatch) {
        const value = parseFloat(paramMatch[1]);
        params_billion = paramsText.includes('T') ? value * 1000 : value;
      }

      // Parse energy values (extract mean value before ±)
      const parseEnergy = (text)  => {
        if (text === '—' || text === '-' || !text) return null;
        const match = text.match(/(\d+(?:\.\d+)?)/);
        return match ? parseFloat(match[1]) ;
      };

      data.push({
        model,
        params_billion,
        energy_small: parseEnergy(energySmallText),
        energy_medium: parseEnergy(energyMediumText),
        energy_large: parseEnergy(energyLargeText),
        source
      });
    }

    return data;
  }

  async loadLLMEnergyData()) {
    const text = await this.loadTXT('/public/data/popular_llms_energy_parameters.txt');
    if (!text) return [];
    return this.parseMarkdownTable(text);
  }

  async loadLLMLeaderboardData()) {
    const data = await this.loadCSV('/public/data/llms_leaderboad_energy_consumption.csv');
    if (!data) return [];

    return data.map((row) => ({
      model: row.Model || '',
      parameters_billion: row['Parameters (Billions)'] || 0,
      gpu_model: row['GPU model'] || '',
      energy_joules: row['Energy per response (Joules)'] || 0
    }));
  }

  async loadAIDataCenterData()) {
    return this.loadJSON('/public/data/ai_dc_electricity_estimates.json');
  }

  async loadMistralFootprintData()) {
    return this.loadJSON('/public/data/mistral_footprint_training_inference.json');
  }

  async loadTrainingClaimsData()) {
    return this.loadJSON('/public/data/training_claims.json');
  }

  async loadInferenceCaseData()) {
    return this.loadJSON('/public/data/inference_case_gpt4o.json');
  }

  // Load all data at once
  async loadAllData() {
    const [
      llmEnergyData,
      llmLeaderboardData,
      aiDataCenterData,
      mistralFootprintData,
      trainingClaimsData,
      inferenceCaseData
    ] = await Promise.all([
      this.loadLLMEnergyData(),
      this.loadLLMLeaderboardData(),
      this.loadAIDataCenterData(),
      this.loadMistralFootprintData(),
      this.loadTrainingClaimsData(),
      this.loadInferenceCaseData()
    ]);

    return {
      llmEnergyData,
      llmLeaderboardData,
      aiDataCenterData,
      mistralFootprintData,
      trainingClaimsData,
      inferenceCaseData
    };
  }

  // Get all sources for the sources modal
  getAllSources(data)[] {
    const sources = new Set();

    // Add sources from various data objects
    if (data.aiDataCenterData?.sources) {
      data.aiDataCenterData.sources.forEach((s) => sources.add(s));
    }
    if (data.mistralFootprintData?.source) {
      sources.add(data.mistralFootprintData.source);
    }
    if (data.trainingClaimsData?.sources) {
      data.trainingClaimsData.sources.forEach((s) => sources.add(s));
    }
    if (data.inferenceCaseData?.sources) {
      data.inferenceCaseData.sources.forEach((s) => sources.add(s));
    }

    // Add arXiv paper source
    sources.add('https://arxiv.org/abs/2505.09598');
    
    // Add Jevons Paradox paper
    sources.add('https://arxiv.org/abs/2501.16548');

    return Array.from(sources).filter(s => s && s.trim());
  }
}

export const dataLoader = new DataLoader(); 