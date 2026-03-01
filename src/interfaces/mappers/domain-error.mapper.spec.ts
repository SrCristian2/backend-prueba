import { mapDomainErrorToHttp } from './domain-error.mapper';
import {
  InvalidQuantityError,
  InsufficientStockError,
  ProductNotFoundError,
  InvalidCustomerEmailError,
  InvalidCustomerNameError,
  InvalidAddressError,
  InvalidPriceError,
  InvalidStockError,
  InvalidTransactionStateError,
} from 'src/domain/errors';

describe('mapDomainErrorToHttp', () => {
  it('should map InvalidQuantityError to 400 status', () => {
    const error = new InvalidQuantityError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe('INVALID_QUANTITY');
    expect(result.body.message).toBeDefined();
  });

  it('should map InsufficientStockError to 409 status', () => {
    const error = new InsufficientStockError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(409);
    expect(result.body.code).toBe('INSUFFICIENT_STOCK');
    expect(result.body.message).toBeDefined();
  });

  it('should map ProductNotFoundError to 404 status', () => {
    const error = new ProductNotFoundError('product-123');
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(404);
    expect(result.body.code).toBe('PRODUCT_NOT_FOUND');
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidCustomerEmailError to 400 status', () => {
    const error = new InvalidCustomerEmailError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidCustomerNameError to 400 status', () => {
    const error = new InvalidCustomerNameError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidAddressError to 400 status', () => {
    const error = new InvalidAddressError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidPriceError to 400 status', () => {
    const error = new InvalidPriceError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidStockError to 400 status', () => {
    const error = new InvalidStockError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should map InvalidTransactionStateError to 400 status (default)', () => {
    const error = new InvalidTransactionStateError();
    const result = mapDomainErrorToHttp(error);

    expect(result.status).toBe(400);
    expect(result.body.code).toBe(error.code);
    expect(result.body.message).toBeDefined();
  });

  it('should return correct structure for all error types', () => {
    const error = new InsufficientStockError();
    const result = mapDomainErrorToHttp(error);

    expect(result).toHaveProperty('status');
    expect(result).toHaveProperty('body');
    expect(result.body).toHaveProperty('message');
    expect(result.body).toHaveProperty('code');
  });

  it('should preserve error message', () => {
    const error = new ProductNotFoundError('test-product-id');
    const result = mapDomainErrorToHttp(error);

    expect(result.body.message).toBe(error.message);
  });
});
