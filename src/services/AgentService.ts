import { Agent, AgentExecution, AgentTemplate, AgentMarketplaceItem, AgentAnalytics, WorkflowStep } from '../types/Agent';
import { AgentEngine } from './AgentEngine';

export class AgentService {
  private static instance: AgentService;
  private agents: Map<string, Agent> = new Map();
  private executions: Map<string, AgentExecution[]> = new Map();
  private engine: AgentEngine;

  private constructor() {
    this.engine = AgentEngine.getInstance();
    this.initializeDefaultAgents();
  }

  public static getInstance(): AgentService {
    if (!AgentService.instance) {
      AgentService.instance = new AgentService();
    }
    return AgentService.instance;
  }

  // Agent CRUD Operations
  public async createAgent(agentData: Partial<Agent>): Promise<Agent> {
    const agent: Agent = {
      id: this.generateAgentId(),
      name: agentData.name || 'Untitled Agent',
      description: agentData.description || '',
      type: agentData.type || 'custom',
      status: 'draft',
      configuration: agentData.configuration || {},
      capabilities: agentData.capabilities || [],
      metrics: {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        averageExecutionTime: 0,
        successRate: 0,
        dataProcessed: 0,
        errors: []
      },
      workflow: agentData.workflow || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0',
      tags: agentData.tags || [],
      isActive: false
    };

    this.agents.set(agent.id, agent);
    this.executions.set(agent.id, []);
    
    return agent;
  }

  public async getAgent(agentId: string): Promise<Agent | null> {
    return this.agents.get(agentId) || null;
  }

  public async getAllAgents(): Promise<Agent[]> {
    return Array.from(this.agents.values());
  }

  public async updateAgent(agentId: string, updates: Partial<Agent>): Promise<Agent | null> {
    const agent = this.agents.get(agentId);
    if (!agent) return null;

    const updatedAgent: Agent = {
      ...agent,
      ...updates,
      id: agentId, // Ensure ID doesn't change
      updatedAt: new Date().toISOString()
    };

    this.agents.set(agentId, updatedAgent);
    return updatedAgent;
  }

  public async deleteAgent(agentId: string): Promise<boolean> {
    const deleted = this.agents.delete(agentId);
    this.executions.delete(agentId);
    return deleted;
  }

  // Agent Execution
  public async executeAgent(agentId: string, input?: any): Promise<AgentExecution | null> {
    const agent = this.agents.get(agentId);
    if (!agent) return null;

    try {
      const execution = await this.engine.executeAgent(agent, input);
      
      // Store execution
      const agentExecutions = this.executions.get(agentId) || [];
      agentExecutions.push(execution);
      this.executions.set(agentId, agentExecutions);

      // Update agent metrics
      await this.updateAgentMetrics(agentId, execution);

      return execution;
    } catch (error) {
      console.error('Failed to execute agent:', error);
      return null;
    }
  }

  public async getAgentExecutions(agentId: string): Promise<AgentExecution[]> {
    return this.executions.get(agentId) || [];
  }

  public async getExecution(executionId: string): Promise<AgentExecution | null> {
    for (const executions of Array.from(this.executions.values())) {
      const execution = executions.find((e: AgentExecution) => e.id === executionId);
      if (execution) return execution;
    }
    return null;
  }

  // Agent Status Management
  public async activateAgent(agentId: string): Promise<boolean> {
    const agent = this.agents.get(agentId);
    if (!agent) return false;

    agent.status = 'active';
    agent.isActive = true;
    agent.updatedAt = new Date().toISOString();
    
    this.agents.set(agentId, agent);
    return true;
  }

  public async pauseAgent(agentId: string): Promise<boolean> {
    const agent = this.agents.get(agentId);
    if (!agent) return false;

    agent.status = 'paused';
    agent.isActive = false;
    agent.updatedAt = new Date().toISOString();
    
    this.agents.set(agentId, agent);
    return true;
  }

  public async stopAgent(agentId: string): Promise<boolean> {
    const agent = this.agents.get(agentId);
    if (!agent) return false;

    agent.status = 'draft';
    agent.isActive = false;
    agent.updatedAt = new Date().toISOString();
    
    this.agents.set(agentId, agent);
    return true;
  }

