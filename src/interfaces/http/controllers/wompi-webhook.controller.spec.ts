import { Test, TestingModule } from '@nestjs/testing';
import { WompiWebhookController } from './wompi-webhook.controller';
import { HandleWompiWebhookUseCase } from 'src/application/use-cases/wompi/handle-wompi-webhook.use-case';

describe('WompiWebhookController', () => {
  let controller: WompiWebhookController;
  let useCase: jest.Mocked<HandleWompiWebhookUseCase>;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [WompiWebhookController],
      providers: [
        {
          provide: HandleWompiWebhookUseCase,
          useValue: {
            execute: jest.fn(),
          },
        },
      ],
    }).compile();

    controller = module.get<WompiWebhookController>(WompiWebhookController);
    useCase = module.get(
      HandleWompiWebhookUseCase,
    ) as jest.Mocked<HandleWompiWebhookUseCase>;
  });

  describe('handle', () => {
    it('should call useCase.execute with webhook body', async () => {
      const mockBody = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      useCase.execute.mockResolvedValue(undefined);

      const result = await controller.handle(mockBody);

      expect(useCase.execute).toHaveBeenCalledWith(mockBody);
      expect(result).toEqual({ ok: true });
    });

    it('should return error if useCase throws', async () => {
      const mockBody = {
        data: {
          transaction: {
            id: 'tx-123',
            status: 'APPROVED',
            product_id: 'prod-123',
            quantity: 1,
            wompi_transaction_id: 'wompi-123',
          },
        },
      };

      const error = new Error('Processing error');
      useCase.execute.mockRejectedValue(error);

      await expect(controller.handle(mockBody)).rejects.toThrow('Processing error');
    });
  });

  describe('simulateApproval', () => {
    it('should simulate transaction approval', async () => {
      const transactionId = 'tx-123';
      useCase.execute.mockResolvedValue(undefined);

      const result = await controller.simulateApproval(transactionId);

      expect(useCase.execute).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            transaction: expect.objectContaining({
              id: transactionId,
              status: 'APPROVED',
              wompi_transaction_id: expect.stringContaining('wompi-sim-'),
            }),
          }),
        }),
      );
      expect(result).toEqual({
        ok: true,
        message: 'Transaction approved (simulated)',
      });
    });

    it('should throw error if useCase fails during simulation', async () => {
      const transactionId = 'tx-123';
      useCase.execute.mockRejectedValue(new Error('Simulation failed'));

      await expect(controller.simulateApproval(transactionId)).rejects.toThrow(
        'Simulation failed',
      );
    });
  });
});