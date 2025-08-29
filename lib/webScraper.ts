import axios from 'axios';
import * as cheerio from 'cheerio';

export interface ScrapedData {
  companyName: string;
  overview: string;
  services: string[];
  technologies: string[];
  industries: string[];
  contactInfo: {
    website: string;
    email?: string;
    phone?: string;
  };
  lastUpdated: Date;
  source: string;
}

export class ModusWebScraper {
  private baseUrl = 'https://www.moduseti.com/';
  private cache: ScrapedData | null = null;
  private cacheExpiry = 1000 * 60 * 60; // 1 hour cache

  async scrapeWebsite(): Promise<ScrapedData> {
    try {
      // Check cache first
      if (this.cache && this.isCacheValid()) {
        console.log('Using cached Modus website data');
        return this.cache;
      }

      console.log('Scraping Modus AI website for fresh data...');
      
      // Scrape main page
      const mainPageData = await this.scrapeMainPage();
      
      // Scrape additional pages for comprehensive data
      const additionalData = await this.scrapeAdditionalPages();
      
      // Combine all data
      const scrapedData: ScrapedData = {
        ...mainPageData,
        ...additionalData,
        lastUpdated: new Date(),
        source: this.baseUrl
      };

      // Cache the data
      this.cache = scrapedData;
      
      console.log('Successfully scraped Modus AI website');
      return scrapedData;
    } catch (error) {
      console.error('Error scraping Modus website:', error);
      
      // Return fallback data if scraping fails
      return this.getFallbackData();
    }
  }

  private async scrapeMainPage(): Promise<Partial<ScrapedData>> {
    try {
      const response = await axios.get(this.baseUrl, {
        timeout: 10000,
        headers: {
          'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
        }
      });

      const $ = cheerio.load(response.data);
      
      // Extract company name
      const companyName = $('title').text().replace(' - Modus AI', '').trim() || 'Modus AI';
      
      // Extract overview from meta description or main content
      const overview = $('meta[name="description"]').attr('content') || 
                      $('.hero-section p, .overview p, .main-content p').first().text().trim() ||
                      'Modus AI is a next-generation Enterprise Transformation Platform (ETP) that offers an integrated, AI-driven approach to managing, orchestrating, and sustaining complex business transformations.';

      // Extract services from navigation or content
      const services: string[] = [];
      $('nav a, .services a, .menu a').each((i, el) => {
        const text = $(el).text().trim();
        if (text && text.length > 3 && !services.includes(text)) {
          services.push(text);
        }
      });

      // Extract technologies mentioned
      const technologies: string[] = [];
      const techKeywords = ['AI', 'Machine Learning', 'Transformation', 'Platform', 'Intelligence', 'Digital'];
      $('body').text().split(/\s+/).forEach(word => {
        if (techKeywords.some(keyword => word.includes(keyword))) {
          technologies.push(word);
        }
      });

      return {
        companyName,
        overview,
        services: services.slice(0, 10), // Limit to 10 services
        technologies: [...new Set(technologies)].slice(0, 15) // Remove duplicates, limit to 15
      };
    } catch (error) {
      console.error('Error scraping main page:', error);
      return {};
    }
  }

  private async scrapeAdditionalPages(): Promise<Partial<ScrapedData>> {
    try {
      const additionalData: Partial<ScrapedData> = {};
      
      // Try to scrape industry solutions page
      try {
        const industriesResponse = await axios.get(`${this.baseUrl}our-offering`, {
          timeout: 5000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
        
        const $ = cheerio.load(industriesResponse.data);
        const industries: string[] = [];
        
        $('.industry-item, .solution-item, .offering-item').each((i, el) => {
          const text = $(el).text().trim();
          if (text && text.length > 3) {
            industries.push(text);
          }
        });
        
        if (industries.length > 0) {
          additionalData.industries = industries.slice(0, 20);
        }
      } catch (error) {
        console.log('Could not scrape industries page, using fallback');
      }

      // Try to scrape contact information
      try {
        const contactResponse = await axios.get(`${this.baseUrl}contact`, {
          timeout: 5000,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/91.0.4472.124 Safari/537.36'
          }
        });
        
        const $ = cheerio.load(contactResponse.data);
        const email = $('a[href^="mailto:"]').attr('href')?.replace('mailto:', '');
        const phone = $('a[href^="tel:"]').attr('href')?.replace('tel:', '');
        
        if (email || phone) {
          additionalData.contactInfo = {
            website: this.baseUrl,
            email,
            phone
          };
        }
      } catch (error) {
        console.log('Could not scrape contact page, using fallback');
      }

      return additionalData;
    } catch (error) {
      console.error('Error scraping additional pages:', error);
      return {};
    }
  }

  private getFallbackData(): ScrapedData {
    return {
      companyName: 'Modus AI',
      overview: 'Modus AI is a next-generation Enterprise Transformation Platform (ETP) that offers an integrated, AI-driven approach to managing, orchestrating, and sustaining complex business transformations.',
      services: ['AI Consulting', 'Enterprise Transformation', 'Digital Innovation', 'Change Management'],
      technologies: ['AI', 'Machine Learning', 'Transformation Platform', 'Intelligence Dashboards'],
      industries: ['Automotive', 'Healthcare', 'Finance', 'Manufacturing', 'Technology'],
      contactInfo: {
        website: this.baseUrl,
        email: 'info@moduseti.com',
        phone: undefined
      },
      lastUpdated: new Date(),
      source: 'Fallback Data (Website Unavailable)'
    };
  }

  private isCacheValid(): boolean {
    if (!this.cache || !this.cache.lastUpdated) return false;
    
    const now = new Date();
    const cacheAge = now.getTime() - this.cache.lastUpdated.getTime();
    return cacheAge < this.cacheExpiry;
  }

  async getFreshData(): Promise<ScrapedData> {
    // Force fresh scrape
    this.cache = null;
    return this.scrapeWebsite();
  }

  getCachedData(): ScrapedData | null {
    if (this.cache && this.isCacheValid()) {
      return this.cache;
    }
    return null;
  }
}

// Export singleton instance
export const modusScraper = new ModusWebScraper();
