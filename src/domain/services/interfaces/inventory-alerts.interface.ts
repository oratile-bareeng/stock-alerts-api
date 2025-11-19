import { CreateInventoryAlertDto } from "../../dtos/create-inventory-alert.dto";
import { InventoryAlert, AlertPreferences } from "../../models/inventory-alert.model";

export interface InventoryAlertsServiceInterface {
    createAlert(dto: CreateInventoryAlertDto): Promise<InventoryAlert>;
    getActiveAlerts(): Promise<InventoryAlert[]>;
    getAlertsByCustomer(customerId: string): Promise<InventoryAlert[]>;
    getAlertById(alertId: string): Promise<InventoryAlert>;
    updateAlertPreferences(alertId: string, preferences: AlertPreferences): Promise<InventoryAlert>;
    deactivate(alertId: string): Promise<void>;
    markAlertTriggered(alertId: string): Promise<void>;
}