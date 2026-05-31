import { Agent } from '../types/Agent';
import { AgentExecution, DataTransformation, ValidationRule } from '../types/Agent';

export class ProductionDataProcessor {
  private static instance: ProductionDataProcessor;

  private constructor() {}

  public static getInstance(): ProductionDataProcessor {
    if (!ProductionDataProcessor.instance) {
      ProductionDataProcessor.instance = new ProductionDataProcessor();
    }
    return ProductionDataProcessor.instance;
  }

  public async processData(agent: Agent, execution: AgentExecution, inputData: any): Promise<any> {
    const config = agent.configuration;
    
    try {
      let processedData = inputData;

      // Parse input data based on format
      processedData = await this.parseInputData(processedData, config.inputFormat || 'json');

      // Apply transformations
      if (config.transformations && config.transformations.length > 0) {
        for (const transformation of config.transformations) {
          processedData = await this.applyTransformation(processedData, transformation);
        }
      }

      // Validate data
      if (config.validationRules && config.validationRules.length > 0) {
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
        validationPassed: true,
        timestamp: new Date().toISOString(),
        metadata: {
          inputSize: JSON.stringify(inputData).length,
          outputSize: JSON.stringify(outputData).length,
          processingTime: Date.now() - new Date(execution.startTime).getTime()
        }
      };
    } catch (error) {
      throw new Error(`Data processing failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async parseInputData(data: any, format: string): Promise<any> {
    switch (format.toLowerCase()) {
      case 'json':
        return typeof data === 'string' ? JSON.parse(data) : data;
      
      case 'csv':
        return this.parseCSV(data);
      
      case 'xml':
        return this.parseXML(data);
      
      case 'html':
        return this.parseHTML(data);
      
      case 'text':
        return typeof data === 'string' ? data : JSON.stringify(data);
      
      default:
        return data;
    }
  }

  private async applyTransformation(data: any, transformation: DataTransformation): Promise<any> {
    const { type, field, operation, parameters = {} } = transformation;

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
        return data;
    }
  }

  private mapTransformation(data: any, field: string, operation: string, parameters: any): any {
    if (Array.isArray(data)) {
      return data.map(item => {
        if (field in item) {
          return {
            ...item,
            [field]: this.applyOperation(item[field], operation, parameters)
          };
        }
        return item;
      });
    } else if (typeof data === 'object' && data !== null) {
      if (field in data) {
        return {
          ...data,
          [field]: this.applyOperation(data[field], operation, parameters)
        };
      }
    }
    return data;
  }

  private filterTransformation(data: any, field: string, operation: string, parameters: any): any {
    if (Array.isArray(data)) {
      return data.filter(item => {
        if (field in item) {
          return this.evaluateCondition(item[field], operation, parameters);
        }
        return false;
      });
    }
    return data;
  }

  private reduceTransformation(data: any, field: string, operation: string, parameters: any): any {
    if (Array.isArray(data)) {
      return data.reduce((acc, item) => {
        if (field in item) {
          return this.applyReduceOperation(acc, item[field], operation, parameters);
        }
        return acc;
      }, parameters.initialValue || 0);
    }
    return data;
  }

  private formatTransformation(data: any, field: string, operation: string, parameters: any): any {
    if (field in data) {
      const value = data[field];
      switch (operation) {
        case 'date':
          return new Date(value).toISOString();
        case 'currency':
          return new Intl.NumberFormat('en-US', { 
            style: 'currency', 
            currency: parameters.currency || 'USD' 
          }).format(Number(value));
        case 'number':
          return Number(value);
        case 'string':
          return String(value);
        case 'uppercase':
          return String(value).toUpperCase();
        case 'lowercase':
          return String(value).toLowerCase();
        case 'trim':
          return String(value).trim();
        default:
          return value;
      }
    }
    return data;
  }

  private validateTransformation(data: any, field: string, operation: string, parameters: any): any {
    if (field in data) {
      const value = data[field];
      const isValid = this.evaluateCondition(value, operation, parameters);
      if (!isValid) {
        throw new Error(`Validation failed for field "${field}": ${parameters.message || 'Invalid value'}`);
      }
    }
    return data;
  }

  private customTransformation(data: any, field: string, operation: string, parameters: any): any {
    // Custom transformation logic
    if (field in data) {
      const value = data[field];
      // Apply custom operation based on parameters
      if (parameters.function) {
        try {
          // Evaluate custom function (in production, this should be sandboxed)
          const customFunction = new Function('value', 'parameters', parameters.function);
          return customFunction(value, parameters);
        } catch (error) {
          console.warn('Custom transformation function failed:', error);
          return value;
        }
      }
    }
    return data;
  }

  private applyOperation(value: any, operation: string, parameters: any): any {
    switch (operation) {
      case 'add':
        return Number(value) + (parameters.value || 0);
      case 'multiply':
        return Number(value) * (parameters.value || 1);
      case 'divide':
        return Number(value) / (parameters.value || 1);
      case 'concat':
        return String(value) + (parameters.value || '');
      case 'replace':
        return String(value).replace(parameters.pattern || '', parameters.replacement || '');
      case 'extract':
        const match = String(value).match(parameters.pattern || '');
        return match ? match[0] : value;
      default:
        return value;
    }
  }

  private evaluateCondition(value: any, operation: string, parameters: any): boolean {
    switch (operation) {
      case 'equals':
        return value === parameters.value;
      case 'not_equals':
        return value !== parameters.value;
      case 'greater_than':
        return Number(value) > Number(parameters.value);
      case 'less_than':
        return Number(value) < Number(parameters.value);
      case 'contains':
        return String(value).includes(String(parameters.value));
      case 'regex':
        return new RegExp(parameters.pattern || '').test(String(value));
      case 'exists':
        return value !== null && value !== undefined && value !== '';
      default:
        return true;
    }
  }

  private applyReduceOperation(acc: any, value: any, operation: string, parameters: any): any {
    switch (operation) {
      case 'sum':
        return acc + Number(value);
      case 'count':
        return acc + 1;
      case 'max':
        return Math.max(acc, Number(value));
      case 'min':
        return Math.min(acc, Number(value));
      case 'concat':
        return acc + String(value);
      default:
        return acc;
    }
  }

  private async validateData(data: any, rules: ValidationRule[]): Promise<{ isValid: boolean; errors: string[] }> {
    const errors: string[] = [];
    
    for (const rule of rules) {
      const value = this.getNestedValue(data, rule.field);
      const isValid = this.evaluateCondition(value, rule.type, rule.parameters || {});
      
      if (!isValid) {
        errors.push(rule.message);
      }
    }
    
    return { isValid: errors.length === 0, errors };
  }

  private getNestedValue(obj: any, path: string): any {
    return path.split('.').reduce((current, key) => current?.[key], obj);
  }

  private async formatOutput(data: any, format: string): Promise<any> {
    switch (format.toLowerCase()) {
      case 'json':
        return JSON.stringify(data, null, 2);
      
      case 'csv':
        return this.formatCSV(data);
      
      case 'xml':
        return this.formatXML(data);
      
      case 'html':
        return this.formatHTML(data);
      
      case 'text':
        return typeof data === 'string' ? data : JSON.stringify(data);
      
      default:
        return data;
    }
  }

  private parseCSV(csvData: string): any[] {
    const lines = csvData.split('\n');
    const headers = lines[0].split(',').map(h => h.trim());
    const rows = lines.slice(1).map(line => {
      const values = line.split(',').map(v => v.trim());
      const row: any = {};
      headers.forEach((header, index) => {
        row[header] = values[index] || '';
      });
      return row;
    });
    return rows;
  }

  private formatCSV(data: any): string {
    if (Array.isArray(data) && data.length > 0) {
      const headers = Object.keys(data[0]);
      const csvRows = [headers.join(',')];
      
      data.forEach(row => {
        const values = headers.map(header => {
          const value = row[header];
          return typeof value === 'string' && value.includes(',') 
            ? `"${value}"` 
            : value;
        });
        csvRows.push(values.join(','));
      });
      
      return csvRows.join('\n');
    }
    return '';
  }

  private parseXML(xmlData: string): any {
    // Basic XML parsing (in production, use a proper XML parser)
    const parser = new DOMParser();
    const doc = parser.parseFromString(xmlData, 'text/xml');
    return this.xmlToObject(doc.documentElement);
  }

  private xmlToObject(node: any): any {
    const result: any = {};
    
    if (node.nodeType === 1) { // Element node
      if (node.children.length === 0) {
        return node.textContent;
      }
      
      for (let i = 0; i < node.children.length; i++) {
        const child = node.children[i];
        const childName = child.nodeName;
        
        if (result[childName]) {
          if (!Array.isArray(result[childName])) {
            result[childName] = [result[childName]];
          }
          result[childName].push(this.xmlToObject(child));
        } else {
          result[childName] = this.xmlToObject(child);
        }
      }
    }
    
    return result;
  }

  private formatXML(data: any): string {
    // Basic XML formatting (in production, use a proper XML formatter)
    return `<?xml version="1.0" encoding="UTF-8"?>\n<root>\n${this.objectToXML(data, 1)}\n</root>`;
  }

  private objectToXML(obj: any, indent: number): string {
    const spaces = '  '.repeat(indent);
    let xml = '';
    
    for (const key in obj) {
      const value = obj[key];
      if (Array.isArray(value)) {
        value.forEach(item => {
          xml += `${spaces}<${key}>${this.objectToXML(item, indent + 1)}</${key}>\n`;
        });
      } else if (typeof value === 'object' && value !== null) {
        xml += `${spaces}<${key}>\n${this.objectToXML(value, indent + 1)}${spaces}</${key}>\n`;
      } else {
        xml += `${spaces}<${key}>${value}</${key}>\n`;
      }
    }
    
    return xml;
  }

  private parseHTML(htmlData: string): any {
    // Basic HTML parsing (in production, use a proper HTML parser)
    const parser = new DOMParser();
    const doc = parser.parseFromString(htmlData, 'text/html');
    return this.htmlToObject(doc.body);
  }

  private htmlToObject(element: any): any {
    const result: any = {};
    
    if (element.children.length === 0) {
      return element.textContent?.trim() || '';
    }
    
    for (let i = 0; i < element.children.length; i++) {
      const child = element.children[i];
      const tagName = child.tagName.toLowerCase();
      
      if (result[tagName]) {
        if (!Array.isArray(result[tagName])) {
          result[tagName] = [result[tagName]];
        }
        result[tagName].push(this.htmlToObject(child));
      } else {
        result[tagName] = this.htmlToObject(child);
      }
    }
    
    return result;
  }

  private formatHTML(data: any): string {
    // Basic HTML formatting
    return `<div>\n${this.objectToHTML(data, 1)}\n</div>`;
  }

  private objectToHTML(obj: any, indent: number): string {
    const spaces = '  '.repeat(indent);
    let html = '';
    
    for (const key in obj) {
      const value = obj[key];
      if (Array.isArray(value)) {
        value.forEach(item => {
          html += `${spaces}<${key}>${this.objectToHTML(item, indent + 1)}</${key}>\n`;
        });
      } else if (typeof value === 'object' && value !== null) {
        html += `${spaces}<${key}>\n${this.objectToHTML(value, indent + 1)}${spaces}</${key}>\n`;
      } else {
        html += `${spaces}<${key}>${value}</${key}>\n`;
      }
    }
    
    return html;
  }
}
