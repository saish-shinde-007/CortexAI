import axios, { AxiosInstance, AxiosRequestConfig, AxiosResponse } from 'axios';
import { Agent } from '../types/Agent';
import { AgentExecution } from '../types/Agent';

export class RealApiClient {
  private static instance: RealApiClient;
  private client: AxiosInstance;

  private constructor() {
    this.client = axios.create({
      timeout: 30000,
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
        'Accept': 'application/json, text/plain, */*',
        'Accept-Language': 'en-US,en;q=0.9',
        'Accept-Encoding': 'gzip, deflate, br',
        'Connection': 'keep-alive',
        'Upgrade-Insecure-Requests': '1'
      }
    });

    this.setupInterceptors();
  }

  public static getInstance(): RealApiClient {
    if (!RealApiClient.instance) {
      RealApiClient.instance = new RealApiClient();
    }
    return RealApiClient.instance;
  }

  public async makeApiCall(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    const config = agent.configuration;
    const endpoint = config.apiEndpoint;
    
    if (!endpoint) {
      throw new Error('API endpoint is required for API integration agent');
    }

    try {
      const requestConfig: AxiosRequestConfig = {
        method: (config.apiMethod as any) || 'GET',
        url: endpoint,
        headers: {
          ...config.apiHeaders,
          'Content-Type': 'application/json'
        },
        timeout: config.timeout || 30000
      };

      // Add request body for POST/PUT/PATCH requests
      if (['POST', 'PUT', 'PATCH'].includes(requestConfig.method!.toUpperCase())) {
        requestConfig.data = config.apiBody || input;
      }

      // Add query parameters
      if (input && typeof input === 'object') {
        requestConfig.params = input;
      }

      // Add authentication
      if (config.authentication) {
        this.addAuthentication(requestConfig, config.authentication);
      }

      // Track timing manually
      const startTime = Date.now();
      const response = await this.makeRequestWithRetry(requestConfig, config.retryAttempts || 3);
      const endTime = Date.now();

      return {
        endpoint,
        method: requestConfig.method,
        status: response.status,
        statusText: response.statusText,
        data: response.data,
        headers: response.headers,
        timestamp: new Date().toISOString(),
        metadata: {
          requestTime: startTime,
          responseTime: endTime,
          duration: endTime - startTime
        }
      };

    } catch (error) {
      if (axios.isAxiosError(error)) {
        throw new Error(`API call failed: ${error.response?.status} ${error.response?.statusText} - ${error.message}`);
      }
      throw new Error(`API call failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  public async makeRequestWithRetry(config: AxiosRequestConfig, maxRetries: number = 3): Promise<AxiosResponse> {
    let lastError: any;

    for (let attempt = 0; attempt <= maxRetries; attempt++) {
      try {
        const response = await this.client.request(config);
        return response;
      } catch (error) {
        lastError = error;
        
        if (attempt < maxRetries) {
          // Exponential backoff
          const delay = Math.pow(2, attempt) * 1000;
          await new Promise(resolve => setTimeout(resolve, delay));
          console.log(`API call attempt ${attempt + 1} failed, retrying in ${delay}ms...`);
        }
      }
    }

    throw lastError;
  }

  public async get(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.get(url, config);
  }

  public async post(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.post(url, data, config);
  }

  public async put(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.put(url, data, config);
  }

  public async delete(url: string, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.delete(url, config);
  }

  public async patch(url: string, data?: any, config?: AxiosRequestConfig): Promise<AxiosResponse> {
    return this.client.patch(url, data, config);
  }

  private addAuthentication(config: AxiosRequestConfig, auth: any): void {
    switch (auth.type) {
      case 'bearer':
        if (auth.credentials?.token) {
          config.headers = {
            ...config.headers,
            'Authorization': `Bearer ${auth.credentials.token}`
          };
        }
        break;
      
      case 'api-key':
        if (auth.credentials?.key) {
          config.headers = {
            ...config.headers,
            'X-API-Key': auth.credentials.key
          };
        }
        break;
      
      case 'basic':
        if (auth.credentials?.username && auth.credentials?.password) {
          const credentials = Buffer.from(`${auth.credentials.username}:${auth.credentials.password}`).toString('base64');
          config.headers = {
            ...config.headers,
            'Authorization': `Basic ${credentials}`
          };
        }
        break;
      
      case 'oauth2':
        if (auth.credentials?.accessToken) {
          config.headers = {
            ...config.headers,
            'Authorization': `Bearer ${auth.credentials.accessToken}`
          };
        }
        break;
      
      default:
        console.warn(`Unsupported authentication type: ${auth.type}`);
    }
  }

  private setupInterceptors(): void {
    // Request interceptor for logging
    this.client.interceptors.request.use(
      (config) => {
        console.log(`Making API request to: ${config.url}`);
        return config;
      },
      (error) => {
        return Promise.reject(error);
      }
    );

    // Response interceptor for logging
    this.client.interceptors.response.use(
      (response) => {
        console.log(`API response received: ${response.status} ${response.statusText}`);
        return response;
      },
      (error) => {
        console.error(`API request failed:`, error.message);
        return Promise.reject(error);
      }
    );
  }

  public setBaseURL(baseURL: string): void {
    this.client.defaults.baseURL = baseURL;
  }

  public setDefaultHeaders(headers: Record<string, string>): void {
    this.client.defaults.headers = { ...this.client.defaults.headers, ...headers };
  }

  public setTimeout(timeout: number): void {
    this.client.defaults.timeout = timeout;
  }
}
