import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { IsEnum, IsOptional, IsUUID, ValidateNested } from 'class-validator';
import { Type } from 'class-transformer';
import { AlertType } from '../models/inventory-alert.model';

export class AlertPreferencesDto {
    @ApiProperty()
    emailEnabled: boolean;

    @ApiProperty()
    pushEnabled: boolean;

    @ApiPropertyOptional()
    @IsOptional()
    priceThreshold?: number;

    @ApiPropertyOptional()
    @IsOptional()
    stockThreshold?: number;
}

export class CreateInventoryAlertDto {
    @ApiProperty()
    @IsUUID()
    customerId: string;

    @ApiProperty()
    @IsUUID()
    productId: string;

    @ApiPropertyOptional()
    @IsUUID()
    @IsOptional()
    skuId?: string;

    @ApiPropertyOptional()
    @IsUUID()
    @IsOptional()
    storeId?: string;

    @ApiProperty({ enum: AlertType})
    @IsEnum(AlertType)
    type: AlertType;

    @ApiProperty()
    @ValidateNested()
    @Type(() => AlertPreferencesDto)
    preference: AlertPreferencesDto;
}