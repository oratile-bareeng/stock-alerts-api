import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { performance } from 'perf_hooks';
import { Repository } from 'typeorm';

import { InventoryAlertsService } from '../../src/domain/services/inventory-alerts.service';
import { InventoryAlert, AlertType } from '../../src/domain/models/inventory-alert.model';
import { VtexStockApi } from '../../src/infrastructure/apis/vtex-stock.api';
import { CreateInventoryAlertDto } from '../../src/domain/dtos/create-inventory-alert.dto';

// Helper functions for generating test data
function generateMockAlert(id: string): InventoryAlert {
  return {
    id,
    customerId: `customer-${Math.floor(Math.random() * 1000)}`,
    productId: `product-${Math.floor(Math.random() * 100)}`,
    skuId: `sku-${Math.floor(Math.random() * 500)}`,
    storeId: `store-${Math.floor(Math.random() * 10)}`,
    type: Object.values(AlertType)[Math.floor(Math.random() * Object.values(AlertType).length)],
    preferences: {
      emailEnabled: Math.random() > 0.5,
      pushEnabled: Math.random() > 0.5,
      stockThreshold: Math.floor(Math.random() * 20) + 1,
    },
    isActive: true,
    createdAt: new Date(Date.now() - Math.random() * 86400000), // Random date within last day
    updatedAt: new Date(),
    triggeredAt: undefined,
  } as InventoryAlert;
}

function generateMockAlerts(count: number): InventoryAlert[] {
  return Array.from({ length: count }, (_, i) => generateMockAlert(`alert-${i}`));
}

function generateMockAlertsForCustomer(customerId: string, count: number): InventoryAlert[] {
  return Array.from({ length: count }, (_, i) => ({
    ...generateMockAlert(`customer-alert-${i}`),
    customerId,
  }));
}

function generateMockAlertsForProduct(productId: string, count: number): InventoryAlert[] {
  return Array.from({ length: count }, (_, i) => ({
    ...generateMockAlert(`product-alert-${i}`),
    productId,
  }));
}

