/**
 * Mock Customer Service for tutorial purposes
 * Simulates customer behavior analysis and preferences
 */
import { Injectable, Logger } from '@nestjs/common';

export interface CustomerBehavior {
  emailEngagementRate: number;
  pushEngagementRate: number;
  averagePurchaseValue: number;
  preferredShoppingTimes: string[];
  categoryPreferences: string[];
  pricesensitivity: 'low' | 'medium' | 'high';
}

@Injectable()
export class MockCustomerService {
  private readonly logger = new Logger(MockCustomerService.name);

  // Mock customer data for tutorial
  private mockCustomers = new Map([
    ['customer-123', {
      id: 'customer-123',
      name: 'John Doe',
      email: 'john@example.com',
      behavior: {
        emailEngagementRate: 0.65,
        pushEngagementRate: 0.45,
        averagePurchaseValue: 850,
        preferredShoppingTimes: ['18:00-20:00', '12:00-14:00'],
        categoryPreferences: ['clothing', 'electronics'],
        pricesensitivity: 'medium' as const,
      }
    }],
    ['customer-456', {
      id: 'customer-456', 
      name: 'Jane Smith',
      email: 'jane@example.com',
      behavior: {
        emailEngagementRate: 0.85,
        pushEngagementRate: 0.70,
        averagePurchaseValue: 1200,
        preferredShoppingTimes: ['09:00-11:00', '19:00-21:00'],
        categoryPreferences: ['fashion', 'home'],
        pricesensitivity: 'low' as const,
      }
    }],
  ]);

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getCustomerBehavior(customerId: string): Promise<CustomerBehavior> {
    this.logger.log(`[MOCK] Getting customer behavior for: ${customerId}`);
    await this.delay(100);

    const customer = this.mockCustomers.get(customerId);
    
    if (!customer) {
      // Return default behavior for unknown customers
      return {
        emailEngagementRate: 0.5,
        pushEngagementRate: 0.3,
        averagePurchaseValue: 500,
        preferredShoppingTimes: ['18:00-20:00'],
        categoryPreferences: ['general'],
        pricesensitivity: 'medium',
      };
    }

    return customer.behavior;
  }

  async getCustomerPreferredStores(customerId: string): Promise<any[]> {
    this.logger.log(`[MOCK] Getting preferred stores for: ${customerId}`);
    await this.delay(150);
    
    // Mock preferred stores
    return [
      {
        id: 'store-123',
        name: 'Bash Store Cape Town',
        coordinates: { latitude: -33.9249, longitude: 18.4241 },
      },
      {
        id: 'store-456', 
        name: 'Bash Store Johannesburg',
        coordinates: { latitude: -26.2041, longitude: 28.0473 },
      }
    ];
  }
}