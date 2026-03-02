import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { ThrottlerModule } from '@nestjs/throttler';
import { TransactionsController } from './transactions.controller';
import { CreateTransactionUseCase } from 'src/application/use-cases/transactions/create-transaction.use-case';
import { ProcessPaymentUseCase } from 'src/application/use-cases/transactions/process-payment.use-case';
import { GetTransactionByIdUseCase } from 'src/application/use-cases/transactions/get-transaction-by-id.use-case';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';
import {
  InvalidTransactionStateError,
  ProductNotFoundError,
} from 'src/domain/errors';

describe('TransactionsController', () => {
  let controller: TransactionsController;
  let createTransactionUseCase: any;
  let processPaymentUseCase: any;
  let getTransactionByIdUseCase: any;

  beforeEach(async () => {
    createTransactionUseCase = {
      execute: jest.fn(),
    };

    processPaymentUseCase = {
      execute: jest.fn(),
    };

    getTransactionByIdUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      imports: [
        ThrottlerModule.forRoot([
          {
            ttl: 60000,
            limit: 100,
            name: 'default',
          },
          {
            ttl: 60000,
            limit: 10,
            name: 'payment',
          },
        ]),
      ],
      controllers: [TransactionsController],
      providers: [
        {
          provide: CreateTransactionUseCase,
          useValue: createTransactionUseCase,
        },
        {
          provide: ProcessPaymentUseCase,
          useValue: processPaymentUseCase,
        },
        {
          provide: GetTransactionByIdUseCase,
          useValue: getTransactionByIdUseCase,
        },
      ],
    }).compile();

    controller = module.get<TransactionsController>(TransactionsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findById', () => {
    it('should return a transaction by id', async () => {
      const mockTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      getTransactionByIdUseCase.execute.mockResolvedValue({
        ok: true,
        value: mockTransaction,
      });

      const result = await controller.findById('transaction-1');

      expect(result.id).toBe('transaction-1');
      expect(result.status).toBe(TransactionStatus.PENDING);
      expect(result.amount).toBe(100);
      expect(getTransactionByIdUseCase.execute).toHaveBeenCalledWith(
        'transaction-1',
      );
    });

    it('should throw HttpException when transaction is not found', async () => {
      getTransactionByIdUseCase.execute.mockResolvedValue({
        ok: false,
        error: new InvalidTransactionStateError(),
      });

      await expect(controller.findById('nonexistent')).rejects.toThrow(
        HttpException,
      );
    });
  });

  describe('create', () => {
    it('should create a transaction', async () => {
      const body = {
        productId: '1',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
      };

      createTransactionUseCase.execute.mockResolvedValue({
        ok: true,
        value: { transactionId: 'transaction-123' },
      });

      const result = await controller.create(body);

      expect(result.transactionId).toBe('transaction-123');
      expect(createTransactionUseCase.execute).toHaveBeenCalledWith(body);
    });

    it('should throw HttpException when creation fails', async () => {
      const body = {
        productId: '99',
        customerName: 'John Doe',
        customerEmail: 'john@example.com',
      };

      createTransactionUseCase.execute.mockResolvedValue({
        ok: false,
        error: new ProductNotFoundError('99'),
      });

      await expect(controller.create(body)).rejects.toThrow(HttpException);
    });
  });

  describe('processPayment', () => {
    it('should process payment successfully', async () => {
      const body = {
        transactionId: 'transaction-1',
        cardToken: 'card-token-123',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        acceptanceToken: 'acceptance-token-123',
      };

      processPaymentUseCase.execute.mockResolvedValue({
        ok: true,
        value: { status: 'APPROVED' },
      });

      const result = await controller.processPayment('transaction-1', body);

      expect(result.status).toBe('APPROVED');
      expect(processPaymentUseCase.execute).toHaveBeenCalledWith('transaction-1', {
        cardToken: body.cardToken,
        address: body.address,
        city: body.city,
        country: body.country,
        acceptanceToken: body.acceptanceToken,
      });
    });

    it('should return DECLINED status when payment fails', async () => {
      const body = {
        transactionId: 'transaction-2',
        cardToken: 'card-token-456',
        address: '456 Oak St',
        city: 'Los Angeles',
        country: 'USA',
        acceptanceToken: 'acceptance-token-456',
      };

      processPaymentUseCase.execute.mockResolvedValue({
        ok: true,
        value: { status: 'DECLINED' },
      });

      const result = await controller.processPayment('transaction-2', body);

      expect(result.status).toBe('DECLINED');
    });

    it('should throw HttpException when payment processing fails', async () => {
      const body = {
        transactionId: 'nonexistent-transaction',
        cardToken: 'card-token-789',
        address: '789 Elm St',
        city: 'Chicago',
        country: 'USA',
        acceptanceToken: 'acceptance-token-789',
      };

      processPaymentUseCase.execute.mockResolvedValue({
        ok: false,
        error: new InvalidTransactionStateError(),
      });

      await expect(
        controller.processPayment('nonexistent-transaction', body),
      ).rejects.toThrow(HttpException);
    });

    it('should pass all payment details to use case', async () => {
      const body = {
        transactionId: 'tx-123',
        cardToken: 'card-123',
        address: 'Street 1',
        city: 'City',
        country: 'Country',
        acceptanceToken: 'acceptance-token-123',
      };

      processPaymentUseCase.execute.mockResolvedValue({
        ok: true,
        value: { status: 'APPROVED' },
      });

      await controller.processPayment('tx-123', body);

      expect(processPaymentUseCase.execute).toHaveBeenCalledWith('tx-123', {
        cardToken: body.cardToken,
        address: body.address,
        city: body.city,
        country: body.country,
        acceptanceToken: body.acceptanceToken,
      });
    });
  });
});