describe('Performance Tests', () => {
  let service: InventoryAlertsService;
  let alertsRepository: Repository<InventoryAlert>;
  let mockRepository: any;
  let mockVtexStockApi: any;
  let mockEventEmitter: any;

  beforeAll(async () => {
    // Setup mocks
    mockRepository = {
      findOne: jest.fn(),
      find: jest.fn(),
      create: jest.fn(),
      save: jest.fn(),
      update: jest.fn(),
      delete: jest.fn(),
    };

    mockVtexStockApi = {
      getStockLevel: jest.fn(),
    };

    mockEventEmitter = {
      emit: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        InventoryAlertsService,
        {
          provide: getRepositoryToken(InventoryAlert),
          useValue: mockRepository,
        },
        {
          provide: VtexStockApi,
          useValue: mockVtexStockApi,
        },
        {
          provide: EventEmitter2,
          useValue: mockEventEmitter,
        },
      ],
    }).compile();

    service = module.get<InventoryAlertsService>(InventoryAlertsService);
    alertsRepository = module.get<Repository<InventoryAlert>>(getRepositoryToken(InventoryAlert));
  });

  beforeEach(() => {
    jest.clearAllMocks();
  });

  describe('Alert Creation Performance', () => {
    it('should handle 1000 concurrent alert creations efficiently', async () => {
      // Mock repository responses for successful creation
      mockRepository.findOne.mockResolvedValue(null); // No existing alert
      mockRepository.create.mockImplementation((dto) => ({ ...dto, id: `alert-${Date.now()}-${Math.random()}` }));
      mockRepository.save.mockImplementation((alert) => Promise.resolve({ ...alert, createdAt: new Date() }));

      const startTime = performance.now();
      const testSize = 1000;
      
      const promises = Array.from({ length: testSize }, (_, i) => 
        service.createAlert({
          customerId: `customer-${i}`,
          productId: `product-${i % 100}`, // 100 unique products for realistic distribution
          type: AlertType.RESTOCK,
          preference: { 
            emailEnabled: true, 
            pushEnabled: i % 2 === 0, // Mix of preferences
            stockThreshold: 5 
          },
        })
      );

      const results = await Promise.allSettled(promises);
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      const successfulCreations = results.filter(r => r.status === 'fulfilled').length;
      const throughput = (successfulCreations / duration) * 1000; // operations per second
      
      console.log(`Performance Metrics:`);
      console.log(`  Total Time: ${duration.toFixed(2)}ms`);
      console.log(`  Successful Creations: ${successfulCreations}/${testSize}`);
      console.log(`  Throughput: ${throughput.toFixed(2)} ops/sec`);
      console.log(`  Average Time per Operation: ${(duration / testSize).toFixed(2)}ms`);
      
      expect(duration).toBeLessThan(15000); // Should complete within 15 seconds
      expect(successfulCreations).toBe(testSize);
      expect(throughput).toBeGreaterThan(50); // Minimum 50 ops/sec
    });

    it('should handle concurrent duplicate alert prevention', async () => {
      const duplicateAlert = {
        id: 'existing-alert-123',
        customerId: 'customer-duplicate',
        productId: 'product-duplicate',
        type: AlertType.RESTOCK,
        isActive: true,
      };

      // Mock existing alert found for duplicate prevention
      mockRepository.findOne.mockResolvedValue(duplicateAlert);

      const startTime = performance.now();
      const concurrentAttempts = 100;

      const promises = Array.from({ length: concurrentAttempts }, () => 
        service.createAlert({
          customerId: 'customer-duplicate',
          productId: 'product-duplicate',
          type: AlertType.RESTOCK,
          preference: { emailEnabled: true, pushEnabled: false },
        }).catch(err => err) // Catch exceptions to measure performance
      );

      await Promise.allSettled(promises);
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      console.log(`Duplicate detection for ${concurrentAttempts} attempts: ${duration.toFixed(2)}ms`);
      
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      expect(mockRepository.findOne).toHaveBeenCalledTimes(concurrentAttempts);
    });
  });

  describe('Query Performance', () => {
    it('should efficiently query active alerts at scale', async () => {
      const mockAlerts = generateMockAlerts(10000);
      mockRepository.find.mockResolvedValue(mockAlerts);
      
      const startTime = performance.now();
      const alerts = await service.getActiveAlerts();
      const endTime = performance.now();
      
      const queryTime = endTime - startTime;
      console.log(`Queried ${alerts.length} active alerts in ${queryTime.toFixed(2)}ms`);
      
      expect(queryTime).toBeLessThan(200); // Should complete within 200ms
      expect(alerts.length).toBe(10000);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { isActive: true, triggeredAt: undefined },
        order: { createdAt: 'DESC' },
      });
    });

    it('should efficiently filter alerts by customer', async () => {
      const customerId = 'high-volume-customer';
      const mockCustomerAlerts = generateMockAlertsForCustomer(customerId, 1000);
      mockRepository.find.mockResolvedValue(mockCustomerAlerts);

      const startTime = performance.now();
      const alerts = await service.getAlertsByCustomer(customerId);
      const endTime = performance.now();
      
      const queryTime = endTime - startTime;
      console.log(`Queried ${alerts.length} customer alerts in ${queryTime.toFixed(2)}ms`);
      
      expect(queryTime).toBeLessThan(100); // Should complete within 100ms
      expect(alerts.length).toBe(1000);
      expect(mockRepository.find).toHaveBeenCalledWith({
        where: { customerId, isActive: true },
        order: { createdAt: 'DESC' },
      });
    });

    it('should handle product-based alert queries efficiently', async () => {
      const productId = 'popular-product-123';
      const mockProductAlerts = generateMockAlertsForProduct(productId, 500);
      mockRepository.find.mockResolvedValue(mockProductAlerts);

      const iterations = 50; // Simulate multiple concurrent product lookups
      const promises = Array.from({ length: iterations }, () =>
        service.getActiveAlertsByProduct(productId, AlertType.RESTOCK)
      );

      const startTime = performance.now();
      const results = await Promise.all(promises);
      const endTime = performance.now();
      
      const totalTime = endTime - startTime;
      const avgTime = totalTime / iterations;
      
      console.log(`${iterations} product alert queries: ${totalTime.toFixed(2)}ms (avg: ${avgTime.toFixed(2)}ms)`);
      
      expect(totalTime).toBeLessThan(3000); // All queries within 3 seconds
      expect(avgTime).toBeLessThan(100); // Average query under 100ms
      expect(results.every(alerts => alerts.length === 500)).toBe(true);
    });
  });

  describe('Update Operations Performance', () => {
    it('should handle bulk alert updates efficiently', async () => {
      mockRepository.update.mockResolvedValue({ affected: 1 });
      mockRepository.findOne.mockResolvedValue(generateMockAlert('test-alert-id'));

      const updateCount = 500;
      const preferences = { emailEnabled: false, pushEnabled: true, stockThreshold: 10 };

      const startTime = performance.now();
      const promises = Array.from({ length: updateCount }, (_, i) =>
        service.updateAlertPreferences(`alert-${i}`, preferences)
      );

      await Promise.allSettled(promises);
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      const throughput = (updateCount / duration) * 1000;
      
      console.log(`${updateCount} preference updates: ${duration.toFixed(2)}ms (${throughput.toFixed(2)} ops/sec)`);
      
      expect(duration).toBeLessThan(8000); // Should complete within 8 seconds
      expect(throughput).toBeGreaterThan(50); // Minimum 50 updates/sec
    });

    it('should efficiently deactivate alerts in bulk', async () => {
      mockRepository.update.mockResolvedValue({ affected: 1 });

      const deactivationCount = 1000;
      const startTime = performance.now();

      const promises = Array.from({ length: deactivationCount }, (_, i) =>
        service.deactivate(`alert-${i}`)
      );

      await Promise.allSettled(promises);
      const endTime = performance.now();
      
      const duration = endTime - startTime;
      const throughput = (deactivationCount / duration) * 1000;
      
      console.log(`${deactivationCount} deactivations: ${duration.toFixed(2)}ms (${throughput.toFixed(2)} ops/sec)`);
      
      expect(duration).toBeLessThan(5000); // Should complete within 5 seconds
      expect(throughput).toBeGreaterThan(100); // Minimum 100 deactivations/sec
    });
  });

  describe('Memory Usage and Resource Management', () => {
    it('should not leak memory during high-volume operations', async () => {
      const initialMemory = process.memoryUsage();
      
      // Simulate high-volume operations
      mockRepository.findOne.mockResolvedValue(null);
      mockRepository.create.mockImplementation((dto) => ({ ...dto, id: `alert-${Date.now()}-${Math.random()}` }));
      mockRepository.save.mockImplementation((alert) => Promise.resolve({ ...alert, createdAt: new Date() }));

      for (let batch = 0; batch < 10; batch++) {
        const promises = Array.from({ length: 100 }, (_, i) =>
          service.createAlert({
            customerId: `batch-${batch}-customer-${i}`,
            productId: `batch-${batch}-product-${i}`,
            type: AlertType.RESTOCK,
            preference: { emailEnabled: true, pushEnabled: false },
          })
        );
        await Promise.all(promises);
        
        // Force garbage collection if available
        if (global.gc) {
          global.gc();
        }
      }

      const finalMemory = process.memoryUsage();
      const memoryIncrease = finalMemory.heapUsed - initialMemory.heapUsed;
      const memoryIncreaseMB = memoryIncrease / (1024 * 1024);
      
      console.log(`Memory increase after 1000 operations: ${memoryIncreaseMB.toFixed(2)}MB`);
      
      // Allow reasonable memory increase for operations but detect significant leaks
      expect(memoryIncreaseMB).toBeLessThan(50); // Less than 50MB increase
    });
  });
});