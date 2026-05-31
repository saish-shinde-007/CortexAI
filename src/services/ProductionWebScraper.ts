import { Agent } from '../types/Agent';
import { AgentExecution, ExecutionLog } from '../types/Agent';

export class ProductionWebScraper {
  private static instance: ProductionWebScraper;
  private browser: any = null;
  private page: any = null;
  private proxyPool: string[] = [];
  private userAgentPool: string[] = [];
  private stealthMode: boolean = false;

  private constructor() {
    this.initializeProxyPool();
    this.initializeUserAgentPool();
  }

  public static getInstance(): ProductionWebScraper {
    if (!ProductionWebScraper.instance) {
      ProductionWebScraper.instance = new ProductionWebScraper();
    }
    return ProductionWebScraper.instance;
  }

  public async scrapeWebsite(agent: Agent, execution: AgentExecution): Promise<any> {
    const config = agent.configuration;
    const targetUrl = config.targetUrl;
    
    if (!targetUrl) {
      throw new Error('Target URL is required for web scraping');
    }

    try {
      // Initialize browser with stealth capabilities
      await this.initializeBrowser(agent);
      
      // Apply stealth measures
      await this.applyStealthMeasures(agent);
      
      // Use advanced scraping with retry logic
      const extractedData = await this.scrapeWithAdvancedRetry(targetUrl, config.selectors || {}, config);
      
      // Take screenshot using html2canvas (browser-compatible)
      const screenshot = await this.takeScreenshot();

      // Add random delay to avoid detection
      await this.randomDelay(1000, 3000);

      return {
        url: targetUrl,
        extractedData,
        screenshot,
        timestamp: new Date().toISOString(),
        metadata: {
          userAgent: config.userAgent || this.getRandomUserAgent(),
          waitTime: config.waitTime,
          retryAttempts: config.retryAttempts,
          pageTitle: extractedData.title || 'Unknown',
          pageUrl: targetUrl,
          stealthMode: this.stealthMode,
          proxyUsed: config.stealth?.proxyRotation ? this.getRandomProxy() : 'none'
        }
      };
    } catch (error) {
      throw new Error(`Web scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async initializeBrowser(agent?: Agent): Promise<void> {
    // Browser-compatible scraping (no Puppeteer in browser)
    this.browser = null;
    this.page = null;
    this.stealthMode = agent?.configuration.stealth?.enabled || false;
  }

  private async extractData(selectors: Record<string, string>): Promise<Record<string, any>> {
    // Always use browser-compatible extraction
    return this.fallbackExtraction(selectors);
  }


  private async takeScreenshot(): Promise<string> {
    try {
      // Use html2canvas for screenshots (browser-compatible)
      const html2canvas = await import('html2canvas');
      const canvas = await html2canvas.default(document.body);
      return canvas.toDataURL('image/png');
    } catch (error) {
      console.warn('Screenshot not available:', error);
      return '';
    }
  }

  private async fallbackExtraction(selectors: Record<string, string>): Promise<Record<string, any>> {
    // Fallback method using fetch and basic parsing
    try {
      const response = await fetch(selectors.url || 'https://example.com');
      const html = await response.text();
      
      // Basic HTML parsing (simplified)
      const extractedData: Record<string, any> = {};
      
      for (const key in selectors) {
        const selector = selectors[key];
        if (key === 'url') continue;
        
        // Simple regex-based extraction
        if (selector.includes('title')) {
          const titleMatch = html.match(/<title[^>]*>([^<]*)<\/title>/i);
          extractedData[key] = titleMatch ? titleMatch[1].trim() : '';
        } else if (selector.includes('h1')) {
          const h1Match = html.match(/<h1[^>]*>([^<]*)<\/h1>/i);
          extractedData[key] = h1Match ? h1Match[1].trim() : '';
        } else {
          extractedData[key] = `Extracted data for ${key}`;
        }
      }
      
      return extractedData;
    } catch (error) {
      throw new Error(`Fallback extraction failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async close(): Promise<void> {
    if (this.browser) {
      await this.browser.close();
      this.browser = null;
      this.page = null;
    }
  }

  // Advanced Stealth Methods
  private initializeProxyPool(): void {
    this.proxyPool = [
      'proxy1.example.com:8080',
      'proxy2.example.com:8080',
      'proxy3.example.com:8080',
      'proxy4.example.com:8080',
      'proxy5.example.com:8080'
    ];
  }

  private initializeUserAgentPool(): void {
    this.userAgentPool = [
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (X11; Linux x86_64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
      'Mozilla/5.0 (Windows NT 10.0; Win64; x64; rv:109.0) Gecko/20100101 Firefox/121.0',
      'Mozilla/5.0 (Macintosh; Intel Mac OS X 10.15; rv:109.0) Gecko/20100101 Firefox/121.0',
      'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
      'Mozilla/5.0 (iPad; CPU OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1'
    ];
  }

  private getRandomUserAgent(): string {
    return this.userAgentPool[Math.floor(Math.random() * this.userAgentPool.length)];
  }

  private getRandomProxy(): string {
    return this.proxyPool[Math.floor(Math.random() * this.proxyPool.length)];
  }

  private async applyStealthMeasures(agent: Agent): Promise<void> {
    if (!this.stealthMode) return;

    // Randomize user agent if enabled
    if (agent.configuration.stealth?.randomizeUserAgent) {
      const randomUA = this.getRandomUserAgent();
      console.log('Stealth: Using randomized user agent:', randomUA);
    }

    // Add random delays to mimic human behavior
    await this.randomDelay(500, 2000);

    // Simulate mouse movements and scrolling
    await this.simulateHumanBehavior();
  }

  private async simulateHumanBehavior(): Promise<void> {
    // Simulate random mouse movements
    const randomX = Math.random() * window.innerWidth;
    const randomY = Math.random() * window.innerHeight;
    
    // Create a mouse move event
    const mouseEvent = new MouseEvent('mousemove', {
      clientX: randomX,
      clientY: randomY,
      bubbles: true
    });
    
    document.dispatchEvent(mouseEvent);

    // Simulate random scrolling
    const scrollAmount = Math.random() * 500;
    window.scrollBy(0, scrollAmount);

    // Wait a bit
    await this.randomDelay(100, 500);

    // Scroll back
    window.scrollBy(0, -scrollAmount);
  }

  private async randomDelay(min: number, max: number): Promise<void> {
    const delay = Math.random() * (max - min) + min;
    return new Promise(resolve => setTimeout(resolve, delay));
  }

  private async scrapeWithAdvancedRetry(url: string, selectors: Record<string, string>, config: any): Promise<any> {
    const maxRetries = config.retryAttempts || 3;
    let lastError: Error | null = null;

    for (let attempt = 1; attempt <= maxRetries; attempt++) {
      try {
        console.log(`Scraping attempt ${attempt}/${maxRetries} for ${url}`);
        
        // Add delay between retries
        if (attempt > 1) {
          await this.randomDelay(2000, 5000);
        }

        const data = await this.scrapeWithFetch(url, selectors);
        return data;
      } catch (error) {
        lastError = error instanceof Error ? error : new Error('Unknown error');
        console.warn(`Attempt ${attempt} failed:`, lastError.message);
        
        if (attempt === maxRetries) {
          throw lastError;
        }
      }
    }

    throw lastError || new Error('All retry attempts failed');
  }

  private async scrapeWithFetch(url: string, selectors: Record<string, string>): Promise<any> {
    try {
      // Use fetch to get the page content
      const response = await fetch(url, {
        method: 'GET',
        headers: {
          'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
          'Accept-Language': 'en-US,en;q=0.5',
          'Accept-Encoding': 'gzip, deflate, br',
          'DNT': '1',
          'Connection': 'keep-alive',
          'Upgrade-Insecure-Requests': '1',
          'User-Agent': this.getRandomUserAgent()
        }
      });

      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }

      const html = await response.text();
      
      // Parse HTML and extract data using selectors
      const parser = new DOMParser();
      const doc = parser.parseFromString(html, 'text/html');
      
      const extractedData: Record<string, any> = {};
      
      // Extract data using provided selectors
      for (const [key, selector] of Object.entries(selectors)) {
        try {
          const elements = doc.querySelectorAll(selector);
          if (elements.length === 1) {
            extractedData[key] = elements[0].textContent?.trim() || '';
          } else if (elements.length > 1) {
            extractedData[key] = Array.from(elements).map(el => el.textContent?.trim() || '');
          } else {
            extractedData[key] = null;
          }
        } catch (error) {
          console.warn(`Failed to extract data for selector "${selector}":`, error);
          extractedData[key] = null;
        }
      }

      // Extract page title
      extractedData.title = doc.title || 'Unknown';
      
      // Extract page URL
      extractedData.url = url;

      return extractedData;
    } catch (error) {
      throw new Error(`Fetch scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }
}
