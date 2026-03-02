import { Controller, Post, Body, Param } from '@nestjs/common';
import { HandleWompiWebhookUseCase } from 'src/application/use-cases/wompi/handle-wompi-webhook.use-case';

@Controller('webhooks')
export class WompiWebhookController {
  constructor(
    private readonly handleWebhook: HandleWompiWebhookUseCase,
  ) {}

  @Post('wompi')
  async handle(@Body() body: any) {
    await this.handleWebhook.execute(body);
    return { ok: true };
  }

  @Post('wompi/simulate/:transactionId')
  async simulateApproval(@Param('transactionId') transactionId: string) {
    const simulatedPayload = {
      data: {
        transaction: {
          id: transactionId,
          status: 'APPROVED',
          product_id: 'sim-product',
          quantity: 1,
          wompi_transaction_id: `wompi-sim-${Date.now()}`,
        },
      },
    };

    await this.handleWebhook.execute(simulatedPayload);
    return { ok: true, message: 'Transaction approved (simulated)' };
  }
}