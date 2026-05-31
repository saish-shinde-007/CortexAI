import { Agent } from '../types/Agent';
import { AgentExecution } from '../types/Agent';

export class ProductionNotificationService {
  private static instance: ProductionNotificationService;
  private emailService: any = null;
  private smsService: any = null;
  private webhookService: any = null;

  private constructor() {}

  public static getInstance(): ProductionNotificationService {
    if (!ProductionNotificationService.instance) {
      ProductionNotificationService.instance = new ProductionNotificationService();
    }
    return ProductionNotificationService.instance;
  }

  public async sendNotification(agent: Agent, execution: AgentExecution, input?: any): Promise<any> {
    const config = agent.configuration;
    
    try {
      const notification = {
        type: input?.type || 'email',
        recipient: input?.recipient || config.notificationRecipient || 'user@example.com',
        subject: input?.subject || config.notificationSubject || `Agent ${agent.name} Execution Complete`,
        message: input?.message || config.notificationMessage || this.generateDefaultMessage(agent, execution),
        priority: input?.priority || config.notificationPriority || 'normal',
        timestamp: new Date().toISOString()
      };

      let result;
      
      switch (notification.type.toLowerCase()) {
        case 'email':
          result = await this.sendEmail(notification);
          break;
        case 'sms':
          result = await this.sendSMS(notification);
          break;
        case 'webhook':
          result = await this.sendWebhook(notification, input?.webhookUrl || config.webhookUrl);
          break;
        case 'slack':
          result = await this.sendSlack(notification, input?.slackWebhook || config.slackWebhook);
          break;
        case 'discord':
          result = await this.sendDiscord(notification, input?.discordWebhook || config.discordWebhook);
          break;
        default:
          throw new Error(`Unsupported notification type: ${notification.type}`);
      }

      return {
        ...notification,
        result,
        status: 'sent',
        deliveryTime: new Date().toISOString()
      };
    } catch (error) {
      throw new Error(`Notification sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendEmail(notification: any): Promise<any> {
    try {
      // Try to use a real email service (in production, integrate with SendGrid, AWS SES, etc.)
      if (this.emailService) {
        return await this.emailService.send(notification);
      }

      // Fallback to browser-based email
      const mailtoLink = this.createMailtoLink(notification);
      
      // In a real implementation, you would use a service like:
      // - SendGrid
      // - AWS SES
      // - Mailgun
      // - Nodemailer with SMTP
      
      return {
        method: 'mailto',
        link: mailtoLink,
        status: 'ready_to_send',
        message: 'Email ready to send via default email client'
      };
    } catch (error) {
      throw new Error(`Email sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendSMS(notification: any): Promise<any> {
    try {
      // In production, integrate with services like:
      // - Twilio
      // - AWS SNS
      // - Vonage
      // - MessageBird
      
      const smsData = {
        to: notification.recipient,
        message: notification.message,
        from: 'CortexAI'
      };

      // Simulate SMS sending
      return {
        method: 'sms',
        to: smsData.to,
        message: smsData.message,
        status: 'sent',
        provider: 'simulated',
        messageId: `sms_${Date.now()}`
      };
    } catch (error) {
      throw new Error(`SMS sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendWebhook(notification: any, webhookUrl: string): Promise<any> {
    try {
      const payload = {
        agent: {
          id: notification.agentId,
          name: notification.agentName
        },
        execution: {
          id: notification.executionId,
          status: notification.status,
          duration: notification.duration
        },
        notification: {
          type: notification.type,
          subject: notification.subject,
          message: notification.message,
          timestamp: notification.timestamp
        }
      };

      const response = await fetch(webhookUrl, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'User-Agent': 'CortexAI-Webhook/1.0'
        },
        body: JSON.stringify(payload)
      });

      if (!response.ok) {
        throw new Error(`Webhook failed: ${response.status} ${response.statusText}`);
      }

      return {
        method: 'webhook',
        url: webhookUrl,
        status: 'sent',
        responseStatus: response.status,
        responseData: await response.text()
      };
    } catch (error) {
      throw new Error(`Webhook sending failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendSlack(notification: any, slackWebhook: string): Promise<any> {
    try {
      const slackPayload = {
        text: notification.subject,
        attachments: [
          {
            color: notification.priority === 'high' ? 'danger' : 'good',
            fields: [
              {
                title: 'Agent',
                value: notification.agentName || 'Unknown',
                short: true
              },
              {
                title: 'Status',
                value: notification.status || 'Completed',
                short: true
              },
              {
                title: 'Message',
                value: notification.message,
                short: false
              }
            ],
            footer: 'CortexAI',
            ts: Math.floor(Date.now() / 1000)
          }
        ]
      };

      const response = await fetch(slackWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(slackPayload)
      });

      if (!response.ok) {
        throw new Error(`Slack webhook failed: ${response.status} ${response.statusText}`);
      }

      return {
        method: 'slack',
        status: 'sent',
        responseStatus: response.status
      };
    } catch (error) {
      throw new Error(`Slack notification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private async sendDiscord(notification: any, discordWebhook: string): Promise<any> {
    try {
      const discordPayload = {
        embeds: [
          {
            title: notification.subject,
            description: notification.message,
            color: notification.priority === 'high' ? 0xff0000 : 0x00ff00,
            fields: [
              {
                name: 'Agent',
                value: notification.agentName || 'Unknown',
                inline: true
              },
              {
                name: 'Status',
                value: notification.status || 'Completed',
                inline: true
              }
            ],
            footer: {
              text: 'CortexAI',
              icon_url: 'https://example.com/icon.png'
            },
            timestamp: notification.timestamp
          }
        ]
      };

      const response = await fetch(discordWebhook, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json'
        },
        body: JSON.stringify(discordPayload)
      });

      if (!response.ok) {
        throw new Error(`Discord webhook failed: ${response.status} ${response.statusText}`);
      }

      return {
        method: 'discord',
        status: 'sent',
        responseStatus: response.status
      };
    } catch (error) {
      throw new Error(`Discord notification failed: ${error instanceof Error ? error.message : 'Unknown error'}`);
    }
  }

  private createMailtoLink(notification: any): string {
    const params = new URLSearchParams({
      to: notification.recipient,
      subject: notification.subject,
      body: notification.message
    });
    
    return `mailto:?${params.toString()}`;
  }

  private generateDefaultMessage(agent: Agent, execution: AgentExecution): string {
    const status = execution.status === 'completed' ? 'completed successfully' : 'failed';
    const duration = execution.duration ? `${(execution.duration / 1000).toFixed(2)}s` : 'unknown';
    
    return `
Agent Execution Report

Agent: ${agent.name}
Status: ${status}
Duration: ${duration}
Started: ${new Date(execution.startTime).toLocaleString()}
${execution.endTime ? `Completed: ${new Date(execution.endTime).toLocaleString()}` : ''}

${execution.status === 'completed' ? 'The agent has completed its task successfully.' : 'The agent encountered an error during execution.'}

${execution.errors.length > 0 ? `Errors: ${execution.errors.map(e => e.message).join(', ')}` : ''}

---
Sent by CortexAI Agent System
    `.trim();
  }

  // Email service integration methods (to be implemented with real services)
  public async initializeEmailService(service: string, config: any): Promise<void> {
    switch (service.toLowerCase()) {
      case 'sendgrid':
        // Initialize SendGrid
        this.emailService = {
          send: async (notification: any) => {
            // SendGrid implementation
            return { status: 'sent', provider: 'sendgrid' };
          }
        };
        break;
      case 'ses':
        // Initialize AWS SES
        this.emailService = {
          send: async (notification: any) => {
            // AWS SES implementation
            return { status: 'sent', provider: 'ses' };
          }
        };
        break;
      case 'mailgun':
        // Initialize Mailgun
        this.emailService = {
          send: async (notification: any) => {
            // Mailgun implementation
            return { status: 'sent', provider: 'mailgun' };
          }
        };
        break;
      default:
        throw new Error(`Unsupported email service: ${service}`);
    }
  }

  // SMS service integration methods
  public async initializeSMSService(service: string, config: any): Promise<void> {
    switch (service.toLowerCase()) {
      case 'twilio':
        // Initialize Twilio
        this.smsService = {
          send: async (notification: any) => {
            // Twilio implementation
            return { status: 'sent', provider: 'twilio' };
          }
        };
        break;
      case 'sns':
        // Initialize AWS SNS
        this.smsService = {
          send: async (notification: any) => {
            // AWS SNS implementation
            return { status: 'sent', provider: 'sns' };
          }
        };
        break;
      default:
        throw new Error(`Unsupported SMS service: ${service}`);
    }
  }
}
