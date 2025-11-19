import { ConflictException, Injectable, Logger, NotFoundException } from "@nestjs/common";
import { EventEmitter2 } from '@nestjs/event-emitter';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { CreateInventoryAlertDto } from "../dtos/create-inventory-alert.dto";
import { AlertPreferences, AlertType, InventoryAlert } from "../models/inventory-alert.model";

@Injectable()
export class InventoryAlertsService {
    private readonly logger = new Logger(InventoryAlertsService.name);

    constructor(
        @InjectRepository(InventoryAlert)
        private readonly alertsRepository: Repository<InventoryAlert>,
        private readonly eventEmitter: EventEmitter2,
    ){}

    /**
     * Create a new inventory alert for a customer
     */
    async createAlert(dto: CreateInventoryAlertDto): Promise<InventoryAlert> {
        this.logger.log(`Creating alert for customer: ${dto.customerId}, product: ${dto.productId}`);

        // Check if alert already exists
        const existingAlert = await this.alertsRepository.findOne({
            where: {
                customerId: dto.customerId,
                productId: dto.productId,
                skuId: dto.skuId,
                type: dto.type,
                isActive: true,
            },
        });

        if(existingAlert){
            this.logger.warn(`Alert already exists for customer ${dto.customerId}`);
            throw new ConflictException(`Alert already exists for this product`);
        }

        // Create alert with defaults
        const alert = this.alertsRepository.create({
            ...dto,
            isActive: true,
            createdAt: new Date(),
            preferences: dto.preference || {
                emailEnabled: true,
                pushEnabled: true,
            },
        });

        const savedAlert = await this.alertsRepository.save(alert);

        // Emit event for real-time notification
        this.eventEmitter.emit('alert.created',{
            alertId: savedAlert.id,
            customerId: savedAlert.customerId,
            productId: savedAlert.productId,
            type: savedAlert.type,
        });

        return savedAlert;
    }

    /**
     * Get all active alerts (for testing/demo)
     */
    async getActiveAlerts(): Promise<InventoryAlert[]> {
        return this.alertsRepository.find({
            where: { isActive: true },
            order: { createdAt: 'DESC' },
        });
    }

    /**
     * Get all alerts for a specific customer
     */
    async getAlertsByCustomer(customerId: string): Promise<InventoryAlert[]> {
        return this.alertsRepository.find({
            where: { customerId, isActive: true },
            order: { createdAt: 'DESC' },
        });
    }

    /**
     * Get alerts for a specific product (useful for checking who to notify)
     */
    async getAlertsByProduct(productId: string, type: AlertType): Promise<InventoryAlert[]> {
        return this.alertsRepository.find({
            where: {
                productId,
                type,
                isActive: true,
                triggeredAt: undefined,
            },
        });
    }

    /**
     * Get a single alert by ID
     */
    async getAlertById(alertId: string): Promise<InventoryAlert> {
        const alert = await this.alertsRepository.findOne({
            where: { id: alertId },
        });
        
        if (!alert) {
            throw new NotFoundException(`Alert with id ${alertId} not found`);
        }
        
        return alert;
    }

    /**
     * Update alert preferences (email/push notification settings)
     */
    async updateAlertPreferences(alertId: string, preferences: AlertPreferences): Promise<InventoryAlert> {
       const alert = await this.getAlertById(alertId);
       
       alert.preferences = { ...alert.preferences, ...preferences };
       await this.alertsRepository.save(alert);
       
       this.logger.log(`Updated preferences for alert ${alertId}`);
       return alert;
    }

    /**
     * Unsubscribe - deactivate an alert
     */
    async unsubscribe(alertId: string): Promise<void> {
        const alert = await this.getAlertById(alertId);
        alert.isActive = false;
        
        await this.alertsRepository.save(alert);
        
        this.eventEmitter.emit('alert.deactivated', { 
            alertId,
            customerId: alert.customerId,
        });
        
        this.logger.log(`Alert ${alertId} deactivated`);
    }
    
    /**
     * Mark alert as triggered (notification sent)
     */
    async markAlertTriggered(alertId: string): Promise<void> {
        await this.alertsRepository.update(alertId, {
            triggeredAt: new Date(),
            isActive: false, // Auto-deactivate after trigger
        });
        
        this.logger.log(`Alert ${alertId} marked as triggered`);
    }

    /**
     * Simulate checking stock and triggering alerts
     * This is what would normally be done by a cron job or queue
     */
    async checkProductStockAndNotify(productId: string, isAvailable: boolean): Promise<void> {
        if (!isAvailable) {
            this.logger.log(`Product ${productId} is not available, skipping notifications`);
            return;
        }

        const alerts = await this.getAlertsByProduct(productId, AlertType.RESTOCK);
        
        this.logger.log(`Found ${alerts.length} alerts to notify for product ${productId}`);

        for (const alert of alerts) {
            this.eventEmitter.emit('alert.triggered', {
                alertId: alert.id,
                customerId: alert.customerId,
                productId: alert.productId,
                type: alert.type,
                preferences: alert.preferences,
            });

            await this.markAlertTriggered(alert.id);
        }
    }
}