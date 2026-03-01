import { Test, TestingModule } from '@nestjs/testing';
import { GetTransactionByIdUseCase } from './get-transaction-by-id.use-case';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';
import { InvalidTransactionStateError } from 'src/domain/errors';

describe('GetTransactionByIdUseCase', () => {
  let useCase: GetTransactionByIdUseCase;
  let transactionRepository: any;

  beforeEach(async () => {
    transactionRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetTransactionByIdUseCase,
        {
          provide: 'TransactionRepository',
          useValue: transactionRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetTransactionByIdUseCase>(GetTransactionByIdUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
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

      transactionRepository.findById.mockResolvedValue(mockTransaction);

      const result = await useCase.execute('transaction-1');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.id).toBe('transaction-1');
        expect(result.value.amount).toBe(100);
      }
      expect(transactionRepository.findById).toHaveBeenCalledWith(
        'transaction-1',
      );
    });

    it('should fail when transaction is not found', async () => {
      transactionRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute('nonexistent-id');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
      expect(transactionRepository.findById).toHaveBeenCalledWith(
        'nonexistent-id',
      );
    });

    it('should return transaction with APPROVED status', async () => {
      const approvedTransaction = Transaction.fromPersistence({
        id: 'transaction-2',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 200,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: 'wompi-123',
      });

      transactionRepository.findById.mockResolvedValue(approvedTransaction);

      const result = await useCase.execute('transaction-2');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.getStatus()).toBe(TransactionStatus.APPROVED);
        expect(result.value.wompiTransactionId).toBe('wompi-123');
      }
    });

    it('should return transaction with DECLINED status', async () => {
      const declinedTransaction = Transaction.fromPersistence({
        id: 'transaction-3',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 300,
        status: TransactionStatus.DECLINED,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(declinedTransaction);

      const result = await useCase.execute('transaction-3');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.getStatus()).toBe(TransactionStatus.DECLINED);
      }
    });

    it('should handle repository errors', async () => {
      const error = new Error('Database error');
      transactionRepository.findById.mockRejectedValue(error);

      await expect(useCase.execute('transaction-1')).rejects.toThrow(
        'Database error',
      );
    });
  });
});
