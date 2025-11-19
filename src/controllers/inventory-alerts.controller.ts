import {
    Body,
    Controller,
    Delete,
    Get,
    HttpCode,
    HttpStatus,
    Param,
    Post,
    Put
} from "@nestjs/common";
import { EventEmitter2 } from "@nestjs/event-emitter";
import { ApiOperation, ApiResponse, ApiTags } from "@nestjs/swagger";
import { CreateInventoryAlertDto } from "../domain/dtos/create-inventory-alert.dto";
import { AlertPreferences, InventoryAlert } from "../domain/models/inventory-alert.model";
import { InventoryAlertsService } from "../domain/services/inventory-alerts.service";
import { MockCustomerService } from "../shared/services/mock-customer.service";
import { MockProductService } from "../shared/services/mock-product.service";

@ApiTags('Inventory Alerts')
@Controller('inventory-alerts')
export class InventoryAlertsController {
    constructor(
        private readonly inventoryAlertsService: InventoryAlertsService,
        private readonly eventEmitter: EventEmitter2,
        private readonly mockCustomerService: MockCustomerService,
        private readonly mockProductService: MockProductService,
    ) { }
    
    @Post()
    @ApiOperation({ summary: 'Subscribe - Create new inventory alert' })
    @ApiResponse({
        status: HttpStatus.CREATED,
        description: 'Alert created successfully',
        type: InventoryAlert
    })
    async subscribe(@Body() dto: CreateInventoryAlertDto): Promise<InventoryAlert> {
        return this.inventoryAlertsService.createAlert(dto);
    }

    @Delete(':alertId')
    @HttpCode(HttpStatus.NO_CONTENT)
    @ApiOperation({ summary: 'Unsubscribe - Deactivate alert' })
    async unsubscribe(@Param('alertId') alertId: string): Promise<void> {
        return this.inventoryAlertsService.unsubscribe(alertId);
    }

    @Put(':alertId/preferences')
    @ApiOperation({ summary: 'Update alert preferences (email/push notifications)' })
    async updatePreferences(
        @Param('alertId') alertId: string,
        @Body() preferences: AlertPreferences,
    ): Promise<InventoryAlert> {
        return this.inventoryAlertsService.updateAlertPreferences(alertId, preferences);
    }

    @Get('customer/:customerId')
    @ApiOperation({ summary: 'Get all alerts for a customer' })
    @ApiResponse({
        status: HttpStatus.OK, 
        description: 'Customer alerts retrieved',
        type: [InventoryAlert] 
    })
    async getCustomerAlerts(@Param('customerId') customerId: string): Promise<InventoryAlert[]> {
        return this.inventoryAlertsService.getAlertsByCustomer(customerId);
    }

    @Get(':alertId')
    @ApiOperation({ summary: 'Get alert by ID' })
    async getAlert(@Param('alertId') alertId: string): Promise<InventoryAlert> {
        return this.inventoryAlertsService.getAlertById(alertId);
    }

    @Get()
    @ApiOperation({ summary: 'Get all active alerts (admin/demo)' })
    async getAllAlerts(): Promise<InventoryAlert[]> {
        return this.inventoryAlertsService.getActiveAlerts();
    }

    @Post('demo/trigger-stock-update')
    @ApiOperation({ summary: '[DEMO] Trigger stock update event' })
    async triggerStockUpdate(@Body() data: { productId: string; isAvailable: boolean }) {
        // Emit WebSocket event
        this.eventEmitter.emit('stock.changed', {
            productId: data.productId,
            skuId: `sku-${data.productId}`,
            isAvailable: data.isAvailable,
            timestamp: new Date(),
        });

        // Check and notify subscribers if back in stock
        if (data.isAvailable) {
            await this.inventoryAlertsService.checkProductStockAndNotify(
                data.productId, 
                data.isAvailable
            );
        }

        return { 
            success: true,
            message: 'Stock update event triggered', 
            data 
        };
    }

    @Post('demo/trigger-alert/:alertId')
    @ApiOperation({ summary: '[DEMO] Manually trigger a specific alert' })
    async triggerSpecificAlert(@Param('alertId') alertId: string) {
        const alert = await this.inventoryAlertsService.getAlertById(alertId);
        
        this.eventEmitter.emit('alert.triggered', {
            alertId: alert.id,
            customerId: alert.customerId,
            productId: alert.productId,
            type: alert.type,
            preferences: alert.preferences,
        });

        await this.inventoryAlertsService.markAlertTriggered(alertId);

        return { 
            success: true,
            message: 'Alert triggered manually', 
            alert 
        };
    }

    @Get('demo/customers')
    @ApiOperation({ summary: '[DEMO] Get mock customers' })
    async getDemoCustomers() {
        return [
            {
                id: 'customer-123',
                name: 'John Doe',
                email: 'john@example.com',
            },
            {
                id: 'customer-456',
                name: 'Jane Smith',
                email: 'jane@example.com',
            },
            {
                id: 'customer-789',
                name: 'Bob Wilson',
                email: 'bob@example.com',
            },
        ];
    }

    @Get('demo/products')
    @ApiOperation({ summary: '[DEMO] Get mock products' })
    async getDemoProducts() {
        return [
            {
                id: 'product-123',
                name: 'Premium Jeans',
                price: 850,
                image: 'https://images.unsplash.com/photo-1542272604-787c3835535d',
                inStock: false,
            },
            {
                id: 'product-456',
                name: 'Wireless Headphones',
                price: 1200,
                image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e',
                inStock: true,
            },
            {
                id: 'product-789',
                name: 'Summer Dress',
                price: 450,
                image: 'https://images.unsplash.com/photo-1595777457583-95e059d581b8',
                inStock: false,
            },
            {
                id: 'product-101',
                name: 'Running Shoes',
                price: 950,
                image: 'https://images.unsplash.com/photo-1542291026-7eec264c27ff',
                inStock: true,
            },
        ];
    }
}