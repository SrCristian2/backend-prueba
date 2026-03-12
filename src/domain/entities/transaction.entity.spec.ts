import { Transaction } from './transaction.entity';
import { TransactionStatus } from '../enums/transaction-status.enum';
import { InvalidTransactionStateError } from '../errors/invalid-transaction-state.error';

describe('Transaction Entity', () => {
  const validTransactionData = {
    id: 'transaction-1',
    productId: 'product-1',
    customerId: 'customer-1',
    amount: 100,
    ivaFee: 19,
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should create a transaction with valid data', () => {
      const result = Transaction.create(validTransactionData);

      expect(result.ok).toBe(true);
      if (result.ok) {
        const transaction = result.value;
        expect(transaction.id).toBe(validTransactionData.id);
        expect(transaction.productId).toBe(validTransactionData.productId);
        expect(transaction.customerId).toBe(validTransactionData.customerId);
        expect(transaction.amount).toBe(validTransactionData.amount);
        expect(transaction.getStatus()).toBe(TransactionStatus.PENDING);
      }
    });

    it('should fail when amount is 0', () => {
      const result = Transaction.create({
        ...validTransactionData,
        amount: 0,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
    });

    it('should fail when amount is negative', () => {
      const result = Transaction.create({
        ...validTransactionData,
        amount: -50,
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
    });

    it('should set status to PENDING when created', () => {
      const result = Transaction.create(validTransactionData);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.getStatus()).toBe(TransactionStatus.PENDING);
      }
    });
  });

  describe('fromPersistence', () => {
    it('should create a transaction from persistence data', () => {
      const persistenceData = {
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const transaction = Transaction.fromPersistence(persistenceData);

      expect(transaction.id).toBe(persistenceData.id);
      expect(transaction.getStatus()).toBe(TransactionStatus.PENDING);
    });

    it('should include wompiTransactionId if provided', () => {
      const persistenceData = {
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
        wompiTransactionId: 'wompi-123',
      };

      const transaction = Transaction.fromPersistence(persistenceData);

      expect(transaction.wompiTransactionId).toBe('wompi-123');
    });
  });

  describe('getStatus', () => {
    it('should return the current transaction status', () => {
      const result = Transaction.create(validTransactionData);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.getStatus()).toBe(TransactionStatus.PENDING);
      }
    });
  });

  describe('approve', () => {
    it('should approve a pending transaction', () => {
      const result = Transaction.create(validTransactionData);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const transaction = result.value;

      const approveResult = transaction.approve('wompi-123');

      expect(approveResult.ok).toBe(true);
      expect(transaction.getStatus()).toBe(TransactionStatus.APPROVED);
      expect(transaction.wompiTransactionId).toBe('wompi-123');
    });

    it('should fail when trying to approve a non-pending transaction', () => {
      const persistenceData = {
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const transaction = Transaction.fromPersistence(persistenceData);
      const approveResult = transaction.approve('wompi-456');

      expect(approveResult.ok).toBe(false);
      if (!approveResult.ok) {
        expect(approveResult.error).toBeInstanceOf(InvalidTransactionStateError);
      }
    });

    it('should update the updatedAt timestamp', () => {
      const result = Transaction.create(validTransactionData);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const transaction = result.value;
      const originalUpdatedAt = transaction.updatedAt;

      transaction.approve('wompi-123');

      expect(transaction.updatedAt.getTime()).toBeGreaterThanOrEqual(
        originalUpdatedAt.getTime(),
      );
    });
  });

  describe('decline', () => {
    it('should decline a pending transaction', () => {
      const result = Transaction.create(validTransactionData);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const transaction = result.value;

      const declineResult = transaction.decline();

      expect(declineResult.ok).toBe(true);
      expect(transaction.getStatus()).toBe(TransactionStatus.DECLINED);
    });

    it('should fail when trying to decline a non-pending transaction', () => {
      const persistenceData = {
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.DECLINED,
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const transaction = Transaction.fromPersistence(persistenceData);
      const declineResult = transaction.decline();

      expect(declineResult.ok).toBe(false);
      if (!declineResult.ok) {
        expect(declineResult.error).toBeInstanceOf(InvalidTransactionStateError);
      }
    });

    it('should update the updatedAt timestamp', () => {
      const result = Transaction.create(validTransactionData);
      expect(result.ok).toBe(true);
      if (!result.ok) return;
      const transaction = result.value;
      const originalUpdatedAt = transaction.updatedAt;

      transaction.decline();

      expect(transaction.updatedAt.getTime()).toBeGreaterThanOrEqual(
        originalUpdatedAt.getTime(),
      );
    });
  });
});
