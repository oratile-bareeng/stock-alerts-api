# Stock Alerts POC - NestJS Learning Project

A practical NestJS application demonstrating real-time inventory alerts using WebSockets, TypeORM, and event-driven architecture.

## Purpose

This project serves as a hands-on introduction to **NestJS fundamentals** while solving a real business problem: notifying customers when out-of-stock products become available.

## Motivation

Bash currently has no way to alert customers when sold-out products are back in stock. This results in:
- Lost sales opportunities
- Poor customer experience
- Customers going to competitors

This POC demonstrates how to implement a smart alert system that:
- Notifies customers via real-time WebSocket connections
- Manages alert preferences (email/push notifications)
- Tracks customer subscriptions and product availability
- Provides an interactive demo interface

## Quick Start

### Prerequisites
- Node.js 18+ 
- npm or yarn

### Installation & Run

```bash
# Install dependencies
npm install

# Start the development server
npm run start:dev
```

Server runs on `http://localhost:3000`

### Try the Demo

Open your browser to:
- **Simple Test Client**: `http://localhost:3000/client/test-client-simple.html` (Recommended)
- **Full Demo App**: `http://localhost:3000/client/stock-alerts-app.html`

## Architecture

### Domain-Driven Design (DDD)

The project follows **Bash's 3-layer architecture** pattern:

```
src/
├── domain/                      # Business logic layer
│   ├── models/                  # Domain entities (TypeORM)
│   ├── dtos/                    # Data transfer objects
│   ├── services/                # Core business logic
│   └── inventory-alerts.module.ts
│
├── infrastructure/              # External integrations
│   ├── apis/                    # External API clients (VTEX mock)
│   ├── gateways/                # WebSocket gateway
│   ├── models/                  # Infrastructure DTOs
│   └── exceptions/              # Custom exceptions
│
├── controllers/                 # REST API endpoints
│   └── inventory-alerts.controller.ts
│
├── shared/                      # Shared utilities
│   ├── services/                # Mock services (customer, product, store)
│   └── utils/                   # Cache utilities
│
└── client/                      # Demo web interfaces
    ├── test-client-simple.html
    └── stock-alerts-app.html
```

## API Examples

### Subscribe to Product Alert
```bash
curl -X POST http://localhost:3000/inventory-alerts \
  -H "Content-Type: application/json" \
  -d '{
    "customerId": "customer-123",
    "productId": "product-123",
    "skuId": "sku-123",
    "type": "RESTOCK",
    "preference": {
      "emailEnabled": true,
      "pushEnabled": true
    }
  }'
```

### Get Customer's Alerts
```bash
curl http://localhost:3000/inventory-alerts/customer/customer-123
```

### Trigger Stock Update (Demo)
```bash
curl -X POST http://localhost:3000/inventory-alerts/demo/trigger-stock-update \
  -H "Content-Type: application/json" \
  -d '{
    "productId": "product-123",
    "isAvailable": true
  }'
```

## 🚀 Next Steps

- Add authentication (JWT)
- Integrate with real database (PostgreSQL)
- Add email notifications (Nodemailer)
- Implement cron jobs for periodic stock checks
- Add SMS notifications (Twilio)
- Deploy to production (Docker + Cloud)
