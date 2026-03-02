import { Transaction } from 'src/domain/entities/transaction.entity';
import { TransactionStatus } from '../enums/transaction-status.enum';

export interface TransactionRepository {
  findById(id: string): Promise<Transaction | null>;
  findByStatus(status: TransactionStatus): Promise<Transaction[]>;
  save(transaction: Transaction): Promise<void>;
}
