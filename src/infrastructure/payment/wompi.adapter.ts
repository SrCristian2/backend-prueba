import axios from 'axios';
import * as crypto from 'crypto';
import { Injectable } from '@nestjs/common';
import { PaymentGateway } from 'src/application/ports/payment-gateway.port';

@Injectable()
export class WompiAdapter implements PaymentGateway {
  private readonly baseUrl = process.env.WOMPI_SANDBOX_URL;
  private readonly privateKey = process.env.WOMPI_PRIVATE_KEY;
  private readonly integrityKey = process.env.WOMPI_INTEGRITY_KEY;

  private generateSignature(
    reference: string,
    amountInCents: number,
    currency: string,
  ): string {
    const data = `${reference}${amountInCents}${currency}${this.integrityKey?.trim()}`;

    return crypto.createHash('sha256').update(data, 'utf8').digest('hex');
  }

  async charge(input: {
    amount: number;
    ivaFee: number;
    cardToken: string;
    customerEmail: string;
    acceptanceToken: string;
    reference?: string;
  }): Promise<
    | { status: 'APPROVED'; transactionId: string }
    | { status: 'PENDING'; transactionId: string }
    | { status: 'DECLINED' }
  > {
    try {
      const amountInCents = Math.round(input.amount * 100);

      const reference = input.reference || `ref-${Date.now()}`;

      const signature = this.generateSignature(reference, amountInCents, 'COP');
      const response = await axios.post(
        `${this.baseUrl}/transactions`,
        {
          amount_in_cents: amountInCents,
          currency: 'COP',
          customer_email: input.customerEmail,
          reference,
          acceptance_token: input.acceptanceToken,
          taxes: [{ type: 'VAT', amount_in_cents: input.ivaFee }],
          payment_method: {
            type: 'CARD',
            installments: 1,
            token: input.cardToken,
          },

          signature,
        },
        {
          headers: {
            Authorization: `Bearer ${this.privateKey}`,
            'Content-Type': 'application/json',
          },
        },
      );

      const wompiStatus = response.data.data.status;
      const transactionId = response.data.data.id;

      if (wompiStatus === 'APPROVED') {
        return {
          status: 'APPROVED',
          transactionId,
        };
      }

      if (wompiStatus === 'PENDING') {
        return {
          status: 'PENDING',
          transactionId,
        };
      }

      return { status: 'DECLINED' };
    } catch (error) {
      console.error(
        'Error processing payment with Wompi:',
        JSON.stringify(error.response?.data, null, 2),
      );

      return { status: 'DECLINED' };
    }
  }
}
