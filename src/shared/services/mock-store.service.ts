/**
 * Mock Store Service for tutorial purposes
 * Simulates store locations and inventory management
 */
import { Injectable, Logger } from '@nestjs/common';

export interface StoreInfo {
  id: string;
  name: string;
  coordinates: {
    latitude: number;
    longitude: number;
  };
  address: string;
  isActive: boolean;
}

export interface StoreInventory {
  storeId: string;
  skuId: string;
  isAvailable: boolean;
  quantity: number;
  lastUpdated: Date;
}

@Injectable()
export class MockStoreService {
  private readonly logger = new Logger(MockStoreService.name);

  // Mock store data
  private mockStores = new Map<string, StoreInfo>([
    ['store-123', {
      id: 'store-123',
      name: 'Bash Store Cape Town',
      coordinates: { latitude: -33.9249, longitude: 18.4241 },
      address: 'V&A Waterfront, Cape Town',
      isActive: true,
    }],
    ['store-456', {
      id: 'store-456',
      name: 'Bash Store Johannesburg', 
      coordinates: { latitude: -26.2041, longitude: 28.0473 },
      address: 'Sandton City Mall, Johannesburg',
      isActive: true,
    }],
    ['store-789', {
      id: 'store-789',
      name: 'Bash Store Durban',
      coordinates: { latitude: -29.8587, longitude: 31.0218 },
      address: 'Gateway Theatre of Shopping, Durban',
      isActive: true,
    }],
  ]);

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getCustomerPreferredStores(params: { customerId: string }): Promise<StoreInfo[]> {
    this.logger.log(`[MOCK] Getting preferred stores for customer: ${params.customerId}`);
    await this.delay(200);
    
    // Return first 2 stores for simplicity
    return Array.from(this.mockStores.values()).slice(0, 2);
  }

  async getStoreInventory(params: { storeId: string; skuId: string }): Promise<StoreInventory> {
    this.logger.log(`[MOCK] Checking store inventory: ${params.storeId} - ${params.skuId}`);
    await this.delay(400);
    
    // Simulate random store availability
    const isAvailable = Math.random() > 0.4; // 60% chance available
    return {
      storeId: params.storeId,
      skuId: params.skuId,
      isAvailable,
      quantity: isAvailable ? Math.floor(Math.random() * 10) + 1 : 0,
      lastUpdated: new Date(),
    };
  }

  async getAllStores(): Promise<StoreInfo[]> {
    this.logger.log('[MOCK] Getting all stores');
    await this.delay(100);
    
    return Array.from(this.mockStores.values()).filter(store => store.isActive);
  }

  async getStoreById(storeId: string): Promise<StoreInfo | null> {
    this.logger.log(`[MOCK] Getting store by ID: ${storeId}`);
    await this.delay(50);
    
    return this.mockStores.get(storeId) || null;
  }
}