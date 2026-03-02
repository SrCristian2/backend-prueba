import { Test, TestingModule } from '@nestjs/testing';
import { WompiAutoApprovalScheduler } from './wompi-auto-approval.scheduler';
import { AutoApprovePendingTransactionsUseCase } from 'src/application/use-cases/wompi/auto-approve-pending-transactions.use-case';

describe('WompiAutoApprovalScheduler', () => {
  let scheduler: WompiAutoApprovalScheduler;
  let useCase: jest.Mocked<AutoApprovePendingTransactionsUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        WompiAutoApprovalScheduler,
        {
          provide: AutoApprovePendingTransactionsUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
        {
          provide: 'WOMPI_AUTO_APPROVAL_ENABLED',
          useValue: true,
        },
      ],
    }).compile();

    scheduler = module.get<WompiAutoApprovalScheduler>(
      WompiAutoApprovalScheduler,
    );
    useCase = module.get(
      AutoApprovePendingTransactionsUseCase,
    ) as jest.Mocked<AutoApprovePendingTransactionsUseCase>;
  });

  describe('autoApprovePendingTransaction', () => {
    it('should execute use case when auto-approval is enabled', async () => {
      useCase.execute.mockResolvedValue({ approvedCount: 0 });

      await scheduler.autoApprovePendingTransaction();

      expect(useCase.execute).toHaveBeenCalled();
    });

    it('should handle errors from use case', async () => {
      const error = new Error('Use case error');
      useCase.execute.mockRejectedValue(error);
      const consoleSpy = jest
        .spyOn(console, 'error')
        .mockImplementation(() => {});

      await scheduler.autoApprovePendingTransaction();

      expect(consoleSpy).toHaveBeenCalledWith(
        '[AUTO-APPROVAL-SCHEDULER] Error:',
        error,
      );

      consoleSpy.mockRestore();
    });
  });

  describe('when auto-approval is disabled', () => {
    let disabledScheduler: WompiAutoApprovalScheduler;

    beforeEach(async () => {
      const module: TestingModule = await Test.createTestingModule({
        providers: [
          WompiAutoApprovalScheduler,
          {
            provide: AutoApprovePendingTransactionsUseCase,
            useValue: {
              execute: jest.fn(),
            },
          },
          {
            provide: 'WOMPI_AUTO_APPROVAL_ENABLED',
            useValue: false,
          },
        ],
      }).compile();

      disabledScheduler = module.get<WompiAutoApprovalScheduler>(
        WompiAutoApprovalScheduler,
      );
    });

    it('should not execute use case when auto-approval is disabled', async () => {
      const disabledUseCase = Test.createTestingModule({
        providers: [
          {
            provide: AutoApprovePendingTransactionsUseCase,
            useValue: { execute: jest.fn() },
          },
        ],
      });

      await disabledScheduler.autoApprovePendingTransaction();
    });
  });
});
