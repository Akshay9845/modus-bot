import { modusScraper, ScrapedData } from './webScraper';

export interface HybridModusData {
  staticData: any; // From our comprehensive JSON
  liveData: ScrapedData; // From website scraping
  combinedData: any; // Merged and enhanced data
  lastUpdated: Date;
  dataSource: 'Hybrid (Static + Live)';
}

export class HybridModusDataService {
  private staticData: any = null;
  private liveData: ScrapedData | null = null;
  private combinedData: any = null;
  private lastUpdated: Date | null = null;

  async getHybridData(): Promise<HybridModusData> {
    try {
      // Get static data (our comprehensive JSON)
      if (!this.staticData) {
        this.staticData = await this.loadStaticData();
      }

      // Get live data from website
      this.liveData = await modusScraper.scrapeWebsite();

      // Combine and enhance data
      this.combinedData = this.mergeData(this.staticData, this.liveData);
      this.lastUpdated = new Date();

      return {
        staticData: this.staticData,
        liveData: this.liveData,
        combinedData: this.combinedData,
        lastUpdated: this.lastUpdated,
        dataSource: 'Hybrid (Static + Live)'
      };
    } catch (error) {
      console.error('Error getting hybrid data:', error);
      
      // Return static data if live scraping fails
      if (!this.staticData) {
        this.staticData = await this.loadStaticData();
      }
      
      return {
        staticData: this.staticData,
        liveData: this.getFallbackLiveData(),
        combinedData: this.staticData,
        lastUpdated: new Date(),
        dataSource: 'Static Only (Live Scraping Failed)'
      };
    }
  }

  private async loadStaticData(): Promise<any> {
    try {
      // This would normally load from a file, but for now we'll return the structure
      // In production, you'd load this from your database or file system
      return {
        company: "Modus AI",
        overview: "Modus AI is a next-generation Enterprise Transformation Platform (ETP) that offers an integrated, AI-driven approach to managing, orchestrating, and sustaining complex business transformations.",
        mission: "To unite people and process by sustainably democratizing organizational knowledge and wisdom",
        vision: "Unlocking the Potential of Those Who Advance the World",
        corePhilosophy: "Transformation as Usual (TAU) - making transformation a continuous, embedded business capability rather than a one-time initiative",
        // ... other static data
      };
    } catch (error) {
      console.error('Error loading static data:', error);
      return {};
    }
  }

  private mergeData(staticData: any, liveData: ScrapedData): any {
    return {
      // Core company information (prioritize live data for freshness)
      company: liveData.companyName || staticData.company,
      overview: liveData.overview || staticData.overview,
      mission: staticData.mission || 'To unite people and process by sustainably democratizing organizational knowledge and wisdom',
      vision: staticData.vision || 'Unlocking the Potential of Those Who Advance the World',
      corePhilosophy: staticData.corePhilosophy || 'Transformation as Usual (TAU)',
      
      // Live data from website
      liveServices: liveData.services || [],
      liveTechnologies: liveData.technologies || [],
      liveIndustries: liveData.industries || [],
      contactInfo: liveData.contactInfo || staticData.contactInfo,
      
      // Enhanced services (combine static and live)
      coreServices: this.mergeArrays(
        staticData.coreServices || [],
        liveData.services || []
      ),
      
      // Enhanced technology stack
      technologyStack: this.mergeArrays(
        staticData.technologyStack || [],
        liveData.technologies || []
      ),
      
      // Enhanced industry solutions
      industrySolutions: this.mergeArrays(
        staticData.industrySolutions || [],
        liveData.industries || []
      ),
      
      // Keep all static data for comprehensive coverage
      intelligentBots: staticData.intelligentBots || {},
      transformationModules: staticData.transformationModules || {},
      transformationFramework: staticData.transformationFramework || {},
      targetAudience: staticData.targetAudience || {},
      benefits: staticData.benefits || [],
      futureVision: staticData.futureVision || '',
      
      // Metadata
      lastUpdated: liveData.lastUpdated,
      dataSource: liveData.source,
      isLive: true
    };
  }

  private mergeArrays(staticArray: string[], liveArray: string[]): string[] {
    const combined = [...new Set([...staticArray, ...liveArray])];
    return combined.slice(0, Math.max(staticArray.length, liveArray.length));
  }

  private getFallbackLiveData(): ScrapedData {
    return {
      companyName: 'Modus AI',
      overview: 'Modus AI is a next-generation Enterprise Transformation Platform (ETP) that offers an integrated, AI-driven approach to managing, orchestrating, and sustaining complex business transformations.',
      services: ['AI Consulting', 'Enterprise Transformation', 'Digital Innovation', 'Change Management'],
      technologies: ['AI', 'Machine Learning', 'Transformation Platform', 'Intelligence Dashboards'],
      industries: ['Automotive', 'Healthcare', 'Finance', 'Manufacturing', 'Technology'],
      contactInfo: {
        website: 'https://www.moduseti.com/',
        email: 'info@moduseti.com',
        phone: undefined
      },
      lastUpdated: new Date(),
      source: 'Fallback Data (Website Unavailable)'
    };
  }

  async refreshLiveData(): Promise<void> {
    try {
      const freshData = await modusScraper.getFreshData();
      this.liveData = freshData;
      this.combinedData = this.mergeData(this.staticData, freshData);
      this.lastUpdated = new Date();
      console.log('Live data refreshed successfully');
    } catch (error) {
      console.error('Error refreshing live data:', error);
    }
  }

  getDataStatus(): {
    staticData: boolean;
    liveData: boolean;
    lastUpdated: Date | null;
    dataSource: string;
  } {
    return {
      staticData: !!this.staticData,
      liveData: !!this.liveData,
      lastUpdated: this.lastUpdated,
      dataSource: this.liveData ? 'Hybrid (Static + Live)' : 'Static Only'
    };
  }
}

// Export singleton instance
export const hybridModusService = new HybridModusDataService();
