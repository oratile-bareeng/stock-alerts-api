import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InventoryAlertsService } from './inventory-alerts.service';
import { InventoryAlert, AlertType } from '../models/inventory-alert.model';
import { VtexStockApi } from '../../infrastructure/apis/vtex-stock.api';

describe('InventoryAlertsService', () => {
  let service: InventoryAlertsService;
  let repository: any;
  let eventEmitter: EventEmitter2;

  beforeEach(async () => {
    const mockRepository = {
      create: jest.fn(),
      save: jest.fn(),
      find: jest.fn(),
      findOne: jest.fn(),
      update: jest.fn(),
    };

    const mockVtexStockApi = {
      checkStock: jest.fn(),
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
          useValue: { emit: jest.fn() },
        },
      ],
    }).compile();

    service = module.get<InventoryAlertsService>(InventoryAlertsService);
    repository = module.get(getRepositoryToken(InventoryAlert));
    eventEmitter = module.get(EventEmitter2);
  });

  it('should create alert successfully', async () => {
    const dto = {
      customerId: 'customer-123',
      productId: 'product-123',
      type: AlertType.RESTOCK,
      preference: { emailEnabled: true, pushEnabled: false },
    };

    repository.findOne.mockResolvedValue(null); // No existing alert
    repository.create.mockReturnValue(dto);
    repository.save.mockResolvedValue({ ...dto, id: 'alert-123' });

    const result = await service.createAlert(dto);

    expect(result.id).toBe('alert-123');
    expect(eventEmitter.emit).toHaveBeenCalledWith('alert.created', expect.any(Object));
  });
});