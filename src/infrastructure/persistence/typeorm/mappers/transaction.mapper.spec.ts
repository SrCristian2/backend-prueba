import { TransactionMapper } from './transaction.mapper';
import { TransactionOrmEntity } from '../entities/transaction.orm-entity';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

describe('TransactionMapper', () => {
  const mockOrmTransaction = {
    id: 'transaction-1',
    productId: 'product-1',
    customerId: 'customer-1',
    amount: 100,
    ivaFee: 19,
    status: TransactionStatus.PENDING,
    createdAt: new Date(),
    updatedAt: new Date(),
    wompiTransactionId: undefined,
  } as TransactionOrmEntity;

  describe('toDomain', () => {
    it('should map ORM entity to domain entity', () => {
      const result = TransactionMapper.toDomain(mockOrmTransaction);

      expect(result).toBeInstanceOf(Transaction);
      expect(result.id).toBe(mockOrmTransaction.id);
      expect(result.productId).toBe(mockOrmTransaction.productId);
      expect(result.customerId).toBe(mockOrmTransaction.customerId);
      expect(result.amount).toBe(mockOrmTransaction.amount);
      expect(result.getStatus()).toBe(TransactionStatus.PENDING);
    });

    it('should include wompiTransactionId when present', () => {
      const ormTransaction = {
        ...mockOrmTransaction,
        wompiTransactionId: 'wompi-123',
      };

      const result = TransactionMapper.toDomain(ormTransaction);

      expect(result.wompiTransactionId).toBe('wompi-123');
    });

    it('should handle different transaction statuses', () => {
      const approvedTransaction = {
        ...mockOrmTransaction,
        status: TransactionStatus.APPROVED,
      };

      const result = TransactionMapper.toDomain(approvedTransaction);

      expect(result.getStatus()).toBe(TransactionStatus.APPROVED);
    });

    it('should preserve dates', () => {
      const result = TransactionMapper.toDomain(mockOrmTransaction);

      expect(result.createdAt).toEqual(mockOrmTransaction.createdAt);
      expect(result.updatedAt).toEqual(mockOrmTransaction.updatedAt);
    });
  });

  describe('toOrm', () => {
    it('should map domain entity to ORM entity', () => {
      const domainTransaction = Transaction.fromPersistence({
        id: mockOrmTransaction.id,
        productId: mockOrmTransaction.productId,
        customerId: mockOrmTransaction.customerId,
        amount: mockOrmTransaction.amount,
        ivaFee: mockOrmTransaction.ivaFee,
        status: TransactionStatus.PENDING,
        createdAt: mockOrmTransaction.createdAt,
        updatedAt: mockOrmTransaction.updatedAt,
      });

      const result = TransactionMapper.toOrm(domainTransaction);

      expect(result).toBeInstanceOf(TransactionOrmEntity);
      expect(result.id).toBe(domainTransaction.id);
      expect(result.productId).toBe(domainTransaction.productId);
      expect(result.customerId).toBe(domainTransaction.customerId);
      expect(result.amount).toBe(domainTransaction.amount);
      expect(result.status).toBe(TransactionStatus.PENDING);
    });

    it('should include wompiTransactionId when present', () => {
      const domainTransaction = Transaction.fromPersistence({
        id: 'tx-2',
        productId: 'prod-2',
        customerId: 'cust-2',
        amount: 200,
        ivaFee: 38,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: 'wompi-456',
      });

      const result = TransactionMapper.toOrm(domainTransaction);

      expect(result.wompiTransactionId).toBe('wompi-456');
    });

    it('should handle all transaction statuses', () => {
      const declinedTransaction = Transaction.fromPersistence({
        id: 'tx-3',
        productId: 'prod-3',
        customerId: 'cust-3',
        amount: 300,
        ivaFee: 57,
        status: TransactionStatus.DECLINED,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = TransactionMapper.toOrm(declinedTransaction);

      expect(result.status).toBe(TransactionStatus.DECLINED);
    });
  });

  describe('round-trip mapping', () => {
    it('should correctly map from ORM to domain and back', () => {
      const ormTransaction = TransactionMapper.toOrm(
        TransactionMapper.toDomain(mockOrmTransaction),
      );

      expect(ormTransaction.id).toBe(mockOrmTransaction.id);
      expect(ormTransaction.productId).toBe(mockOrmTransaction.productId);
      expect(ormTransaction.customerId).toBe(mockOrmTransaction.customerId);
      expect(ormTransaction.amount).toBe(mockOrmTransaction.amount);
      expect(ormTransaction.status).toBe(mockOrmTransaction.status);
    });

    it('should handle wompiTransactionId in round-trip', () => {
      const ormTransaction = {
        ...mockOrmTransaction,
        wompiTransactionId: 'wompi-789',
      };

      const result = TransactionMapper.toOrm(
        TransactionMapper.toDomain(ormTransaction),
      );

      expect(result.wompiTransactionId).toBe('wompi-789');
    });
  });
});
