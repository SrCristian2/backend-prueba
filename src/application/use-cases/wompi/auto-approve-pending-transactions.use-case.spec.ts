import { Test, TestingModule } from '@nestjs/testing';
import { AutoApprovePendingTransactionsUseCase } from './auto-approve-pending-transactions.use-case';
import type { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import type { ProductRepository } from 'src/domain/repositories/product.repository';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

describe('AutoApprovePendingTransactionsUseCase', () => {
  let useCase: AutoApprovePendingTransactionsUseCase;
  let transactionRepo: jest.Mocked<TransactionRepository>;
  let productRepo: jest.Mocked<ProductRepository>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AutoApprovePendingTransactionsUseCase,
        {
          provide: 'TransactionRepository',
          useValue: {
            findById: jest.fn(),
            findByStatus: jest.fn(),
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

    useCase = module.get<AutoApprovePendingTransactionsUseCase>(
      AutoApprovePendingTransactionsUseCase,
    );
    transactionRepo = module.get('TransactionRepository');
    productRepo = module.get('ProductRepository');
  });

  describe('execute', () => {
    it('should return 0 approved count when no pending transactions found', async () => {
      transactionRepo.findByStatus.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 0 });
      expect(transactionRepo.findByStatus).toHaveBeenCalledWith(
        TransactionStatus.PENDING,
      );
    });

    it('should handle error in findByStatus and return 0', async () => {
      const error = new Error('Database error');
      transactionRepo.findByStatus.mockRejectedValue(error);
      jest.spyOn(console, 'error').mockImplementation();

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 0 });
      expect(console.error).toHaveBeenCalledWith(
        '[AUTO-APPROVAL] Error in auto-approval process:',
        error,
      );
      (console.error as jest.Mock).mockRestore();
    });

    it('should log when transactions are approved', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        approve: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      const mockProduct = {
        id: 'prod-123',
        stock: 10,
        decreaseStock: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(mockProduct);
      transactionRepo.save.mockResolvedValue(undefined);
      productRepo.save.mockResolvedValue(undefined);

      const consoleSpy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => {});

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 1 });
      expect(consoleSpy).toHaveBeenCalledWith(
        '[AUTO-APPROVAL] 1 transaction(s) auto-approved',
      );

      consoleSpy.mockRestore();
    });

    it('should skip transaction if findById returns null', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(null);

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 0 });
      expect(transactionRepo.save).not.toHaveBeenCalled();
    });

    it('should skip transaction if approve fails', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        approve: jest.fn(() => ({
          ok: false,
          error: { message: 'Cannot approve' },
        })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(mockTransaction);

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 0 });
      expect(transactionRepo.save).not.toHaveBeenCalled();
    });

    it('should continue if product is not found', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        approve: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(null);
      transactionRepo.save.mockResolvedValue(undefined);

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 1 });
      expect(transactionRepo.save).toHaveBeenCalled();
      expect(productRepo.save).not.toHaveBeenCalled();
    });

    it('should continue if decreaseStock fails', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        amount: 100,
        approve: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      const mockProduct = {
        stock: 1,
        decreaseStock: jest.fn(() => ({
          ok: false,
          error: { message: 'Insufficient stock' },
        })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(mockProduct);
      transactionRepo.save.mockResolvedValue(undefined);

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 1 });
      expect(transactionRepo.save).toHaveBeenCalled();
      expect(productRepo.save).not.toHaveBeenCalled();
    });

    it('should process multiple transactions', async () => {
      const mockTransactions = [
        {
          id: 'tx-1',
          productId: 'prod-1',
          approve: jest.fn(() => ({ ok: true, value: undefined })),
        },
        {
          id: 'tx-2',
          productId: 'prod-2',
          approve: jest.fn(() => ({ ok: true, value: undefined })),
        },
      ] as any[];

      const mockProduct = {
        decreaseStock: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue(mockTransactions);
      transactionRepo.findById
        .mockResolvedValueOnce(mockTransactions[0])
        .mockResolvedValueOnce(mockTransactions[1]);
      productRepo.findById.mockResolvedValue(mockProduct);
      transactionRepo.save.mockResolvedValue(undefined);
      productRepo.save.mockResolvedValue(undefined);

      const consoleSpy = jest
        .spyOn(console, 'log')
        .mockImplementation(() => {});

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 2 });
      expect(consoleSpy).toHaveBeenCalledWith(
        '[AUTO-APPROVAL] 2 transaction(s) auto-approved',
      );
      expect(transactionRepo.save).toHaveBeenCalledTimes(2);

      consoleSpy.mockRestore();
    });

    it('should generate wompi transaction id with correct format', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
        customerId: 'cust-123',
        approve: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      const mockProduct = {
        decreaseStock: jest.fn(() => ({ ok: true, value: undefined })),
      } as any;

      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockResolvedValue(mockTransaction);
      productRepo.findById.mockResolvedValue(mockProduct);
      transactionRepo.save.mockResolvedValue(undefined);
      productRepo.save.mockResolvedValue(undefined);

      jest.spyOn(console, 'log').mockImplementation();

      await useCase.execute();

      expect(mockTransaction.approve).toHaveBeenCalledWith(
        expect.stringMatching(/^wompi-auto-\d+-tx-123$/),
      );

      (console.log as jest.Mock).mockRestore();
    });

    it('should handle exception during transaction approval', async () => {
      const mockTransaction = {
        id: 'tx-123',
        productId: 'prod-123',
      } as any;

      const error = new Error('Unexpected error');
      transactionRepo.findByStatus.mockResolvedValue([mockTransaction]);
      transactionRepo.findById.mockRejectedValue(error);
      jest.spyOn(console, 'error').mockImplementation();

      const result = await useCase.execute();

      expect(result).toEqual({ approvedCount: 0 });
      expect(console.error).toHaveBeenCalled();

      (console.error as jest.Mock).mockRestore();
    });
  });
});
