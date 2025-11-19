/**
 * Mock Product Service for tutorial purposes
 * Simulates product catalog and category information
 */
import { Injectable, Logger } from '@nestjs/common';

export interface ProductInfo {
  id: string;
  name: string;
  category: string;
  averagePrice: number;
  volatility: 'low' | 'medium' | 'high';
  seasonality: 'low' | 'medium' | 'high';
  competitiveness: 'low' | 'medium' | 'high';
}

export interface ProductAvailability {
  skuId: string;
  isAvailable: boolean;
  stockLevel: number;
  lastChecked: Date;
}

@Injectable()
export class MockProductService {
  private readonly logger = new Logger(MockProductService.name);

  // Mock product catalog
  private mockProducts = new Map<string, ProductInfo>([
    ['product-123', {
      id: 'product-123',
      name: 'Premium Jeans',
      category: 'clothing',
      averagePrice: 850,
      volatility: 'low',
      seasonality: 'medium',
      competitiveness: 'high',
    }],
    ['product-456', {
      id: 'product-456',
      name: 'Wireless Headphones',
      category: 'electronics',
      averagePrice: 1200,
      volatility: 'high',
      seasonality: 'low',
      competitiveness: 'high',
    }],
    ['product-789', {
      id: 'product-789',
      name: 'Summer Dress',
      category: 'fashion',
      averagePrice: 450,
      volatility: 'medium',
      seasonality: 'high',
      competitiveness: 'medium',
    }],
  ]);

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  async getProductCategory(productId: string): Promise<ProductInfo> {
    this.logger.log(`[MOCK] Getting product category for: ${productId}`);
    await this.delay(100);

    const product = this.mockProducts.get(productId);
    
    if (!product) {
      // Return default product info for unknown products
      return {
        id: productId,
        name: 'Unknown Product',
        category: 'general',
        averagePrice: 500,
        volatility: 'medium',
        seasonality: 'low',
        competitiveness: 'medium',
      };
    }

    return product;
  }

  async getSkuAvailability(params: { skuId: string }): Promise<ProductAvailability> {
    this.logger.log(`[MOCK] Checking SKU availability: ${params.skuId}`);
    await this.delay(300);
    
    // Simulate random availability
    const isAvailable = Math.random() > 0.5; // 50% chance available
    return {
      skuId: params.skuId,
      isAvailable,
      stockLevel: isAvailable ? Math.floor(Math.random() * 20) + 1 : 0,
      lastChecked: new Date(),
    };
  }

  async getProductsByCategory(category: string): Promise<ProductInfo[]> {
    this.logger.log(`[MOCK] Getting products by category: ${category}`);
    await this.delay(200);
    
    return Array.from(this.mockProducts.values())
      .filter(product => product.category === category);
  }
}