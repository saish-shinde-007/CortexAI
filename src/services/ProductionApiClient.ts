import { Agent } from '../types/Agent';
import { AgentExecution } from '../types/Agent';

export class ProductionApiClient {
  private static instance: ProductionApiClient;
  private rateLimiters: Map<string, { count: number; resetTime: number }> = new Map();

  private constructor() {}

  public static getInstance(): ProductionApiClient {
    if (!ProductionApiClient.instance) {
      ProductionApiClient.instance = new ProductionApiClient();
    }
    return ProductionApiClient.instance;
  }

  public async makeApiCall(agent: Agent, execution: AgentExecution): Promise<any> {
    const config = agent.configuration;
    const endpoint = config.apiEndpoint;
    
    if (!endpoint) {
      throw new Error('API endpoint is required for API integration');
    }

    // Check rate limiting
    await this.checkRateLimit(endpoint);

    try {
      const requestConfig = await this.buildRequestConfig(config);
      
      // Make the actual API call
      const response = await this.executeRequest(endpoint, requestConfig);
      
      // Process response
      const processedResponse = await this.processResponse(response, config);
      
      return {
        endpoint,
        method: config.apiMethod || 'GET',
        status: response.status,
        statusText: response.statusText,
        data: processedResponse,
        headers: this.extractResponseHeaders(response),
        timestamp: new Date().toISOString(),
        metadata: {
          requestHeaders: requestConfig.headers,
          authentication: config.authentication?.type || 'none',
          rateLimitRemaining: this.getRateLimitRemaining(endpoint),
          responseTime: response.responseTime || 0
        }
      };
    } catch (error) {
      throw new Error(`API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async buildRequestConfig(config: any): Promise<any> {
    const requestConfig: any = {
      method: config.apiMethod || 'GET',
      headers: {
        'Content-Type': 'application/json',
        'User-Agent': 'CortexAI-Agent/1.0',
        ...config.apiHeaders
      }
    };

    // Add authentication
    if (config.authentication) {
      const authHeaders = await this.getAuthHeaders(config.authentication);
      requestConfig.headers = { ...requestConfig.headers, ...authHeaders };
    }

    // Add request body
    if (config.apiBody && ['POST', 'PUT', 'PATCH'].includes(requestConfig.method)) {
      requestConfig.body = typeof config.apiBody === 'string' 
        ? config.apiBody 
        : JSON.stringify(config.apiBody);
    }

    // Add timeout
    if (config.timeout) {
      requestConfig.timeout = config.timeout;
    }

    return requestConfig;
  }

  private async executeRequest(endpoint: string, config: any): Promise<any> {
    const startTime = Date.now();
    
    try {
      const response = await fetch(endpoint, config);
      const responseTime = Date.now() - startTime;
      
      // Check if response is ok
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}: ${response.statusText}`);
      }
      
      return {
        ...response,
        responseTime
      };
    } catch (error) {
      if (error instanceof TypeError && error.message.includes('fetch')) {
        // Fallback to XMLHttpRequest for older browsers
        return this.executeRequestXHR(endpoint, config);
      }
      throw error;
    }
  }

  private async executeRequestXHR(endpoint: string, config: any): Promise<any> {
    return new Promise((resolve, reject) => {
      const xhr = new XMLHttpRequest();
      const startTime = Date.now();
      
      xhr.open(config.method, endpoint, true);
      
      // Set headers
      Object.entries(config.headers).forEach(([key, value]) => {
        xhr.setRequestHeader(key, value as string);
      });
      
      xhr.timeout = config.timeout || 30000;
      
      xhr.onload = () => {
        const responseTime = Date.now() - startTime;
        resolve({
          status: xhr.status,
          statusText: xhr.statusText,
          response: xhr.response,
          responseTime,
          headers: this.parseXHRHeaders(xhr.getAllResponseHeaders())
        });
      };
      
      xhr.onerror = () => reject(new Error('Network error'));
      xhr.ontimeout = () => reject(new Error('Request timeout'));
      
      xhr.send(config.body);
    });
  }

  private async processResponse(response: any, config: any): Promise<any> {
    try {
      // Try to parse as JSON first
      if (response.response) {
        return JSON.parse(response.response);
      }
      
      // Fallback to text
      return response.response || response.data || 'No response data';
    } catch (error) {
      // If JSON parsing fails, return as text
      return response.response || response.data || 'Response received but could not parse';
    }
  }

  private async getAuthHeaders(auth: any): Promise<Record<string, string>> {
    switch (auth.type) {
      case 'bearer':
        return { Authorization: `Bearer ${auth.credentials?.token}` };
      
      case 'api-key':
        const keyName = auth.credentials?.keyName || 'X-API-Key';
        return { [keyName]: auth.credentials?.key };
      
      case 'basic':
        const credentials = btoa(`${auth.credentials?.username}:${auth.credentials?.password}`);
        return { Authorization: `Basic ${credentials}` };
      
      case 'oauth2':
        return { Authorization: `Bearer ${auth.credentials?.accessToken}` };
      
      case 'custom':
        return auth.credentials?.headers || {};
      
      default:
        return {};
    }
  }

  private async checkRateLimit(endpoint: string): Promise<void> {
    const domain = new URL(endpoint).hostname;
    const now = Date.now();
    const limiter = this.rateLimiters.get(domain);
    
    if (limiter) {
      if (now < limiter.resetTime) {
        if (limiter.count >= 100) { // 100 requests per minute default
          throw new Error(`Rate limit exceeded for ${domain}. Try again later.`);
        }
        limiter.count++;
      } else {
        limiter.count = 1;
        limiter.resetTime = now + 60000; // Reset every minute
      }
    } else {
      this.rateLimiters.set(domain, {
        count: 1,
        resetTime: now + 60000
      });
    }
  }

  private getRateLimitRemaining(endpoint: string): number {
    const domain = new URL(endpoint).hostname;
    const limiter = this.rateLimiters.get(domain);
    return limiter ? Math.max(0, 100 - limiter.count) : 100;
  }

  private extractResponseHeaders(response: any): Record<string, string> {
    if (response.headers && typeof response.headers.entries === 'function') {
      const headers: Record<string, string> = {};
      for (const [key, value] of response.headers.entries()) {
        headers[key] = value;
      }
      return headers;
    }
    return response.headers || {};
  }

  private parseXHRHeaders(headerString: string): Record<string, string> {
    const headers: Record<string, string> = {};
    const lines = headerString.split('\r\n');
    
    lines.forEach(line => {
      const parts = line.split(': ');
      if (parts.length === 2) {
        headers[parts[0]] = parts[1];
      }
    });
    
    return headers;
  }
}
