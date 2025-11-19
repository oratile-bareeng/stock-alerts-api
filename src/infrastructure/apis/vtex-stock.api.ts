import { Injectable, Logger } from "@nestjs/common";
import { VtexStockRequest } from "../models/vtex-stock.request";
import { VtexStockResponse, VtexPriceResponse } from "../models/vtex-stock.response";
import { VtexStockException, VtexPriceException } from "../exceptions/vtex-stock.exception";
import { resolve } from "path";

@Injectable()
export class VtexStockApi {
    private readonly logger = new Logger(VtexStockApi.name);
    private readonly isTutorialMode = process.env.TUTORIAL_MODE === 'true';

    private readonly mockProducts = new Map([
    ['sku-123', { name: 'Bash Slim Fit Jeans', price: 599, inStock: false }],
    ['sku-456', { name: 'Winter Puffer Jacket', price: 1299, inStock: true }],
    ['sku-789', { name: 'Casual T-Shirt', price: 199, inStock: true }],
    ['sku-101', { name: 'Leather Boots', price: 899, inStock: false }],
    ['sku-112', { name: 'Hooded Sweatshirt', price: 449, inStock: true }],
  ]);

  async getProductStock(request: VtexStockRequest): Promise<VtexStockResponse> {
    this.logger.log(`[MOCK] Fetching stock for SKU: ${request.skuId} in Store: ${request.storeId}`);

    if(this.isTutorialMode){
        return this.getMockStockResponse(request.skuId);
    }

    throw new Error('Real VTEX integration not implemented');
  }

  async getProductPrice(request: VtexStockRequest): Promise<VtexPriceResponse> {
    this.logger.log(`[MOCK] Checking price for SKU: ${request.skuId}`);
    
    if (this.isTutorialMode) {
      return this.getMockPriceResponse(request.skuId);
    }
    
    throw new Error('Real VTEX integration not implemented in tutorial mode');
  }

  private async getMockStockResponse(skuId: string): Promise<VtexStockResponse> {
    await this.delay(parseInt(process.env.MOCK_API_DELAY_MS || '500'));

    const product = this.mockProducts.get(skuId);
    if(!product){
        throw new VtexStockException(`Product not found: ${skuId}`);
    }

    if(Math.random() < 0.05){
        throw new VtexStockException(`Sim Mock API failure for SKU ${skuId}`)
    }
    
    //! CP: Find out what this map is, looks like an object
    return {
        Id: parseInt(skuId.split('-')[1]) || 123,
        ProductId: parseInt(skuId.split('-')[1]) * 10 || 1230,
        NameComplete: product.name,
        ProductName: product.name,
        ProductDescription: `Description for ${product.name}`,
        IsActive: true,
        CommercialConditionId: product.inStock ? 1: 0,
        AvailableQuantity: product.inStock ? Math.floor(Math.random() * 100) + 1 : 0,
    };
  }
  
  private async getMockPriceResponse(skuId: string) : Promise<VtexPriceResponse> {
    await this.delay(parseInt(process.env.MOCK_API_DELAY_MS || '500'));
    
    const product = this.mockProducts.get(skuId);
    if(!product) {
        throw new VtexPriceException(`Price not found for SKU: ${skuId}`);
    }
    
    const basePrice = product.price;
    const variation = (Math.random() - 0.5) * 0.2 // +-10%
    const currentPrice = Math.round(basePrice * (1 + variation));
    
    return {
        itemId: skuId,
        listPrice: basePrice * 1.2,
        costPrice: basePrice * 0.6,
        markup: 40,
        basePrice: currentPrice,
        fixedPrices: [],
    };
  }

  async simulateStockChange(skuId: string, isAvailable: boolean) : Promise<void> {
    if(!this.isTutorialMode) return;

    const product = this.mockProducts.get(skuId);
    if(!product) return;

    product.inStock = isAvailable;
    this.logger.log(`[MOCK] Simulated stock change for ${skuId}: ${isAvailable ? 'IN STOCK' : 'OUT OF STOCK'}`);
  }

  async simulatePriceChange(skuId: string, newPrice: number): Promise<void> {
    if(!this.isTutorialMode) return;

    const product = this.mockProducts.get(skuId);
    if(!product) return;

    const oldPrice = product.price;
    product.price = newPrice;
    this.logger.log(`[MOCK] Simulated price change for ${skuId}: ${oldPrice} → ${newPrice}`);
  }

  private delay(ms: number): Promise<void> {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  getMockProductIds(): string[] {
    return Array.from(this.mockProducts.keys());
  }

  resetMockData(): void {
    this.mockProducts.set('sku-123', { name: 'Bash Slim Fit Jeans', price: 599, inStock: false });
    this.mockProducts.set('sku-456', { name: 'Winter Puffer Jacket', price: 1299, inStock: true });
    this.mockProducts.set('sku-789', { name: 'Casual T-Shirt', price: 199, inStock: true });
    this.mockProducts.set('sku-101', { name: 'Leather Boots', price: 899, inStock: false });
    this.mockProducts.set('sku-112', { name: 'Hooded Sweatshirt', price: 499, inStock: true });
  }
}