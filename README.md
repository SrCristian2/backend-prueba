# Payment Checkout API

[![Node.js](https://img.shields.io/badge/Node.js-v22+-green)](https://nodejs.org/)
[![NestJS](https://img.shields.io/badge/NestJS-v11-e0234e)](https://nestjs.com/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.7-blue)](https://www.typescriptlang.org/)
[![Coverage](https://img.shields.io/badge/Coverage-83.68%25-brightgreen)](./coverage/)
[![PostgreSQL](https://img.shields.io/badge/PostgreSQL-15-336791)](https://www.postgresql.org/)
[![Testing](https://img.shields.io/badge/Testing-Jest-15C213)](https://jestjs.io/)

Payment checkout backend API built with NestJS for processing product purchases with Wompi payment gateway integration. Implements Hexagonal Architecture, Railway Oriented Programming, and OWASP security best practices.

## Table of Contents

- [Features](#features)
- [Quick Start](#quick-start)
  - [Prerequisites](#prerequisites)
  - [Using Docker](#using-docker)
  - [Manual Setup](#manual-setup)
- [Architecture](#architecture)
- [Database Schema](#database-schema)
- [API Documentation](#api-documentation)
- [Testing](#testing)
- [Wompi Integration](#wompi-integration)
- [Security Features](#security-features)
- [Environment Variables](#environment-variables)
- [Technology Stack](#technology-stack)

## Features

- ✅ Product catalog management with stock tracking
- ✅ Transaction management (PENDING, APPROVED, DECLINED states)
- ✅ Wompi payment gateway integration (Sandbox mode)
- ✅ Automatic stock management with validation
- ✅ Customer delivery tracking and management
- ✅ Railway Oriented Programming (ROP) pattern for error handling
- ✅ Hexagonal Architecture with Ports & Adapters
- ✅ 83.68% unit test coverage (233 tests passing)
- ✅ Swagger/OpenAPI documentation at `/api/docs`
- ✅ **OWASP-aligned security headers** (HSTS, CSP, X-Frame-Options, X-XSS-Protection)
- ✅ **Rate limiting & DDoS protection** (Global: 100 req/min, Payment: 10 req/min)
- ✅ **CORS protection** with configurable origins
- ✅ **Input validation** (whitelist + forbid non-whitelisted properties)
- ✅ **SQL injection prevention** (TypeORM parameterized queries)

## Quick Start

### Prerequisites

- Node.js v22+ or Docker & Docker Compose
- PostgreSQL 15+ (if not using Docker)

### Using Docker (Recommended)

1. Clone repository:

```bash
git clone https://github.com/SrCristian2/backend-prueba.git
cd backend
```

2. Configure environment:

```bash
cp .env.example .env
# Edit .env with your Wompi credentials
```

3. Start with Docker Compose:

```bash
docker compose up --build -d
```

4. Seed database (in another terminal):

```bash
npm run seed
```

5. Access the application:

- **API**: http://localhost:3000/api/v1
- **Swagger Docs**: http://localhost:3000/api/docs

### Manual Setup

1. Install dependencies:

```bash
npm install
```

2. Configure environment:

```bash
cp .env.example .env
# Edit with PostgreSQL credentials and Wompi API keys
```

3. Start PostgreSQL and seed:

```bash
npm run seed
```

4. Run development server:

```bash
npm run start:dev
```

## Architecture

### Layers

```
src/
├── domain/              # Business logic & domain entities
│   ├── entities/        # Product, Customer, Transaction, Delivery
│   ├── enums/          # TransactionStatus
│   ├── errors/         # Custom domain errors
│   └── repositories/   # Repository interfaces
├── application/        # Use cases & application logic
│   ├── dto/           # Data transfer objects
│   ├── ports/         # Port interfaces (PaymentGateway)
│   └── use-cases/     # Business operations
├── infrastructure/    # External integrations & persistence
│   ├── config/        # Configuration modules
│   ├── payment/       # Wompi adapter implementation
│   └── persistence/   # TypeORM entities & repositories
├── interfaces/        # HTTP controllers & mappers
└── shared/           # Shared utilities (ROP Result)
```

### Design Patterns

- **Hexagonal Architecture**: Clear separation between domain, application, and infrastructure layers
- **Ports & Adapters**: PaymentGateway port with Wompi adapter implementation
- **Railway Oriented Programming (ROP)**: Result<T, E> for error handling

## Database Schema

### Products Table

```sql
CREATE TABLE product (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  description TEXT,
  price DECIMAL(10, 2) NOT NULL,
  stock INT NOT NULL,
  image_url VARCHAR,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Customers Table

```sql
CREATE TABLE customer (
  id UUID PRIMARY KEY,
  name VARCHAR NOT NULL,
  email VARCHAR UNIQUE NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Transactions Table

```sql
CREATE TABLE transaction (
  id UUID PRIMARY KEY,
  product_id UUID REFERENCES product(id),
  customer_id UUID REFERENCES customer(id),
  amount DECIMAL(10, 2) NOT NULL,
  status VARCHAR DEFAULT 'PENDING',
  wompi_transaction_id VARCHAR,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### Deliveries Table

```sql
CREATE TABLE delivery (
  id UUID PRIMARY KEY,
  transaction_id UUID UNIQUE REFERENCES transaction(id),
  address VARCHAR NOT NULL,
  city VARCHAR NOT NULL,
  country VARCHAR NOT NULL,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

## API Documentation

### Swagger/OpenAPI

Access interactive API documentation at:

```
http://localhost:3000/api/docs
```

All endpoints are fully documented with request/response schemas, examples, and error codes.

### API Endpoints

#### Products

- `GET /api/v1/products` - Retrieve all products with stock
- `GET /api/v1/products/:id` - Get specific product details

#### Transactions

- `POST /api/v1/transactions` - Create new transaction

  ```json
  {
    "productId": "uuid",
    "customerName": "John Doe",
    "customerEmail": "john@example.com"
  }
  ```

- `GET /api/v1/transactions/:id` - Get transaction details and status

- `POST /api/v1/transactions/:id/process-payment` - Process payment
  ```json
  {
    "cardToken": "tok_...",
    "address": "123 Main St",
    "city": "Bogotá",
    "country": "Colombia"
  }
  ```

## Testing

### Run Tests

```bash
# Run all tests
npm run test

# Run with coverage report
npm run test:cov

# Run specific test file
npm run test -- result.spec.ts

# Watch mode (auto-rerun on changes)
npm run test -- --watch
```

### Test Coverage

**Overall: 83.68% statements, 82.81% branch** ✅

| Module          | Statements | Branch | Functions | Status |
| --------------- | ---------- | ------ | --------- | ------ |
| Domain Entities | 100%       | 100%   | 100%      | ✅     |
| Domain Errors   | 100%       | 100%   | 100%      | ✅     |
| Use Cases       | 97.8%      | 93.75% | 100%      | ✅     |
| Controllers     | 100%       | 81.57% | 100%      | ✅     |
| Repositories    | 100%       | 84.61% | 100%      | ✅     |
| Mappers         | 100%       | 100%   | 100%      | ✅     |
| Payment Adapter | 100%       | 100%   | 100%      | ✅     |
| ROP Utilities   | 100%       | 100%   | 100%      | ✅     |
| Validators      | 100%       | 100%   | 100%      | ✅     |

**Test Statistics:**

- ✅ 233 tests passing
- 📊 24 test suites
- 🎯 83.68% statement coverage (exceeds 80% requirement)

## Environment Variables

See `.env.example` for complete configuration:

```env
# Server
NODE_ENV=dev
PORT=3000
HOST=0.0.0.0

# Database
POSTGRES_HOST=localhost
POSTGRES_PORT=5432
POSTGRES_USER=postgres
POSTGRES_PASSWORD=your_password
POSTGRES_DB=payment_db

# Wompi Payment Gateway
WOMPI_SANDBOX_URL=https://api-sandbox.co.uat.wompi.dev/v1
WOMPI_PUBLIC_KEY=your_public_key
WOMPI_PRIVATE_KEY=your_private_key
```

## Technology Stack

- **Runtime**: Node.js 18+
- **Framework**: NestJS 11
- **Language**: TypeScript 5
- **Database**: PostgreSQL
- **ORM**: TypeORM 0.3
- **Validation**: class-validator
- **Documentation**: Swagger/OpenAPI
- **Testing**: Jest
- **HTTP**: Fastify
- **Payment**: Wompi API

## Project Structure

```
.
├── src/
│   ├── app.controller.ts
│   ├── app.module.ts
│   ├── app.service.ts
│   ├── main.ts
│   ├── application/
│   │   ├── dto/
│   │   ├── ports/
│   │   └── use-cases/
│   ├── domain/
│   │   ├── entities/
│   │   ├── enums/
│   │   ├── errors/
│   │   └── repositories/
│   ├── infrastructure/
│   │   ├── config.module.ts
│   │   ├── payment/
│   │   └── persistence/
│   ├── interfaces/
│   │   ├── http/
│   │   └── mappers/
│   ├── modules/
│   └── shared/
├── test/
├── coverage/
├── .env.example
├── docker-compose.yml
├── Dockerfile
├── package.json
├── tsconfig.json
└── README.md
```

## Wompi Integration

### Sandbox Environment Setup

This project uses **Wompi Sandbox** for testing (no real transactions).

**Sandbox API Endpoints:**

- `https://api-sandbox.co.uat.wompi.dev/v1`
- Dashboard: `https://login.staging.wompi.dev/`

**Test Credentials (Sandbox):**

- User: `smltrs00`
- Password: `ChallengeWompi123*`
- **Note**: Do NOT modify credentials or add 2FA

**API Keys (for integration):**

```
pub_key:  pub_stagtest_g2u0HQd3ZMh05hsSgTS2lUV8t3s4mOt7
prv_key:  prv_stagtest_5i0ZGIGiFcDQifYsXxvsny7Y37tKqFWg
```

### Testing Payment Flow

1. Use test credit card numbers:
   - **VISA**: 4242 4242 4242 4242
   - **MasterCard**: 5555 5555 5555 4444
   - Expiry: Any future date (e.g., 12/25)
   - CVV: Any 3 digits

### Transaction Lifecycle

```
1. Create Transaction (PENDING)
        ↓
2. Get Transaction ID
        ↓
3. Process Payment with Wompi
        ↓
4. Receive Payment Result (APPROVED/DECLINED)
        ↓
5. Update Transaction Status
        ↓
6. Update Product Stock
        ↓
7. Create Delivery Record
        ↓
8. Return Transaction Result to Client
```

### Auto-Approval Feature (Development & Testing)

⚠️ **Why Auto-Approval?**

The auto-approval feature was implemented due to **dashboard access issues** with the Wompi sandbox account. The credentials provided in the PDF were **incorrect or expired**, preventing access to:
- The Wompi dashboard
- Webhook configuration interface
- Real webhook notifications testing

**Solution**: Automatic transaction approval every 15 seconds for all PENDING transactions, simulating the webhook behavior without needing dashboard access.

**How It Works:**

1. A scheduler runs every **15 seconds**
2. Searches for transactions with status `PENDING`
3. Automatically approves each transaction
4. Decrements product stock
5. Creates delivery records

**Enable in `.env`:**

```env
WOMPI_AUTO_APPROVAL_ENABLED=true
```

**Usage:**

```bash
# Create transaction
POST /api/v1/transactions
→ { "transactionId": "tx-123" }

# Wait 15 seconds (or less) for automatic approval
# Transaction is now APPROVED with stock decremented
```

**Manual Alternative:**

If you prefer to trigger approval manually:

```bash
POST /webhooks/wompi/simulate/:transactionId
```

**Scope:**
- ✅ Use for **development & testing**


### Error Handling & Domain Errors

The API uses custom domain errors for type-safe error handling:

| Error                          | Cause                            | HTTP Status |
| ------------------------------ | -------------------------------- | ----------- |
| `InvalidPriceError`            | Invalid product price            | 400         |
| `InvalidStockError`            | Invalid stock quantity           | 400         |
| `InsufficientStockError`       | Not enough inventory             | 409         |
| `InvalidQuantityError`         | Invalid quantity value           | 400         |
| `ProductNotFoundError`         | Product doesn't exist            | 404         |
| `InvalidCustomerNameError`     | Invalid customer name            | 400         |
| `InvalidCustomerEmailError`    | Invalid email format             | 400         |
| `InvalidAddressError`          | Invalid delivery address         | 400         |
| `InvalidTransactionStateError` | Invalid transaction state change | 409         |

## Security Features (OWASP Aligned)

See [SECURITY.md](SECURITY.md) for comprehensive security documentation.

### HTTP Security Headers

- **HSTS** (HTTP Strict-Transport-Security): Enforces HTTPS for 2 years
- **CSP** (Content Security Policy): Prevents XSS attacks by restricting resource sources
- **X-Frame-Options**: Prevents clickjacking (deny iframe embedding)
- **X-Content-Type-Options**: Prevents MIME-type sniffing
- **X-XSS-Protection**: Enables browser XSS filtering

### Input Validation & Sanitization

- ✅ Whitelist validation: Only allows whitelisted DTO properties
- ✅ Forbid non-whitelisted: Rejects any extra properties in requests
- ✅ Type transformation & conversion
- ✅ Custom validators for sensitive data (e.g., card tokens)

### Rate Limiting & DDoS Protection

- ✅ Global rate limit: 100 requests/minute per IP
- ✅ Payment endpoint limit: 10 requests/minute (stricter protection)
- ✅ Tracks by IP + User-Agent for better precision

### CORS Protection

- ✅ Configurable allowed origins (via `ALLOWED_ORIGINS` env var)
- ✅ Restricted HTTP methods (GET, POST, PUT, DELETE, PATCH)
- ✅ Limited to necessary headers (Content-Type, Authorization)
- ✅ Credentials restricted to same-origin

### Data Protection

- ✅ Never logs sensitive data (card tokens, email addresses in error messages)
- ✅ Card token validation using custom validator
- ✅ TypeORM parameterized queries (SQL injection prevention)
- ✅ Environment variables for secrets (never hardcoded)

## Future Enhancements

- [ ] User authentication & authorization
- [ ] Order history and receipts
- [ ] Refund processing
- [ ] Inventory alerts
- [ ] Payment dispute handling
- [ ] Multi-currency support
- [ ] Webhook notifications
