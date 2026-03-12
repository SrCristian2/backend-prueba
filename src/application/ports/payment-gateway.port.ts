export interface PaymentGateway {
  charge(input: {
    amount: number;
    ivaFee: number;
    cardToken: string;
    customerEmail: string;
    acceptanceToken: string;
  }): Promise<
    | { status: 'APPROVED'; transactionId: string }
    | { status: 'PENDING'; transactionId: string }
    | { status: 'DECLINED' }
  >;
}
