import { Module } from '@nestjs/common';
import { EventEmitterModule } from '@nestjs/event-emitter';
import { TypeOrmModule } from '@nestjs/typeorm';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { InventoryAlertsModule } from './domain/inventory-alerts.module';

@Module({
  imports: [
    // Event system for real-time alerts
    EventEmitterModule.forRoot(),
    
    // Database configuration (SQLite in-memory for simplicity)
    TypeOrmModule.forRoot({
      type: 'sqlite',
      database: ':memory:',
      entities: [__dirname + '/**/*.model{.ts,.js}'],
      synchronize: true,
      logging: false, // Set to true to see SQL queries
    }),
    
    // Main inventory alerts functionality
    InventoryAlertsModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
