import { Test, TestingModule } from '@nestjs/testing';
import { HandleWompiWebhookUseCase } from './handle-wompi-webhook.use-case';
import type { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import type { ProductRepository } from 'src/domain/repositories/product.repository';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { Product } from 'src/domain/entities/product.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

describe('HandleWompiWebhookUseCase', () => {
  let useCase: HandleWompiWebhookUseCase;
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let productRepo: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        HandleWompiWebhookUseCase,
        {
          provide: 'TransactionRepository',
          useValue: {
            findById: jest.fn(),
            save: jest.fn(),
          },
        },
        {
          provide: 'ProductRepository',
          useValue: {
            findAll: jest.fn(),
            findById: jest.fn(),
            save: jest.fn(),
          },
        },
      ],
    }).compile();

    useCase = module.get<HandleWompiWebhookUseCase>(
      HandleWompiWebhookUseCase,
    );
    transactionRepo = module.get('TransactionRepository');
    productRepo = module.get('ProductRepository');
  });

  describe('execute', () => {
    it('should return early if payload is invalid', async () => {
      const invalidPayload = { data: { transaction: null } };

      await useCase.execute(invalidPayload as any);

      expect(transactionRepo.findById).not.toHaveBeenCalled();
    });

    it('should return early if transaction is not found', async () => {
      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(null);

      await useCase.execute(payload);

      expect(transactionRepo.findById).toHaveBeenCalledWith('tx-123');
      expect(transactionRepo.save).not.toHaveBeenCalled();
    });

    it('should return early if transaction status is already APPROVED', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.APPROVED),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);

      await useCase.execute(payload);

      expect(mockTransaction.approve).not.toHaveBeenCalled();
      expect(transactionRepo.save).not.toHaveBeenCalled();
    });

    it('should return early if transaction status is already DECLINED', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.DECLINED),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'DECLINED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);

      await useCase.execute(payload);

      expect(mockTransaction.decline).not.toHaveBeenCalled();
      expect(transactionRepo.save).not.toHaveBeenCalled();
    });

    it('should approve transaction and discount stock on APPROVED status', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const mockProduct = {
        id: 'prod-123',
        name: 'Product',
        stock: 10,
        decreaseStock: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(mockProduct);

      await useCase.execute(payload);

      expect(mockTransaction.approve).toHaveBeenCalledWith('wompi-123');
      expect(transactionRepo.save).toHaveBeenCalledWith(mockTransaction);
      expect(productRepo.findById).toHaveBeenCalledWith('prod-123');
      expect(mockProduct.decreaseStock).toHaveBeenCalledWith(1);
      expect(productRepo.save).toHaveBeenCalledWith(mockProduct);
    });

    it('should return early if product is not found on APPROVED status', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(null);

      await useCase.execute(payload);

      expect(mockTransaction.approve).toHaveBeenCalledWith('wompi-123');
      expect(transactionRepo.save).toHaveBeenCalledWith(mockTransaction);
      expect(productRepo.findById).toHaveBeenCalledWith('prod-123');
      expect(productRepo.save).not.toHaveBeenCalled();
    });

    it('should decline transaction on DECLINED status', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'DECLINED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);

      await useCase.execute(payload);

      expect(mockTransaction.decline).toHaveBeenCalled();
      expect(transactionRepo.save).toHaveBeenCalledWith(mockTransaction);
      expect(productRepo.findById).not.toHaveBeenCalled();
    });

    it('should return early if decreaseStock fails', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        approve: jest.fn(),
        decline: jest.fn(),
      } as any;

      const mockProduct = {
        id: 'prod-123',
        name: 'Product',
        stock: 0,
        decreaseStock: jest.fn(() => ({
          ok: false,
          error: { message: 'Insufficient stock' },
        })),
      } as any;

      const payload = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(mockProduct);

      await useCase.execute(payload);

      expect(mockProduct.decreaseStock).toHaveBeenCalledWith(1);
      expect(productRepo.save).not.toHaveBeenCalled();
    });
  });
});
