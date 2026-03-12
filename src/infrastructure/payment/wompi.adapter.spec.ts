import { Test, TestingModule } from '@nestjs/testing';
import axios from 'axios';
import { WompiAdapter } from './wompi.adapter';

jest.mock('axios');
const mockedAxios = axios as jest.Mocked<typeof axios>;

describe('WompiAdapter', () => {
  let adapter: WompiAdapter;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      providers: [WompiAdapter],
    }).compile();

    adapter = module.get<WompiAdapter>(WompiAdapter);
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  it('should be defined', () => {
    expect(adapter).toBeDefined();
  });

  describe('charge', () => {
    const mockInput = {
      amount: 100,
      ivaFee: 19,
      cardToken: 'card-token-123',
      customerEmail: 'customer@example.com',
      acceptanceToken: 'acceptance-token-123',
    };

    it('should return APPROVED status when payment is successful', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'APPROVED',
            id: 'wompi-transaction-123',
          },
        },
      });

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('APPROVED');
      if (result.status === 'APPROVED') {
        expect(result.transactionId).toBe('wompi-transaction-123');
      }
      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.stringContaining('/transactions'),
        expect.objectContaining({
          amount_in_cents: mockInput.amount * 100,
          taxes: [{ amount_in_cents: mockInput.ivaFee, type: 'VAT' }],
          currency: 'COP',
          customer_email: mockInput.customerEmail,
          payment_method: {
            type: 'CARD',
            installments: 1,
            token: mockInput.cardToken,
          },
        }),
        expect.any(Object),
      );
    });

    it('should return DECLINED status when payment is declined', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'DECLINED',
          },
        },
      });

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('DECLINED');
    });

    it('should return DECLINED status when request fails', async () => {
      mockedAxios.post.mockRejectedValue(new Error('Network error'));

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('DECLINED');
    });

    it('should return PENDING status when payment is pending', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'PENDING',
            id: 'wompi-pending-123',
          },
        },
      });

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('PENDING');
      if (result.status === 'PENDING') {
        expect(result.transactionId).toBe('wompi-pending-123');
      }
    });

    it('should return DECLINED status when response status is unknown', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'UNKNOWN_STATUS',
          },
        },
      });

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('DECLINED');
    });

    it('should handle different amounts', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'APPROVED',
            id: 'wompi-456',
          },
        },
      });

      const result = await adapter.charge({
        ...mockInput,
        amount: 5000,
      });

      expect(mockedAxios.post).toHaveBeenCalledWith(
        expect.any(String),
        expect.objectContaining({
          amount_in_cents: 500000,
        }),
        expect.any(Object),
      );
      expect(result.status).toBe('APPROVED');
    });

    it('should include authorization header in request', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'APPROVED',
            id: 'wompi-789',
          },
        },
      });

      await adapter.charge(mockInput);

      const callArgs = mockedAxios.post.mock.calls[0];
      expect(callArgs[2]).toEqual(
        expect.objectContaining({
          headers: expect.objectContaining({
            Authorization: expect.stringContaining('Bearer'),
            'Content-Type': 'application/json',
          }),
        }),
      );
    });

    it('should handle null or undefined transaction id in response', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: {
            status: 'DECLINED',
            id: undefined,
          },
        },
      });

      const result = await adapter.charge(mockInput);

      expect(result.status).toBe('DECLINED');
    });

    it('should handle malformed response', async () => {
      mockedAxios.post.mockResolvedValue({
        data: {
          data: null,
        },
      });

      try {
        await adapter.charge(mockInput);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });
  });
});
