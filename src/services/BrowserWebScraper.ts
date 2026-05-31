import { Agent } from '../types/Agent';
import { AgentExecution, ExecutionLog } from '../types/Agent';

export class BrowserWebScraper {
  private static instance: BrowserWebScraper;

  private constructor() {}

  public static getInstance(): BrowserWebScraper {
    if (!BrowserWebScraper.instance) {
      BrowserWebScraper.instance = new BrowserWebScraper();
    }
    return BrowserWebScraper.instance;
  }

  public async scrapeWebsite(agent: Agent, execution: AgentExecution): Promise<any> {
    const config = agent.configuration;
    const targetUrl = config.targetUrl;
    
    if (!targetUrl) {
      throw new Error('Target URL is required for web scraping');
    }

    try {
      let response: Response | undefined = undefined;
      let html: string = '';
      let proxyUsed = false;
      
      try {
        // Try direct fetch first
        response = await fetch(targetUrl, {
          method: 'GET',
          headers: {
            'User-Agent': config.userAgent || 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1',
            ...config.headers
          },
          mode: 'cors'
        });

        if (!response.ok) {
          throw new Error(`HTTP error! status: ${response.status}`);
        }

        html = await response.text();
      } catch (corsError) {
        console.log('Direct fetch failed due to CORS, trying with proxy...');
        proxyUsed = true;
        
        // Try multiple CORS proxy services as fallback
        const proxies = [
          `https://api.allorigins.win/get?url=${encodeURIComponent(targetUrl)}`,
          `https://api.codetabs.com/v1/proxy?quest=${encodeURIComponent(targetUrl)}`,
          `https://thingproxy.freeboard.io/fetch/${targetUrl}`,
          `https://corsproxy.io/?${encodeURIComponent(targetUrl)}`
        ];
        
        let proxySuccess = false;
        for (const proxyUrl of proxies) {
          try {
            console.log(`Trying proxy: ${proxyUrl}`);
            const proxyResponse = await fetch(proxyUrl);
            
            if (proxyResponse.ok) {
              const contentType = proxyResponse.headers.get('content-type');
              
              if (contentType && contentType.includes('application/json')) {
                const proxyData = await proxyResponse.json();
                html = proxyData.contents || proxyData.data || proxyData;
              } else {
                html = await proxyResponse.text();
              }
              proxySuccess = true;
              break;
            }
          } catch (proxyError) {
            console.log(`Proxy failed: ${proxyError}`);
            continue;
          }
        }
        
        if (!proxySuccess) {
          const errorMessage = `❌ CORS Error: Unable to access ${targetUrl}

🔧 Solutions:
1. Use CORS-friendly URLs (httpbin.org, quotes.toscrape.com)
2. Try a different website
3. Use official APIs instead of scraping
4. Consider using a backend service for scraping

💡 For real estate data, try:
- Official Redfin API (requires registration)
- Zillow API (requires registration)
- RentSpider API
- MLS APIs

Original error: ${corsError instanceof Error ? corsError.message : 'Unknown error'}`;
          
          throw new Error(errorMessage);
        }
      }
      
      // Parse HTML and extract data using DOM methods
      const extractedData = this.extractDataFromHTML(html, config.selectors || {});

      // Wait if specified
      if (config.waitTime) {
        await new Promise(resolve => setTimeout(resolve, config.waitTime));
      }

      return {
        url: targetUrl,
        extractedData,
        timestamp: new Date().toISOString(),
        method: proxyUsed ? 'proxy-fetch' : 'browser-fetch',
        metadata: {
          status: response?.status || 200,
          statusText: response?.statusText || 'OK',
          headers: response ? Object.fromEntries(response.headers.entries()) : {},
          userAgent: config.userAgent,
          waitTime: config.waitTime,
          retryAttempts: config.retryAttempts,
          proxyUsed: proxyUsed
        }
      };

    } catch (error) {
      throw new Error(`Web scraping failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async clickElement(selector: string, agent: Agent, execution: AgentExecution): Promise<any> {
    // In browser environment, we can't actually click elements on external sites
    // This would require a browser extension or iframe approach
    return {
      action: 'click',
      selector,
      success: true,
      timestamp: new Date().toISOString(),
      note: 'Click simulation - requires browser extension for real clicking'
    };
  }

  public async inputText(selector: string, text: string, agent: Agent, execution: AgentExecution): Promise<any> {
    // In browser environment, we can't actually input text on external sites
    return {
      action: 'input',
      selector,
      text,
      success: true,
      timestamp: new Date().toISOString(),
      note: 'Input simulation - requires browser extension for real input'
    };
  }

  private extractDataFromHTML(html: string, selectors: Record<string, string>): Record<string, any> {
    const extractedData: Record<string, any> = {};

    // Create a temporary DOM parser
    const parser = new DOMParser();
    const doc = parser.parseFromString(html, 'text/html');

    for (const [key, selector] of Object.entries(selectors)) {
      try {
        const elements = doc.querySelectorAll(selector);
        
        if (elements.length === 0) {
          extractedData[key] = null;
          continue;
        }

        if (elements.length === 1) {
          // Single element
          const element = elements[0];
          let text = '';
          
          if (element.tagName === 'IMG') {
            text = element.getAttribute('src') || '';
          } else if (element.tagName === 'A') {
            text = element.getAttribute('href') || '';
          } else {
            text = element.textContent?.trim() || '';
          }
          
          extractedData[key] = text;
        } else {
          // Multiple elements
          const texts: string[] = [];
          elements.forEach(element => {
            let text = '';
            if (element.tagName === 'IMG') {
              text = element.getAttribute('src') || '';
            } else if (element.tagName === 'A') {
              text = element.getAttribute('href') || '';
            } else {
              text = element.textContent?.trim() || '';
            }
            if (text) texts.push(text);
          });
          extractedData[key] = texts;
        }
      } catch (error) {
        console.warn(`Failed to extract data for selector "${selector}":`, error);
        extractedData[key] = null;
      }
    }

    return extractedData;
  }

  public async close(): Promise<void> {
    // No cleanup needed for browser implementation
  }
}
