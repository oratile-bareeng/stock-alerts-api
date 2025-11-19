import { ApiProperty } from '@nestjs/swagger';
import { Entity, PrimaryGeneratedColumn, Column, CreateDateColumn, UpdateDateColumn } from 'typeorm';

export enum AlertType {
    RESTOCK = 'RESTOCK',
    PRICE_DROP = 'PRICE_DROP',
    LOW_INVENTORY = 'LOW_INVENTORY',
}

export class AlertPreferences {
    @ApiProperty()
    emailEnabled: boolean;

    @ApiProperty()
    pushEnabled: boolean;

    @ApiProperty()
    priceThreshold?: number;

    @ApiProperty()
    stockThreshold?: number;
}

@Entity('inventory_alerts')
export class InventoryAlert {
    @ApiProperty()
    @PrimaryGeneratedColumn('uuid')
    id: string;

    @ApiProperty()
    @Column()
    customerId: string;

    @ApiProperty()
    @Column()
    productId: string;

    @ApiProperty()
    @Column({ nullable: true })
    skuId?: string;

    @ApiProperty()
    @Column({ nullable: true })
    storeId?: string;

    @ApiProperty({ enum: ['RESTOCK', 'PRICE_DROP', 'LOW_INVENTORY'] })
    @Column()
    type: AlertType;

    @ApiProperty()
    @Column({ default: true })
    isActive: boolean;

    @ApiProperty()
    @CreateDateColumn()
    createdAt: Date;

    @ApiProperty()
    @UpdateDateColumn()
    updatedAt: Date;

    @ApiProperty()
    @Column({ nullable: true })
    triggeredAt?: Date;

    @ApiProperty()
    @Column('json', { nullable: true })
    preferences: AlertPreferences;
}