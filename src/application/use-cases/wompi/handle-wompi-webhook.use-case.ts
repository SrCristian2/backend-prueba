import { Inject } from '@nestjs/common';
import type { ProductRepository } from 'src/domain/repositories/product.repository';
import type { TransactionRepository } from 'src/domain/repositories/transaction.repository';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';

interface WebhookPayload {
  data: {
    transaction: {
      id: string;
      status: string;
      product_id: string;
      quantity: number;
      wompi_transaction_id: string;
    };
  };
}

export class HandleWompiWebhookUseCase {
  constructor(
    @Inject('TransactionRepository')
    private readonly transactionRepo: TransactionRepository,
    @Inject('ProductRepository')
    private readonly productRepo: ProductRepository,
  ) {}

  async execute(payload: WebhookPayload): Promise<void> {
    const wompiTx = payload?.data?.transaction;
    if (!wompiTx) return;

    const transaction = await this.transactionRepo.findById(wompiTx.id);
    if (!transaction) return;

    if (
      transaction.getStatus() === TransactionStatus.APPROVED ||
      transaction.getStatus() === TransactionStatus.DECLINED
    ) {
      return;
    }

    if (wompiTx.status === 'APPROVED') {
      transaction.approve(wompiTx.wompi_transaction_id);
      await this.transactionRepo.save(transaction);

      const product = await this.productRepo.findById(transaction.productId);
      if (!product) return;

      const result = product.decreaseStock(1);
      if (!result.ok) return;

      await this.productRepo.save(product);
    }

    if (wompiTx.status === 'DECLINED') {
      transaction.decline();
      await this.transactionRepo.save(transaction);
    }
  }
}
