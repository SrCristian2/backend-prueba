import { Injectable, Inject } from '@nestjs/common';
import { Interval } from '@nestjs/schedule';
import { AutoApprovePendingTransactionsUseCase } from 'src/application/use-cases/wompi/auto-approve-pending-transactions.use-case';

@Injectable()
export class WompiAutoApprovalScheduler {
  constructor(
    private readonly useCase: AutoApprovePendingTransactionsUseCase,
    @Inject('WOMPI_AUTO_APPROVAL_ENABLED')
    private readonly enableAutoApproval: boolean,
  ) {}

  @Interval(15000)
  async autoApprovePendingTransaction() {
    if (!this.enableAutoApproval) {
      return;
    }

    try {
      await this.useCase.execute();
    } catch (error) {
      console.error('[AUTO-APPROVAL-SCHEDULER] Error:', error);
    }
  }
}
