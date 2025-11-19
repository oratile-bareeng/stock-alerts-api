import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  MessageBody,
  ConnectedSocket,
  OnGatewayConnection,
  OnGatewayDisconnect,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger, UseGuards } from '@nestjs/common';
import { OnEvent } from '@nestjs/event-emitter';

@WebSocketGateway({
  cors: {
    origin: ['http://localhost:3000', 'https://bash.com', 'https://staging.bash.com'],
    credentials: true,
  },
  namespace: 'inventory-alerts',
})
export class InventoryAlertsGateway implements OnGatewayConnection, OnGatewayDisconnect {
  @WebSocketServer()
  server: Server;

  private readonly logger = new Logger(InventoryAlertsGateway.name);
  private readonly connectedClients = new Map<string, Socket>();

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
    this.connectedClients.set(client.id, client);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
    this.connectedClients.delete(client.id);
  }

  @SubscribeMessage('subscribe-customer-alerts')
  handleSubscribeToCustomerAlerts(
    @MessageBody() data: { customerId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const room = `customer:${data.customerId}`;
    client.join(room);
    this.logger.log(`Client ${client.id} subscribed to ${room}`);
    
    client.emit('subscription-confirmed', {
      room,
      message: 'Successfully subscribed to inventory alerts',
    });
  }

  @SubscribeMessage('subscribe-product-alerts')
  handleSubscribeToProductAlerts(
    @MessageBody() data: { productId: string },
    @ConnectedSocket() client: Socket,
  ) {
    const room = `product:${data.productId}`;
    client.join(room);
    this.logger.log(`Client ${client.id} subscribed to ${room}`);

    // 2. Send a confirmation back to the client
    client.emit('subscription-confirmed', { 
      room, 
      message: `You are now subscribed to product alerts for ${data.productId}` 
    });
  }

  // Event listeners for real-time updates
  @OnEvent('stock.changed')
  handleStockChanged(payload: { productId: string; skuId: string; isAvailable: boolean }) {
    const room = `product:${payload.productId}`;
    this.server.to(room).emit('stock-update', {
      productId: payload.productId,
      skuId: payload.skuId,
      isAvailable: payload.isAvailable,
      timestamp: new Date(),
    });
    
    this.logger.log(`Stock update sent to room ${room}`);
  }

  @OnEvent('alert.triggered')
  handleAlertTriggered(payload: { alertId: string; customerId: string; productId: string }) {
    const customerRoom = `customer:${payload.customerId}`;
    
    this.server.to(customerRoom).emit('alert-triggered', {
      alertId: payload.alertId,
      productId: payload.productId,
      message: 'Your inventory alert has been triggered!',
      timestamp: new Date(),
    });
    
    this.logger.log(`Alert triggered notification sent to customer ${payload.customerId}`);
  }

  @OnEvent('price.changed')
  handlePriceChanged(payload: { 
    productId: string; 
    oldPrice: number; 
    newPrice: number; 
    changePercent: number 
  }) {
    const room = `product:${payload.productId}`;
    
    this.server.to(room).emit('price-update', {
      productId: payload.productId,
      oldPrice: payload.oldPrice,
      newPrice: payload.newPrice,
      changePercent: payload.changePercent,
      isPriceDrop: payload.newPrice < payload.oldPrice,
      timestamp: new Date(),
    });
  }

  // Admin method to broadcast system-wide alerts
  broadcastSystemAlert(message: string) {
    this.server.emit('system-alert', {
      message,
      timestamp: new Date(),
    });
  }
}