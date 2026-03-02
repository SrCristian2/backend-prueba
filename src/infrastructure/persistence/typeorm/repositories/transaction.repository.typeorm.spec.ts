import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { TransactionRepositoryOrm } from './transaction.repository.typeorm';
import { TransactionOrmEntity } from '../entities/transaction.orm-entity';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

describe('TransactionRepositoryOrm', () => {
  let repository: TransactionRepositoryOrm;
  let typeOrmRepository: any;

  beforeEach(async () => {
    typeOrmRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        TransactionRepositoryOrm,
        {
          provide: getRepositoryToken(TransactionOrmEntity),
          useValue: typeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<TransactionRepositoryOrm>(TransactionRepositoryOrm);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findById', () => {
    it('should return a transaction by id', async () => {
      const mockTransaction = {
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: undefined,
      } as TransactionOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockTransaction);

      const result = await repository.findById('transaction-1');

      expect(result).toBeInstanceOf(Transaction);
      expect(result?.id).toBe('transaction-1');
      expect(result?.amount).toBe(100);
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'transaction-1' },
      });
    });

    it('should return null when transaction is not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle transaction with wompiTransactionId', async () => {
      const mockTransaction = {
        id: 'transaction-2',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 200,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: 'wompi-123',
      } as TransactionOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockTransaction);

      const result = await repository.findById('transaction-2');

      expect(result?.wompiTransactionId).toBe('wompi-123');
      expect(result?.getStatus()).toBe(TransactionStatus.APPROVED);
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findById('transaction-1')).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('save', () => {
    it('should save a transaction', async () => {
      const createResult = Transaction.create({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        createdAt: new Date(),
      });

      expect(createResult.ok).toBe(true);
      if (!createResult.ok) return;

      const transaction = createResult.value;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(transaction);

      expect(typeOrmRepository.save).toHaveBeenCalled();
      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.id).toBe(transaction.id);
      expect(savedEntity.amount).toBe(100);
    });

    it('should save transaction with wompiTransactionId', async () => {
      const transaction = Transaction.fromPersistence({
        id: 'transaction-2',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 200,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: 'wompi-456',
      });

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(transaction);

      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.wompiTransactionId).toBe('wompi-456');
      expect(savedEntity.status).toBe(TransactionStatus.APPROVED);
    });

    it('should handle save errors', async () => {
      const createResult = Transaction.create({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        createdAt: new Date(),
      });

      expect(createResult.ok).toBe(true);
      if (!createResult.ok) return;

      const transaction = createResult.value;

      typeOrmRepository.save.mockRejectedValue(new Error('Save failed'));

      await expect(repository.save(transaction)).rejects.toThrow('Save failed');
    });
  });

  describe('findByStatus', () => {
    it('should return transactions by status', async () => {
      const mockTransactions = [
        {
          id: 'transaction-1',
          productId: 'product-1',
          customerId: 'customer-1',
          amount: 100,
          status: TransactionStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
          wompiTransactionId: undefined,
        } as TransactionOrmEntity,
        {
          id: 'transaction-2',
          productId: 'product-2',
          customerId: 'customer-2',
          amount: 200,
          status: TransactionStatus.PENDING,
          createdAt: new Date(),
          updatedAt: new Date(),
          wompiTransactionId: undefined,
        } as TransactionOrmEntity,
      ];

      typeOrmRepository.find = jest.fn().mockResolvedValue(mockTransactions);

      const result = await repository.findByStatus(TransactionStatus.PENDING);

      expect(result).toHaveLength(2);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { status: TransactionStatus.PENDING },
      });
    });

    it('should return empty array when no transactions found with status', async () => {
      typeOrmRepository.find = jest.fn().mockResolvedValue([]);

      const result = await repository.findByStatus(TransactionStatus.APPROVED);

      expect(result).toEqual([]);
      expect(typeOrmRepository.find).toHaveBeenCalledWith({
        where: { status: TransactionStatus.APPROVED },
      });
    });

    it('should handle find errors', async () => {
      typeOrmRepository.find = jest
        .fn()
        .mockRejectedValue(new Error('Find failed'));

      await expect(
        repository.findByStatus(TransactionStatus.DECLINED),
      ).rejects.toThrow('Find failed');
    });
  });
});
