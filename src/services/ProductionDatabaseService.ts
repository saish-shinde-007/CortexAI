import { Agent } from '../types/Agent';
import { AgentExecution, AgentTemplate } from '../types/Agent';

export class ProductionDatabaseService {
  private static instance: ProductionDatabaseService;
  private db: IDBDatabase | null = null;
  private isInitialized = false;

  private constructor() {}

  public static getInstance(): ProductionDatabaseService {
    if (!ProductionDatabaseService.instance) {
      ProductionDatabaseService.instance = new ProductionDatabaseService();
    }
    return ProductionDatabaseService.instance;
  }

  public async initialize(): Promise<void> {
    if (this.isInitialized) return;

    try {
      this.db = await this.openDatabase();
      this.isInitialized = true;
    } catch (error) {
      console.warn('IndexedDB not available, using localStorage fallback');
      this.isInitialized = true;
    }
  }

  private async openDatabase(): Promise<IDBDatabase> {
    return new Promise((resolve, reject) => {
      const request = indexedDB.open('CortexAI', 1);

      request.onerror = () => reject(request.error);
      request.onsuccess = () => resolve(request.result);

      request.onupgradeneeded = (event) => {
        const db = (event.target as IDBOpenDBRequest).result;

        // Create agents store
        if (!db.objectStoreNames.contains('agents')) {
          const agentsStore = db.createObjectStore('agents', { keyPath: 'id' });
          agentsStore.createIndex('name', 'name', { unique: false });
          agentsStore.createIndex('type', 'type', { unique: false });
          agentsStore.createIndex('status', 'status', { unique: false });
          agentsStore.createIndex('createdAt', 'createdAt', { unique: false });
        }

        // Create executions store
        if (!db.objectStoreNames.contains('executions')) {
          const executionsStore = db.createObjectStore('executions', { keyPath: 'id' });
          executionsStore.createIndex('agentId', 'agentId', { unique: false });
          executionsStore.createIndex('status', 'status', { unique: false });
          executionsStore.createIndex('startTime', 'startTime', { unique: false });
        }

        // Create templates store
        if (!db.objectStoreNames.contains('templates')) {
          const templatesStore = db.createObjectStore('templates', { keyPath: 'id' });
          templatesStore.createIndex('type', 'type', { unique: false });
          templatesStore.createIndex('category', 'category', { unique: false });
        }

        // Create analytics store
        if (!db.objectStoreNames.contains('analytics')) {
          const analyticsStore = db.createObjectStore('analytics', { keyPath: 'id' });
          analyticsStore.createIndex('agentId', 'agentId', { unique: false });
          analyticsStore.createIndex('timestamp', 'timestamp', { unique: false });
        }
      };
    });
  }