  // Agent Templates
  public async getAgentTemplates(): Promise<AgentTemplate[]> {
    return [
      {
        id: 'web-scraper-template',
        name: 'Web Scraper',
        description: 'Extract data from websites using CSS selectors',
        type: 'web-scraper',
        category: 'Data Extraction',
        configuration: {
          targetUrl: 'https://example.com',
          selectors: {
            title: 'h1',
            content: '.content',
            links: 'a[href]'
          },
          waitTime: 2000,
          retryAttempts: 3
        },
        capabilities: [
          {
            id: 'web-scraping',
            name: 'Web Scraping',
            description: 'Extract data from web pages',
            type: 'input',
            supportedFormats: ['html', 'json']
          }
        ],
        tags: ['web', 'scraping', 'data'],
        difficulty: 'beginner',
        estimatedTime: 15
      },
      {
        id: 'data-processor-template',
        name: 'Data Processor',
        description: 'Transform and validate data',
        type: 'data-processor',
        category: 'Data Processing',
        configuration: {
          inputFormat: 'json',
          outputFormat: 'json',
          transformations: [
            {
              id: 'format-dates',
              type: 'map',
              field: 'date',
              operation: 'format',
              parameters: { format: 'YYYY-MM-DD' }
            }
          ],
          validationRules: [
            {
              field: 'email',
              type: 'email',
              message: 'Invalid email format'
            }
          ]
        },
        capabilities: [
          {
            id: 'data-transformation',
            name: 'Data Transformation',
            description: 'Transform data using various operations',
            type: 'processing',
            supportedFormats: ['json', 'csv', 'xml']
          }
        ],
        tags: ['data', 'processing', 'transformation'],
        difficulty: 'intermediate',
        estimatedTime: 20
      },
      {
        id: 'api-integration-template',
        name: 'API Integration',
        description: 'Integrate with external APIs',
        type: 'api-integration',
        category: 'Integration',
        configuration: {
          apiEndpoint: 'https://api.example.com/data',
          apiMethod: 'GET',
          apiHeaders: {
            'Content-Type': 'application/json'
          },
          authentication: {
            type: 'bearer',
            credentials: {
              token: 'your-api-token'
            }
          }
        },
        capabilities: [
          {
            id: 'api-calls',
            name: 'API Calls',
            description: 'Make HTTP requests to external APIs',
            type: 'integration',
            supportedFormats: ['json', 'xml']
          }
        ],
        tags: ['api', 'integration', 'http'],
        difficulty: 'intermediate',
        estimatedTime: 25
      },
      {
        id: 'workflow-automation-template',
        name: 'Workflow Automation',
        description: 'Automate complex workflows with multiple steps',
        type: 'workflow-automation',
        category: 'Automation',
        configuration: {
          steps: [
            {
              id: 'step1',
              name: 'Fetch Data',
              type: 'api-call',
              configuration: {
                endpoint: 'https://api.example.com/data'
              }
            },
            {
              id: 'step2',
              name: 'Process Data',
              type: 'process',
              configuration: {
                operation: 'transform'
              }
            },
            {
              id: 'step3',
              name: 'Save Results',
              type: 'api-call',
              configuration: {
                endpoint: 'https://api.example.com/save',
                method: 'POST'
              }
            }
          ]
        },
        capabilities: [
          {
            id: 'workflow-execution',
            name: 'Workflow Execution',
            description: 'Execute multi-step workflows',
            type: 'processing',
            supportedFormats: ['json']
          }
        ],
        tags: ['workflow', 'automation', 'multi-step'],
        difficulty: 'advanced',
        estimatedTime: 45
      },
      {
        id: 'redfin-real-estate-scraper',
        name: 'Redfin Real Estate Scraper',
        description: 'Advanced real estate data extraction from Redfin.com with stealth capabilities',
        type: 'web-scraper',
        category: 'Real Estate',
        configuration: {
          targetUrl: 'https://www.redfin.com',
          selectors: {
            propertyTitle: '[data-testid="property-title"]',
            price: '[data-testid="property-price"]',
            address: '[data-testid="property-address"]',
            beds: '[data-testid="property-beds"]',
            baths: '[data-testid="property-baths"]',
            sqft: '[data-testid="property-sqft"]',
            lotSize: '[data-testid="property-lot-size"]',
            yearBuilt: '[data-testid="property-year-built"]',
            propertyType: '[data-testid="property-type"]',
            daysOnMarket: '[data-testid="property-days-on-market"]',
            description: '[data-testid="property-description"]',
            images: '[data-testid="property-image"] img',
            agentInfo: '[data-testid="agent-info"]',
            schoolInfo: '[data-testid="school-info"]',
            neighborhoodInfo: '[data-testid="neighborhood-info"]'
          },
          waitTime: 3000,
          retryAttempts: 5,
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
          },
          stealth: {
            enabled: true,
            randomizeUserAgent: true,
            proxyRotation: true,
            captchaSolver: true,
            fingerprinting: false
          }
        },
        capabilities: [
          {
            id: 'real-estate-scraping',
            name: 'Real Estate Data Extraction',
            description: 'Extract comprehensive real estate data from Redfin',
            type: 'input',
            supportedFormats: ['json', 'csv', 'xml']
          },
          {
            id: 'stealth-scraping',
            name: 'Stealth Web Scraping',
            description: 'Advanced anti-detection scraping capabilities',
            type: 'processing',
            supportedFormats: ['html', 'json']
          }
        ],
        tags: ['real-estate', 'redfin', 'scraping', 'stealth', 'data-extraction'],
        difficulty: 'intermediate',
        estimatedTime: 30
      },
      {
        id: 'zillow-real-estate-scraper',
        name: 'Zillow Real Estate Scraper',
        description: 'Comprehensive Zillow.com scraper with advanced data processing',
        type: 'web-scraper',
        category: 'Real Estate',
        configuration: {
          targetUrl: 'https://www.zillow.com',
          selectors: {
            propertyTitle: '[data-testid="property-title"]',
            price: '[data-testid="property-price"]',
            address: '[data-testid="property-address"]',
            beds: '[data-testid="property-beds"]',
            baths: '[data-testid="property-baths"]',
            sqft: '[data-testid="property-sqft"]',
            lotSize: '[data-testid="property-lot-size"]',
            yearBuilt: '[data-testid="property-year-built"]',
            propertyType: '[data-testid="property-type"]',
            daysOnMarket: '[data-testid="property-days-on-market"]',
            description: '[data-testid="property-description"]',
            images: '[data-testid="property-image"] img',
            agentInfo: '[data-testid="agent-info"]',
            schoolInfo: '[data-testid="school-info"]',
            neighborhoodInfo: '[data-testid="neighborhood-info"]',
            zestimate: '[data-testid="zestimate"]',
            priceHistory: '[data-testid="price-history"]',
            taxHistory: '[data-testid="tax-history"]'
          },
          waitTime: 4000,
          retryAttempts: 5,
          userAgent: 'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive',
            'Upgrade-Insecure-Requests': '1'
          },
          stealth: {
            enabled: true,
            randomizeUserAgent: true,
            proxyRotation: true,
            captchaSolver: true,
            fingerprinting: false
          }
        },
        capabilities: [
          {
            id: 'zillow-scraping',
            name: 'Zillow Data Extraction',
            description: 'Extract comprehensive real estate data from Zillow',
            type: 'input',
            supportedFormats: ['json', 'csv', 'xml']
          },
          {
            id: 'market-analysis',
            name: 'Market Analysis',
            description: 'Analyze market trends and property values',
            type: 'processing',
            supportedFormats: ['json', 'csv']
          }
        ],
        tags: ['real-estate', 'zillow', 'scraping', 'market-analysis', 'data-extraction'],
        difficulty: 'intermediate',
        estimatedTime: 35
      },
      {
        id: 'ecommerce-product-scraper',
        name: 'E-commerce Product Scraper',
        description: 'Universal e-commerce scraper for Amazon, eBay, Shopify stores',
        type: 'web-scraper',
        category: 'E-commerce',
        configuration: {
          targetUrl: 'https://example-store.com',
          selectors: {
            productTitle: 'h1[data-testid="product-title"], .product-title, h1',
            price: '[data-testid="price"], .price, .current-price',
            originalPrice: '[data-testid="original-price"], .original-price, .was-price',
            discount: '[data-testid="discount"], .discount, .savings',
            rating: '[data-testid="rating"], .rating, .stars',
            reviewCount: '[data-testid="review-count"], .review-count, .reviews',
            availability: '[data-testid="availability"], .availability, .stock',
            description: '[data-testid="description"], .description, .product-description',
            images: '[data-testid="product-image"] img, .product-image img, .gallery img',
            specifications: '[data-testid="specifications"], .specifications, .specs',
            seller: '[data-testid="seller"], .seller, .vendor',
            shipping: '[data-testid="shipping"], .shipping, .delivery',
            category: '[data-testid="category"], .breadcrumb, .category',
            sku: '[data-testid="sku"], .sku, .product-code',
            brand: '[data-testid="brand"], .brand, .manufacturer'
          },
          waitTime: 2000,
          retryAttempts: 3,
          userAgent: 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
          stealth: {
            enabled: true,
            randomizeUserAgent: true,
            proxyRotation: true,
            captchaSolver: false,
            fingerprinting: false
          }
        },
        capabilities: [
          {
            id: 'product-scraping',
            name: 'Product Data Extraction',
            description: 'Extract comprehensive product data from e-commerce sites',
            type: 'input',
            supportedFormats: ['json', 'csv', 'xml']
          },
          {
            id: 'price-monitoring',
            name: 'Price Monitoring',
            description: 'Monitor price changes and track discounts',
            type: 'processing',
            supportedFormats: ['json', 'csv']
          }
        ],
        tags: ['e-commerce', 'products', 'scraping', 'price-monitoring', 'amazon', 'ebay'],
        difficulty: 'beginner',
        estimatedTime: 20
      },
      {
        id: 'social-media-scraper',
        name: 'Social Media Scraper',
        description: 'Advanced social media data extraction with sentiment analysis',
        type: 'web-scraper',
        category: 'Social Media',
        configuration: {
          targetUrl: 'https://example-social-platform.com',
          selectors: {
            postContent: '[data-testid="post-content"], .post-content, .tweet-text',
            author: '[data-testid="author"], .author, .username',
            timestamp: '[data-testid="timestamp"], .timestamp, .time',
            likes: '[data-testid="likes"], .likes, .favorites',
            shares: '[data-testid="shares"], .shares, .retweets',
            comments: '[data-testid="comments"], .comments, .replies',
            hashtags: '[data-testid="hashtags"], .hashtags, .tags',
            mentions: '[data-testid="mentions"], .mentions, .usernames',
            media: '[data-testid="media"] img, .media img, .attachment img',
            location: '[data-testid="location"], .location, .place',
            verified: '[data-testid="verified"], .verified, .checkmark'
          },
          waitTime: 3000,
          retryAttempts: 5,
          userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 16_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/16.0 Mobile/15E148 Safari/604.1',
          headers: {
            'Accept': 'text/html,application/xhtml+xml,application/xml;q=0.9,image/webp,*/*;q=0.8',
            'Accept-Language': 'en-US,en;q=0.5',
            'Accept-Encoding': 'gzip, deflate, br',
            'DNT': '1',
            'Connection': 'keep-alive'
          },
          stealth: {
            enabled: true,
            randomizeUserAgent: true,
            proxyRotation: true,
            captchaSolver: true,
            fingerprinting: true
          }
        },
        capabilities: [
          {
            id: 'social-scraping',
            name: 'Social Media Extraction',
            description: 'Extract posts, comments, and engagement data',
            type: 'input',
            supportedFormats: ['json', 'csv', 'xml']
          },
          {
            id: 'sentiment-analysis',
            name: 'Sentiment Analysis',
            description: 'Analyze sentiment and engagement patterns',
            type: 'processing',
            supportedFormats: ['json', 'csv']
          }
        ],
        tags: ['social-media', 'scraping', 'sentiment-analysis', 'engagement', 'twitter', 'instagram'],
        difficulty: 'advanced',
        estimatedTime: 40
      }
    ];
  }

  public async createAgentFromTemplate(templateId: string, customizations?: Partial<Agent>): Promise<Agent | null> {
    const templates = await this.getAgentTemplates();
    const template = templates.find(t => t.id === templateId);
    
    if (!template) return null;

    const agent: Agent = {
      id: this.generateAgentId(),
      name: customizations?.name || template.name,
      description: customizations?.description || template.description,
      type: template.type,
      status: 'draft',
      configuration: { ...template.configuration, ...customizations?.configuration },
      capabilities: template.capabilities,
      metrics: {
        totalRuns: 0,
        successfulRuns: 0,
        failedRuns: 0,
        averageExecutionTime: 0,
        successRate: 0,
        dataProcessed: 0,
        errors: []
      },
      workflow: customizations?.workflow || [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      version: '1.0.0',
      tags: customizations?.tags || template.tags,
      isActive: false
    };

    this.agents.set(agent.id, agent);
    this.executions.set(agent.id, []);
    
    return agent;
  }

  // Analytics
  public async getAgentAnalytics(agentId: string, period: 'hour' | 'day' | 'week' | 'month' | 'year' = 'day'): Promise<AgentAnalytics | null> {
    const executions = this.executions.get(agentId) || [];
    if (executions.length === 0) return null;

    // Group executions by time period
    const groupedData = this.groupExecutionsByPeriod(executions, period);
    
    const totalRuns = executions.length;
    const successfulRuns = executions.filter(e => e.status === 'completed').length;
    const failedRuns = executions.filter(e => e.status === 'failed').length;
    const averageExecutionTime = executions.reduce((sum, e) => sum + (e.duration || 0), 0) / totalRuns;
    const totalDataProcessed = executions.reduce((sum, e) => sum + (e.metrics?.dataProcessed || 0), 0);

    return {
      agentId,
      period,
      data: groupedData,
      summary: {
        totalRuns,
        successRate: (successfulRuns / totalRuns) * 100,
        averageExecutionTime,
        totalDataProcessed,
        topErrors: this.getTopErrors(executions)
      }
    };
  }

  // Helper Methods
  private generateAgentId(): string {
    return `agent_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
  }

  private async updateAgentMetrics(agentId: string, execution: AgentExecution): Promise<void> {
    const agent = this.agents.get(agentId);
    if (!agent) return;

    const executions = this.executions.get(agentId) || [];
    const totalRuns = executions.length;
    const successfulRuns = executions.filter(e => e.status === 'completed').length;
    const failedRuns = executions.filter(e => e.status === 'failed').length;
    const averageExecutionTime = executions.reduce((sum, e) => sum + (e.duration || 0), 0) / totalRuns;

    agent.metrics = {
      ...agent.metrics,
      totalRuns,
      successfulRuns,
      failedRuns,
      averageExecutionTime,
      successRate: (successfulRuns / totalRuns) * 100,
      dataProcessed: executions.reduce((sum, e) => sum + (e.metrics?.dataProcessed || 0), 0),
      lastExecutionTime: execution.endTime ? new Date(execution.endTime).getTime() : undefined,
      errors: executions.flatMap(e => e.errors)
    };

    this.agents.set(agentId, agent);
  }

  private groupExecutionsByPeriod(executions: AgentExecution[], period: string): any[] {
    // Simplified grouping - in real implementation, use proper date grouping
    return executions.map(execution => ({
      timestamp: execution.startTime,
      runs: 1,
      successes: execution.status === 'completed' ? 1 : 0,
      failures: execution.status === 'failed' ? 1 : 0,
      averageTime: execution.duration || 0,
      dataProcessed: execution.metrics?.dataProcessed || 0
    }));
  }

  private getTopErrors(executions: AgentExecution[]): string[] {
    const errorCounts: Record<string, number> = {};
    
    executions.forEach((execution: AgentExecution) => {
      execution.errors.forEach((error: any) => {
        errorCounts[error.type] = (errorCounts[error.type] || 0) + 1;
      });
    });

    const sortedErrors = [];
    for (const type in errorCounts) {
      sortedErrors.push({ type, count: errorCounts[type] });
    }
    return sortedErrors
      .sort((a, b) => b.count - a.count)
      .slice(0, 5)
      .map(item => item.type);
  }

  private initializeDefaultAgents(): void {
    // Create some default agents with real configurations
    const defaultAgents: Partial<Agent>[] = [
      {
        name: 'Real Web Scraper',
        description: 'Scrapes real data from websites using Puppeteer',
        type: 'web-scraper',
        configuration: {
          targetUrl: 'https://httpbin.org/html',
          selectors: {
            title: 'h1',
            content: 'p',
            links: 'a'
          },
          waitTime: 2000,
          retryAttempts: 3,
          stealth: {
            enabled: true,
            randomizeUserAgent: true,
            proxyRotation: false,
            captchaSolver: false,
            fingerprinting: false
          }
        },
        tags: ['real-scraping', 'puppeteer', 'web']
      },
      {
        name: 'Real API Client',
        description: 'Makes real HTTP requests to APIs',
        type: 'api-integration',
        configuration: {
          apiEndpoint: 'https://jsonplaceholder.typicode.com/posts/1',
          apiMethod: 'GET',
          apiHeaders: {
            'Content-Type': 'application/json'
          },
          timeout: 10000,
          retryAttempts: 3
        },
        tags: ['api', 'http', 'real-requests']
      },
      {
        name: 'Real Data Processor',
        description: 'Processes and transforms real data',
        type: 'data-processor',
        configuration: {
          inputFormat: 'json',
          outputFormat: 'json',
          transformations: [
            {
              id: 'format-title',
              type: 'map',
              field: 'title',
              operation: 'uppercase'
            },
            {
              id: 'add-timestamp',
              type: 'map',
              field: 'processedAt',
              operation: 'format',
              parameters: { format: 'YYYY-MM-DD HH:mm:ss' }
            }
          ],
          validationRules: [
            {
              field: 'title',
              type: 'required',
              message: 'Title is required'
            }
          ]
        },
        tags: ['data-processing', 'transformation', 'validation']
      }
    ];

    defaultAgents.forEach(agentData => {
      this.createAgent(agentData);
    });
  }
}
