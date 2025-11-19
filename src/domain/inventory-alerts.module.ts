import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';


import { InventoryAlert } from './models/inventory-alert.model';
import { InventoryAlertsService } from './services/inventory-alerts.service';


import { InventoryAlertsController } from '../controllers/inventory-alerts.controller';


import { InventoryAlertsGateway } from '../infrastructure/gateways/inventory-alerts.gateway';


import { SharedModule } from '../shared/shared.module';

@Module({
  imports: [
    
    TypeOrmModule.forFeature([InventoryAlert]),
    
    
    SharedModule,
  ],
  
  controllers: [
    InventoryAlertsController,
  ],
  
  providers: [
    
    InventoryAlertsService,
    
    
    InventoryAlertsGateway,
  ],
  
  exports: [
    InventoryAlertsService,
  ],
})
export class InventoryAlertsModule {}