  // Agent CRUD operations
  public async saveAgent(agent: Agent): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.saveToIndexedDB('agents', agent);
    } else {
      this.saveToLocalStorage('agents', agent);
    }
  }

  public async getAgent(id: string): Promise<Agent | null> {
    await this.initialize();
    
    if (this.db) {
      return await this.getFromIndexedDB('agents', id);
    } else {
      return this.getFromLocalStorage('agents', id);
    }
  }

  public async getAllAgents(): Promise<Agent[]> {
    await this.initialize();
    
    if (this.db) {
      return await this.getAllFromIndexedDB('agents');
    } else {
      return this.getAllFromLocalStorage('agents');
    }
  }

  public async updateAgent(agent: Agent): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.updateInIndexedDB('agents', agent);
    } else {
      this.updateInLocalStorage('agents', agent);
    }
  }

  public async deleteAgent(id: string): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.deleteFromIndexedDB('agents', id);
    } else {
      this.deleteFromLocalStorage('agents', id);
    }
  }

  // Execution CRUD operations
  public async saveExecution(execution: AgentExecution): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.saveToIndexedDB('executions', execution);
    } else {
      this.saveToLocalStorage('executions', execution);
    }
  }

  public async getExecution(id: string): Promise<AgentExecution | null> {
    await this.initialize();
    
    if (this.db) {
      return await this.getFromIndexedDB('executions', id);
    } else {
      return this.getFromLocalStorage('executions', id);
    }
  }

  public async getAgentExecutions(agentId: string): Promise<AgentExecution[]> {
    await this.initialize();
    
    if (this.db) {
      return await this.getByIndexFromIndexedDB('executions', 'agentId', agentId);
    } else {
      return this.getByIndexFromLocalStorage('executions', 'agentId', agentId);
    }
  }

  public async getAllExecutions(): Promise<AgentExecution[]> {
    await this.initialize();
    
    if (this.db) {
      return await this.getAllFromIndexedDB('executions');
    } else {
      return this.getAllFromLocalStorage('executions');
    }
  }

  // Template operations
  public async saveTemplate(template: AgentTemplate): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.saveToIndexedDB('templates', template);
    } else {
      this.saveToLocalStorage('templates', template);
    }
  }

  public async getAllTemplates(): Promise<AgentTemplate[]> {
    await this.initialize();
    
    if (this.db) {
      return await this.getAllFromIndexedDB('templates');
    } else {
      return this.getAllFromLocalStorage('templates');
    }
  }

  // Analytics operations
  public async saveAnalytics(analytics: any): Promise<void> {
    await this.initialize();
    
    if (this.db) {
      await this.saveToIndexedDB('analytics', analytics);
    } else {
      this.saveToLocalStorage('analytics', analytics);
    }
  }

  public async getAnalytics(agentId: string, period: string): Promise<any[]> {
    await this.initialize();
    
    if (this.db) {
      return await this.getByIndexFromIndexedDB('analytics', 'agentId', agentId);
    } else {
      return this.getByIndexFromLocalStorage('analytics', 'agentId', agentId);
    }
  }

  // IndexedDB operations
  private async saveToIndexedDB(storeName: string, data: any): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.put(data);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  private async getFromIndexedDB(storeName: string, id: string): Promise<any> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.get(id);

      request.onsuccess = () => resolve(request.result || null);
      request.onerror = () => reject(request.error);
    });
  }

  private async getAllFromIndexedDB(storeName: string): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const request = store.getAll();

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  private async getByIndexFromIndexedDB(storeName: string, indexName: string, value: any): Promise<any[]> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readonly');
      const store = transaction.objectStore(storeName);
      const index = store.index(indexName);
      const request = index.getAll(value);

      request.onsuccess = () => resolve(request.result || []);
      request.onerror = () => reject(request.error);
    });
  }

  private async updateInIndexedDB(storeName: string, data: any): Promise<void> {
    return this.saveToIndexedDB(storeName, data);
  }

  private async deleteFromIndexedDB(storeName: string, id: string): Promise<void> {
    return new Promise((resolve, reject) => {
      const transaction = this.db!.transaction([storeName], 'readwrite');
      const store = transaction.objectStore(storeName);
      const request = store.delete(id);

      request.onsuccess = () => resolve();
      request.onerror = () => reject(request.error);
    });
  }

  // localStorage operations (fallback)
  private saveToLocalStorage(storeName: string, data: any): void {
    const key = `cortex_${storeName}`;
    const existing = this.getAllFromLocalStorage(storeName);
    const index = existing.findIndex((item: any) => item.id === data.id);
    
    if (index >= 0) {
      existing[index] = data;
    } else {
      existing.push(data);
    }
    
    localStorage.setItem(key, JSON.stringify(existing));
  }

  private getFromLocalStorage(storeName: string, id: string): any {
    const all = this.getAllFromLocalStorage(storeName);
    return all.find((item: any) => item.id === id) || null;
  }

  private getAllFromLocalStorage(storeName: string): any[] {
    const key = `cortex_${storeName}`;
    const data = localStorage.getItem(key);
    return data ? JSON.parse(data) : [];
  }

  private getByIndexFromLocalStorage(storeName: string, indexName: string, value: any): any[] {
    const all = this.getAllFromLocalStorage(storeName);
    return all.filter((item: any) => item[indexName] === value);
  }

  private updateInLocalStorage(storeName: string, data: any): void {
    this.saveToLocalStorage(storeName, data);
  }

  private deleteFromLocalStorage(storeName: string, id: string): void {
    const key = `cortex_${storeName}`;
    const existing = this.getAllFromLocalStorage(storeName);
    const filtered = existing.filter((item: any) => item.id !== id);
    localStorage.setItem(key, JSON.stringify(filtered));
  }

  // Backup and restore
  public async exportData(): Promise<any> {
    await this.initialize();
    
    return {
      agents: await this.getAllAgents(),
      executions: await this.getAllExecutions(),
      templates: await this.getAllTemplates(),
      analytics: await this.getAllFromIndexedDB('analytics'),
      exportDate: new Date().toISOString(),
      version: '1.0.0'
    };
  }

  public async importData(data: any): Promise<void> {
    await this.initialize();
    
    if (data.agents) {
      for (const agent of data.agents) {
        await this.saveAgent(agent);
      }
    }
    
    if (data.executions) {
      for (const execution of data.executions) {
        await this.saveExecution(execution);
      }
    }
    
    if (data.templates) {
      for (const template of data.templates) {
        await this.saveTemplate(template);
      }
    }
  }

  // Cleanup operations
  public async cleanupOldData(daysToKeep: number = 30): Promise<void> {
    await this.initialize();
    
    const cutoffDate = new Date();
    cutoffDate.setDate(cutoffDate.getDate() - daysToKeep);
    
    const executions = await this.getAllExecutions();
    const oldExecutions = executions.filter(exec => 
      new Date(exec.startTime) < cutoffDate
    );
    
    for (const execution of oldExecutions) {
      await this.deleteFromIndexedDB('executions', execution.id);
    }
  }

  // Database statistics
  public async getDatabaseStats(): Promise<any> {
    await this.initialize();
    
    const agents = await this.getAllAgents();
    const executions = await this.getAllExecutions();
    const templates = await this.getAllTemplates();
    
    return {
      agents: {
        total: agents.length,
        active: agents.filter(a => a.status === 'active').length,
        paused: agents.filter(a => a.status === 'paused').length,
        error: agents.filter(a => a.status === 'error').length
      },
      executions: {
        total: executions.length,
        completed: executions.filter(e => e.status === 'completed').length,
        failed: executions.filter(e => e.status === 'failed').length,
        running: executions.filter(e => e.status === 'running').length
      },
      templates: {
        total: templates.length,
        byType: templates.reduce((acc: any, t) => {
          acc[t.type] = (acc[t.type] || 0) + 1;
          return acc;
        }, {})
      },
      storage: {
        used: this.calculateStorageUsage(),
        available: this.getAvailableStorage()
      }
    };
  }

  private calculateStorageUsage(): number {
    let total = 0;
    for (let i = 0; i < localStorage.length; i++) {
      const key = localStorage.key(i);
      if (key && key.startsWith('cortex_')) {
        total += localStorage.getItem(key)?.length || 0;
      }
    }
    return total;
  }

  private getAvailableStorage(): number {
    // Estimate available storage (this is approximate)
    return 5 * 1024 * 1024; // 5MB estimate
  }
}
