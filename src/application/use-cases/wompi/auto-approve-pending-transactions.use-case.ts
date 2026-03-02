import { Inject, Injectable } from '@nestjs/common';
import type { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import type { ProductRepository } from 'src/domain/repositories/product.repository';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

@Injectable()
export class AutoApprovePendingTransactionsUseCase {
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepo: TransactionRepository,
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async execute(): Promise<{ approvedCount: number }> {
    try {
      const pendingTransactions = await this.transactionRepo.findByStatus(
        TransactionStatus.PENDING,
      );

      let approvedCount = 0;

      for (const transaction of pendingTransactions) {
        const approved = await this.approveSingleTransaction(transaction.id);
        if (approved) {
          approvedCount++;
        }
      }

      if (approvedCount > 0) {
        console.log(
          `[AUTO-APPROVAL] ${approvedCount} transaction(s) auto-approved`,
        );
      }

      return { approvedCount };
    } catch (error) {
      console.error('[AUTO-APPROVAL] Error in auto-approval process:', error);
      return { approvedCount: 0 };
    }
  }

  private async approveSingleTransaction(
    transactionId: string,
  ): Promise<boolean> {
    try {
      const transaction = await this.transactionRepo.findById(transactionId);

      if (!transaction) {
        return false;
      }

      const approveResult = transaction.approve(
        `wompi-auto-${Date.now()}-${transactionId}`,
      );
      if (!approveResult.ok) {
        return false;
      }

      await this.transactionRepo.save(transaction);
      const product = await this.productRepo.findById(transaction.productId);
      if (!product) {
        return true;
      }

      const decreaseResult = product.decreaseStock(1);
      if (!decreaseResult.ok) {
        return true;
      }

      await this.productRepo.save(product);

      return true;
    } catch (error) {
      console.error(
        `[AUTO-APPROVAL] Error auto-approving transaction ${transactionId}:`,
        error,
      );
      return false;
    }
  }
}
