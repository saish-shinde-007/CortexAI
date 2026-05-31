import { Agent } from '../types/Agent';
import { AgentExecution, AgentError } from '../types/Agent';

export class ProductionMonitoringService {
  private static instance: ProductionMonitoringService;
  private metrics: Map<string, any> = new Map();
  private alerts: any[] = [];
  private healthChecks: Map<string, any> = new Map();

  private constructor() {
    this.initializeHealthChecks();
  }

  public static getInstance(): ProductionMonitoringService {
    if (!ProductionMonitoringService.instance) {
      ProductionMonitoringService.instance = new ProductionMonitoringService();
    }
    return ProductionMonitoringService.instance;
  }

  public async monitorSystem(agent: Agent, execution: AgentExecution): Promise<any> {
    try {
      const checks = await this.performHealthChecks();
      const metrics = await this.collectMetrics();
      const alerts = await this.checkAlerts(agent, execution);

      return {
        timestamp: new Date().toISOString(),
        systemHealth: this.calculateSystemHealth(checks),
        checks,
        metrics,
        alerts,
        recommendations: this.generateRecommendations(checks, metrics)
      };
    } catch (error) {
      throw new Error(`Monitoring failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async performHealthChecks(): Promise<any[]> {
    const checks = [];

    // System Health Check
    checks.push({
      name: 'System Health',
      status: 'healthy',
      value: await this.getSystemHealth(),
      threshold: 80,
      message: 'System is running normally'
    });

    // Memory Usage Check
    const memoryUsage = await this.getMemoryUsage();
    checks.push({
      name: 'Memory Usage',
      status: memoryUsage > 90 ? 'critical' : memoryUsage > 80 ? 'warning' : 'healthy',
      value: memoryUsage,
      threshold: 80,
      message: `Memory usage: ${memoryUsage}%`
    });

    // CPU Usage Check
    const cpuUsage = await this.getCPUUsage();
    checks.push({
      name: 'CPU Usage',
      status: cpuUsage > 90 ? 'critical' : cpuUsage > 80 ? 'warning' : 'healthy',
      value: cpuUsage,
      threshold: 80,
      message: `CPU usage: ${cpuUsage}%`
    });

    // Disk Space Check
    const diskUsage = await this.getDiskUsage();
    checks.push({
      name: 'Disk Space',
      status: diskUsage > 95 ? 'critical' : diskUsage > 85 ? 'warning' : 'healthy',
      value: diskUsage,
      threshold: 85,
      message: `Disk usage: ${diskUsage}%`
    });

    // Network Connectivity Check
    const networkStatus = await this.checkNetworkConnectivity();
    checks.push({
      name: 'Network Connectivity',
      status: networkStatus ? 'healthy' : 'critical',
      value: networkStatus ? 100 : 0,
      threshold: 50,
      message: networkStatus ? 'Network is accessible' : 'Network connectivity issues'
    });

    // Database Connectivity Check
    const dbStatus = await this.checkDatabaseConnectivity();
    checks.push({
      name: 'Database Connectivity',
      status: dbStatus ? 'healthy' : 'critical',
      value: dbStatus ? 100 : 0,
      threshold: 50,
      message: dbStatus ? 'Database is accessible' : 'Database connectivity issues'
    });

    return checks;
  }

  private async collectMetrics(): Promise<any> {
    const now = Date.now();
    
    return {
      timestamp: now,
      system: {
        uptime: this.getSystemUptime(),
        memory: await this.getMemoryUsage(),
        cpu: await this.getCPUUsage(),
        disk: await this.getDiskUsage()
      },
      agents: {
        total: this.getTotalAgents(),
        active: this.getActiveAgents(),
        running: this.getRunningAgents(),
        failed: this.getFailedAgents()
      },
      executions: {
        total: this.getTotalExecutions(),
        successful: this.getSuccessfulExecutions(),
        failed: this.getFailedExecutions(),
        averageDuration: this.getAverageExecutionDuration()
      },
      performance: {
        responseTime: this.getAverageResponseTime(),
        throughput: this.getThroughput(),
        errorRate: this.getErrorRate()
      }
    };
  }

  private async checkAlerts(agent: Agent, execution: AgentExecution): Promise<any[]> {
    const alerts = [];

    // Check for execution failures
    if (execution.status === 'failed') {
      alerts.push({
        type: 'execution_failure',
        severity: 'high',
        message: `Agent ${agent.name} execution failed`,
        agentId: agent.id,
        executionId: execution.id,
        timestamp: new Date().toISOString()
      });
    }

    // Check for high error rate
    const errorRate = this.getErrorRate();
    if (errorRate > 10) {
      alerts.push({
        type: 'high_error_rate',
        severity: 'medium',
        message: `High error rate detected: ${errorRate}%`,
        value: errorRate,
        threshold: 10,
        timestamp: new Date().toISOString()
      });
    }

    // Check for memory usage
    const memoryUsage = await this.getMemoryUsage();
    if (memoryUsage > 90) {
      alerts.push({
        type: 'high_memory_usage',
        severity: 'high',
        message: `High memory usage: ${memoryUsage}%`,
        value: memoryUsage,
        threshold: 90,
        timestamp: new Date().toISOString()
      });
    }

    // Check for slow executions
    if (execution.duration && execution.duration > 30000) { // 30 seconds
      alerts.push({
        type: 'slow_execution',
        severity: 'medium',
        message: `Slow execution detected: ${(execution.duration / 1000).toFixed(2)}s`,
        agentId: agent.id,
        executionId: execution.id,
        duration: execution.duration,
        timestamp: new Date().toISOString()
      });
    }

    return alerts;
  }

  private calculateSystemHealth(checks: any[]): string {
    const criticalCount = checks.filter(c => c.status === 'critical').length;
    const warningCount = checks.filter(c => c.status === 'warning').length;
    
    if (criticalCount > 0) return 'critical';
    if (warningCount > 2) return 'warning';
    return 'healthy';
  }

  private generateRecommendations(checks: any[], metrics: any): string[] {
    const recommendations = [];

    // Memory recommendations
    const memoryCheck = checks.find(c => c.name === 'Memory Usage');
    if (memoryCheck && memoryCheck.value > 80) {
      recommendations.push('Consider increasing memory allocation or optimizing memory usage');
    }

    // CPU recommendations
    const cpuCheck = checks.find(c => c.name === 'CPU Usage');
    if (cpuCheck && cpuCheck.value > 80) {
      recommendations.push('Consider scaling up CPU resources or optimizing agent performance');
    }

    // Disk recommendations
    const diskCheck = checks.find(c => c.name === 'Disk Space');
    if (diskCheck && diskCheck.value > 85) {
      recommendations.push('Consider cleaning up old logs and data or increasing disk space');
    }

    // Error rate recommendations
    if (metrics.performance && metrics.performance.errorRate > 5) {
      recommendations.push('Investigate and fix recurring errors to improve system reliability');
    }

    // Performance recommendations
    if (metrics.performance && metrics.performance.averageDuration > 10000) {
      recommendations.push('Consider optimizing agent workflows to reduce execution time');
    }

    return recommendations;
  }

  // Health check implementations
  private async getSystemHealth(): Promise<number> {
    // Simulate system health check
    return Math.floor(Math.random() * 20) + 80; // 80-100%
  }

  private async getMemoryUsage(): Promise<number> {
    // In a real implementation, this would check actual memory usage
    if ((performance as any).memory) {
      const memory = (performance as any).memory;
      return Math.round((memory.usedJSHeapSize / memory.totalJSHeapSize) * 100);
    }
    return Math.floor(Math.random() * 30) + 50; // 50-80%
  }

  private async getCPUUsage(): Promise<number> {
    // In a real implementation, this would check actual CPU usage
    return Math.floor(Math.random() * 40) + 30; // 30-70%
  }

  private async getDiskUsage(): Promise<number> {
    // In a real implementation, this would check actual disk usage
    return Math.floor(Math.random() * 20) + 60; // 60-80%
  }

  private async checkNetworkConnectivity(): Promise<boolean> {
    try {
      // Test network connectivity
      const response = await fetch('https://httpbin.org/get', { 
        method: 'GET',
        mode: 'no-cors',
        cache: 'no-cache'
      });
      return true;
    } catch (error) {
      return false;
    }
  }

  private async checkDatabaseConnectivity(): Promise<boolean> {
    // In a real implementation, this would test database connection
    return true; // Simulate successful connection
  }

  // Metric collection methods
  private getSystemUptime(): number {
    return performance.now();
  }

  private getTotalAgents(): number {
    // This would be injected from the agent service
    return 0;
  }

  private getActiveAgents(): number {
    return 0;
  }

  private getRunningAgents(): number {
    return 0;
  }

  private getFailedAgents(): number {
    return 0;
  }

  private getTotalExecutions(): number {
    return 0;
  }

  private getSuccessfulExecutions(): number {
    return 0;
  }

  private getFailedExecutions(): number {
    return 0;
  }

  private getAverageExecutionDuration(): number {
    return 0;
  }

  private getAverageResponseTime(): number {
    return 0;
  }

  private getThroughput(): number {
    return 0;
  }

  private getErrorRate(): number {
    return Math.floor(Math.random() * 10); // 0-10%
  }

  private initializeHealthChecks(): void {
    // Initialize health check configurations
    this.healthChecks.set('memory', { threshold: 80, critical: 90 });
    this.healthChecks.set('cpu', { threshold: 80, critical: 90 });
    this.healthChecks.set('disk', { threshold: 85, critical: 95 });
    this.healthChecks.set('network', { threshold: 50, critical: 0 });
    this.healthChecks.set('database', { threshold: 50, critical: 0 });
  }

  // Alert management
  public addAlert(alert: any): void {
    this.alerts.push({
      ...alert,
      id: `alert_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
      timestamp: new Date().toISOString()
    });
  }

  public getAlerts(): any[] {
    return this.alerts;
  }

  public clearAlerts(): void {
    this.alerts = [];
  }

  // Metrics management
  public recordMetric(key: string, value: any): void {
    this.metrics.set(key, {
      value,
      timestamp: Date.now()
    });
  }

  public getMetric(key: string): any {
    return this.metrics.get(key);
  }

  public getAllMetrics(): Map<string, any> {
    return this.metrics;
  }
}
