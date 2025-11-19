import { Module } from '@nestjs/common';
import { MockCustomerService } from './services/mock-customer.service';
import { MockStoreService } from './services/mock-store.service';
import { MockProductService } from './services/mock-product.service';

/**
 * Shared module containing mock services for tutorial purposes
 * In production, these would be replaced with real service integrations
 */
@Module({
  providers: [
    MockCustomerService,
    MockStoreService,
    MockProductService,
  ],
  exports: [
    MockCustomerService,
    MockStoreService, 
    MockProductService,
  ],
})
export class SharedModule {}