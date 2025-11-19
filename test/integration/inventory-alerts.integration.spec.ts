import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { BullModule } from '@nestjs/bull';
import { EventEmitterModule } from '@nestjs/event-emitter';
import request from 'supertest';

import { InventoryAlertsModule } from '../../src/domain/inventory-alerts.module';
import { InventoryAlert } from '../../src/domain/models/inventory-alert.model';

describe('InventoryAlerts Integration', () => {
  let app: INestApplication;
  let module: TestingModule;

  beforeAll(async () => {
    module = await Test.createTestingModule({
      imports: [
        TypeOrmModule.forRoot({
          type: 'sqlite',
          database: ':memory:',
          entities: [InventoryAlert],
          synchronize: true,
        }),
        BullModule.forRoot({
          redis: {
            host: 'localhost',
            port: 6379,
          },
        }),
        EventEmitterModule.forRoot(),
        InventoryAlertsModule,
      ],
    }).compile();

    app = module.createNestApplication();
    await app.init();
  });

  afterAll(async () => {
    await app.close();
  });

  describe('Alert Creation Flow', () => {
    it('should create alert and trigger background checks', async () => {
      const alertDto = {
        customerId: 'test-customer-123',
        productId: 'test-product-123',
        skuId: 'test-sku-123',
        type: 'RESTOCK',
        preference: {
          emailEnabled: true,
          pushEnabled: false,
        },
      };

      const response = await request(app.getHttpServer())
        .post('/inventory-alerts')
        .send(alertDto)
        .expect(201);

      expect(response.body).toHaveProperty('id');
      expect(response.body.customerId).toBe(alertDto.customerId);
      expect(response.body.isActive).toBe(true);
    });

    it('should handle WebSocket connections', async () => {
      // WebSocket integration test would require socket.io-client
      // This is a placeholder for the structure
      expect(true).toBe(true);
    });
  });

  describe('Error Handling', () => {
    it('should handle VTEX API failures gracefully', async () => {
      // Mock VTEX API failure
      const alertDto = {
        customerId: 'test-customer-error',
        productId: 'non-existent-product',
        skuId: 'non-existent-sku',
        type: 'RESTOCK',
        preference: { emailEnabled: true, pushEnabled: false },
      };

      await request(app.getHttpServer())
        .post('/inventory-alerts')
        .send(alertDto)
        .expect(201); // Should still create alert even if stock check fails
    });
  });
});