import { Agent } from '../types/Agent';
import { AgentExecution, DataTransformation, ValidationRule } from '../types/Agent';

export class RealDataProcessor {
  private static instance: RealDataProcessor;

  private constructor() {}

  public static getInstance(): RealDataProcessor {
    if (!RealDataProcessor.instance) {
      RealDataProcessor.instance = new RealDataProcessor();
    }
    return RealDataProcessor.instance;
  }

  public async processData(agent: Agent, execution: AgentExecution, inputData?: any): Promise<any> {
    const config = agent.configuration;
    let processedData = inputData || {};

    try {
      // Parse input data based on format
      if (typeof processedData === 'string') {
        processedData = this.parseInputData(processedData, config.inputFormat || 'json');
      }

      // Apply transformations
      if (config.transformations && Array.isArray(config.transformations)) {
        for (const transformation of config.transformations) {
          processedData = await this.applyTransformation(processedData, transformation);
        }
      }

      // Validate data
      if (config.validationRules && Array.isArray(config.validationRules)) {
        const validationResult = await this.validateData(processedData, config.validationRules);
        if (!validationResult.isValid) {
          throw new Error(`Data validation failed: ${validationResult.errors.join(', ')}`);
        }
      }

      // Format output
      const outputData = await this.formatOutput(processedData, config.outputFormat || 'json');

      return {
        inputFormat: config.inputFormat || 'json',
        outputFormat: config.outputFormat || 'json',
        processedData: outputData,
        transformations: config.transformations?.length || 0,
        validationRules: config.validationRules?.length || 0,
        timestamp: new Date().toISOString(),
        metadata: {
          inputSize: JSON.stringify(inputData || {}).length,
          outputSize: JSON.stringify(outputData).length,
          processingTime: Date.now()
        }
      };

    } catch (error) {
      throw new Error(`Data processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private parseInputData(data: string, format: string): any {
    switch (format.toLowerCase()) {
      case 'json':
        try {
          return JSON.parse(data);
        } catch (error) {
          throw new Error('Invalid JSON format');
        }
      
      case 'csv':
        return this.parseCSV(data);
      
      case 'xml':
        return this.parseXML(data);
      
      case 'html':
        return this.parseHTML(data);
      
      case 'text':
        return data;
      
      default:
        throw new Error(`Unsupported input format: ${format}`);
    }
  }

  private parseCSV(csvData: string): any[] {
    const lines = csvData.trim().split('\n');
    if (lines.length < 2) return [];

    const headers = lines[0].split(',').map(h => h.trim());
    const rows = [];

    for (let i = 1; i < lines.length; i++) {
      const values = lines[i].split(',').map(v => v.trim());
      const row: any = {};
      
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      
      rows.push(row);
    }

    return rows;
  }

  private parseXML(xmlData: string): any {
    // Simple XML parsing - in production, use a proper XML parser like xml2js
    const result: any = {};
    const tagRegex = /<(\w+)[^>]*>(.*?)<\/\1>/g;
    let match;

    while ((match = tagRegex.exec(xmlData)) !== null) {
      const tagName = match[1];
      const tagValue = match[2].trim();
      
      if (result[tagName]) {
        if (Array.isArray(result[tagName])) {
          result[tagName].push(tagValue);
        } else {
          result[tagName] = [result[tagName], tagValue];
        }
      } else {
        result[tagName] = tagValue;
      }
    }

    return result;
  }

  private parseHTML(htmlData: string): any {
    // Simple HTML parsing - in production, use cheerio or jsdom
    const result: any = {
      title: this.extractFromHTML(htmlData, /<title[^>]*>(.*?)<\/title>/i),
      headings: this.extractFromHTML(htmlData, /<h[1-6][^>]*>(.*?)<\/h[1-6]>/gi),
      links: this.extractFromHTML(htmlData, /<a[^>]*href=["']([^"']*)["'][^>]*>(.*?)<\/a>/gi),
      images: this.extractFromHTML(htmlData, /<img[^>]*src=["']([^"']*)["'][^>]*>/gi),
      text: htmlData.replace(/<[^>]*>/g, '').replace(/\s+/g, ' ').trim()
    };

    return result;
  }

  private extractFromHTML(html: string, regex: RegExp): string[] {
    const matches = [];
    let match;
    
    while ((match = regex.exec(html)) !== null) {
      matches.push(match[1] || match[0]);
    }
    
    return matches;
  }

  private async applyTransformation(data: any, transformation: DataTransformation): Promise<any> {
    const { type, field, operation, parameters } = transformation;

    switch (type) {
      case 'map':
        return this.mapTransformation(data, field, operation, parameters);
      
      case 'filter':
        return this.filterTransformation(data, field, operation, parameters);
      
      case 'reduce':
        return this.reduceTransformation(data, field, operation, parameters);
      
      case 'format':
        return this.formatTransformation(data, field, operation, parameters);
      
      case 'validate':
        return this.validateTransformation(data, field, operation, parameters);
      
      case 'custom':
        return this.customTransformation(data, field, operation, parameters);
      
      default:
        throw new Error(`Unknown transformation type: ${type}`);
    }
  }

  private mapTransformation(data: any, field: string, operation: string, parameters?: any): any {
    if (Array.isArray(data)) {
      return data.map(item => this.transformField(item, field, operation, parameters));
    } else {
      return this.transformField(data, field, operation, parameters);
    }
  }

  private transformField(item: any, field: string, operation: string, parameters?: any): any {
    if (!item || typeof item !== 'object') return item;

    const value = item[field];
    if (value === undefined) return item;

    let transformedValue = value;

    switch (operation) {
      case 'lowercase':
        transformedValue = String(value).toLowerCase();
        break;
      
      case 'uppercase':
        transformedValue = String(value).toUpperCase();
        break;
      
      case 'trim':
        transformedValue = String(value).trim();
        break;
      
      case 'replace':
        if (parameters?.from && parameters?.to) {
          transformedValue = String(value).replace(new RegExp(parameters.from, 'g'), parameters.to);
        }
        break;
      
      case 'format':
        if (parameters?.format) {
          transformedValue = this.formatValue(value, parameters.format);
        }
        break;
      
      case 'extract':
        if (parameters?.pattern) {
          const match = String(value).match(new RegExp(parameters.pattern));
          transformedValue = match ? match[1] || match[0] : value;
        }
        break;
      
      case 'parse':
        if (parameters?.type === 'number') {
          transformedValue = parseFloat(String(value)) || 0;
        } else if (parameters?.type === 'date') {
          transformedValue = new Date(value).toISOString();
        } else if (parameters?.type === 'boolean') {
          transformedValue = Boolean(value);
        }
        break;
      
      default:
        console.warn(`Unknown operation: ${operation}`);
    }

    return { ...item, [field]: transformedValue };
  }

  private filterTransformation(data: any, field: string, operation: string, parameters?: any): any {
    if (!Array.isArray(data)) return data;

    return data.filter(item => {
      const value = item[field];
      
      switch (operation) {
        case 'equals':
          return value === parameters?.value;
        
        case 'not-equals':
          return value !== parameters?.value;
        
        case 'contains':
          return String(value).includes(parameters?.value || '');
        
        case 'starts-with':
          return String(value).startsWith(parameters?.value || '');
        
        case 'ends-with':
          return String(value).endsWith(parameters?.value || '');
        
        case 'greater-than':
          return Number(value) > Number(parameters?.value || 0);
        
        case 'less-than':
          return Number(value) < Number(parameters?.value || 0);
        
        case 'regex':
          return new RegExp(parameters?.pattern || '').test(String(value));
        
        case 'exists':
          return value !== undefined && value !== null && value !== '';
        
        default:
          return true;
      }
    });
  }

  private reduceTransformation(data: any, field: string, operation: string, parameters?: any): any {
    if (!Array.isArray(data)) return data;

    return data.reduce((acc, item) => {
      const value = item[field];
      
      switch (operation) {
        case 'sum':
          return acc + (Number(value) || 0);
        
        case 'count':
          return acc + 1;
        
        case 'max':
          return Math.max(acc, Number(value) || 0);
        
        case 'min':
          return Math.min(acc, Number(value) || Infinity);
        
        case 'concat':
          return acc + (value ? String(value) + (parameters?.separator || '') : '');
        
        default:
          return acc;
      }
    }, parameters?.initialValue || 0);
  }

  private formatTransformation(data: any, field: string, operation: string, parameters?: any): any {
    if (Array.isArray(data)) {
      return data.map(item => this.formatField(item, field, operation, parameters));
    } else {
      return this.formatField(data, field, operation, parameters);
    }
  }

  private formatField(item: any, field: string, operation: string, parameters?: any): any {
    if (!item || typeof item !== 'object') return item;

    const value = item[field];
    if (value === undefined) return item;

    let formattedValue = value;

    switch (operation) {
      case 'currency':
        formattedValue = new Intl.NumberFormat('en-US', {
          style: 'currency',
          currency: parameters?.currency || 'USD'
        }).format(Number(value));
        break;
      
      case 'date':
        formattedValue = new Date(value).toLocaleDateString(
          parameters?.locale || 'en-US',
          parameters?.options || {}
        );
        break;
      
      case 'number':
        formattedValue = new Intl.NumberFormat(
          parameters?.locale || 'en-US',
          parameters?.options || {}
        ).format(Number(value));
        break;
      
      case 'percentage':
        formattedValue = new Intl.NumberFormat('en-US', {
          style: 'percent',
          minimumFractionDigits: parameters?.decimals || 2
        }).format(Number(value) / 100);
        break;
      
      default:
        console.warn(`Unknown format operation: ${operation}`);
    }

    return { ...item, [field]: formattedValue };
  }

  private validateTransformation(data: any, field: string, operation: string, parameters?: any): any {
    // This is handled by the main validation method
    return data;
  }

  private customTransformation(data: any, field: string, operation: string, parameters?: any): any {
    // Implement custom transformation logic here
    console.warn(`Custom transformation not implemented: ${operation}`);
    return data;
  }

  private formatValue(value: any, format: string): string {
    try {
      // Handle different format patterns
      if (format.includes('{') && format.includes('}')) {
        return format.replace(/\{(\w+)\}/g, (match, key) => {
          return value[key] || match;
        });
      }
      
      // Handle date formats
      if (format.includes('YYYY') || format.includes('MM') || format.includes('DD')) {
        const date = new Date(value);
        return format
          .replace('YYYY', date.getFullYear().toString())
          .replace('MM', (date.getMonth() + 1).toString().padStart(2, '0'))
          .replace('DD', date.getDate().toString().padStart(2, '0'))
          .replace('HH', date.getHours().toString().padStart(2, '0'))
          .replace('mm', date.getMinutes().toString().padStart(2, '0'))
          .replace('ss', date.getSeconds().toString().padStart(2, '0'));
      }
      
      return String(value);
    } catch (error) {
      console.warn(`Format error: ${error}`);
      return String(value);
    }
  }

  private async validateData(data: any, rules: ValidationRule[]): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];

    for (const rule of rules) {
      const value = this.getNestedValue(data, rule.field);
      
      switch (rule.type) {
        case 'required':
          if (value === undefined || value === null || value === '') {
            errors.push(rule.message);
          }
          break;
        
        case 'email':
          if (value && !this.isValidEmail(String(value))) {
            errors.push(rule.message);
          }
          break;
        
        case 'url':
          if (value && !this.isValidUrl(String(value))) {
            errors.push(rule.message);
          }
          break;
        
        case 'number':
          if (value && isNaN(Number(value))) {
            errors.push(rule.message);
          }
          break;
        
        case 'date':
          if (value && isNaN(Date.parse(String(value)))) {
            errors.push(rule.message);
          }
          break;
        
        case 'regex':
          if (value && rule.parameters?.pattern) {
            const regex = new RegExp(rule.parameters.pattern);
            if (!regex.test(String(value))) {
              errors.push(rule.message);
            }
          }
          break;
        
        case 'custom':
          if (value && rule.parameters?.validator) {
            try {
              const isValid = await this.runCustomValidator(value, rule.parameters.validator);
              if (!isValid) {
                errors.push(rule.message);
              }
            } catch (error) {
              errors.push(`Validation error: ${error}`);
            }
          }
          break;
      }
    }

    return { isValid: errors.length === 0, errors };
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private isValidEmail(email: string): boolean {
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    return emailRegex.test(email);
  }

  private isValidUrl(url: string): boolean {
    try {
      new URL(url);
      return true;
    } catch {
      return false;
    }
  }

  private async runCustomValidator(value: any, validator: string): Promise<boolean> {
    // In production, this would use a safe expression evaluator
    try {
      // Simple validation - in production, use a proper expression evaluator
      const func = new Function('value', `return ${validator}`);
      return Boolean(func(value));
    } catch (error) {
      console.warn(`Custom validator error: ${error}`);
      return false;
    }
  }

  private async formatOutput(data: any, format: string): Promise<any> {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(data, null, 2);
      
      case 'csv':
        return this.convertToCSV(data);
      
      case 'xml':
        return this.convertToXML(data);
      
      case 'html':
        return this.convertToHTML(data);
      
      case 'text':
        return String(data);
      
      default:
        return data;
    }
  }

  private convertToCSV(data: any): string {
    if (!Array.isArray(data) || data.length === 0) return '';

    const headers = Object.keys(data[0]);
    const csvRows = [headers.join(',')];

    for (const row of data) {
      const values = headers.map(header => {
        const value = row[header];
        return typeof value === 'string' && value.includes(',') 
          ? `"${value.replace(/"/g, '""')}"` 
          : value;
      });
      csvRows.push(values.join(','));
    }

    return csvRows.join('\n');
  }

  private convertToXML(data: any, rootName: string = 'data'): string {
    if (Array.isArray(data)) {
      const items = data.map((item, index) => this.objectToXML(item, `item${index}`)).join('\n');
      return `<?xml version="1.0" encoding="UTF-8"?>\n<${rootName}>\n${items}\n</${rootName}>`;
    } else {
      return `<?xml version="1.0" encoding="UTF-8"?>\n${this.objectToXML(data, rootName)}`;
    }
  }

  private objectToXML(obj: any, tagName: string): string {
    if (typeof obj !== 'object' || obj === null) {
      return `<${tagName}>${obj}</${tagName}>`;
    }

    const children = Object.entries(obj)
      .map(([key, value]) => this.objectToXML(value, key))
      .join('\n');

    return `<${tagName}>\n${children}\n</${tagName}>`;
  }

  private convertToHTML(data: any): string {
    if (Array.isArray(data)) {
      const rows = data.map(item => {
        const cells = Object.values(item).map(value => `<td>${value}</td>`).join('');
        return `<tr>${cells}</tr>`;
      }).join('');
      return `<table><tbody>${rows}</tbody></table>`;
    } else {
      const rows = Object.entries(data).map(([key, value]) => 
        `<tr><th>${key}</th><td>${value}</td></tr>`
      ).join('');
      return `<table><tbody>${rows}</tbody></table>`;
    }
  }
}
