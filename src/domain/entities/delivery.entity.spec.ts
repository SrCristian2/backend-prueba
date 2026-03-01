import { Delivery } from './delivery.entity';
import { InvalidAddressError } from '../errors';

describe('Delivery Entity', () => {
  const validDeliveryData = {
    id: 'delivery-1',
    transactionId: 'transaction-1',
    address: '123 Main St',
    city: 'New York',
    country: 'USA',
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should create a delivery with valid data', () => {
      const result = Delivery.create(validDeliveryData);

      expect(result.ok).toBe(true);
      if (result.ok) {
        const delivery = result.value;
        expect(delivery.id).toBe(validDeliveryData.id);
        expect(delivery.transactionId).toBe(validDeliveryData.transactionId);
        expect(delivery.address).toBe(validDeliveryData.address);
        expect(delivery.city).toBe(validDeliveryData.city);
        expect(delivery.country).toBe(validDeliveryData.country);
      }
    });

    it('should fail when address is empty', () => {
      const result = Delivery.create({
        ...validDeliveryData,
        address: '',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidAddressError);
      }
    });

    it('should fail when address is only whitespace', () => {
      const result = Delivery.create({
        ...validDeliveryData,
        address: '   ',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidAddressError);
      }
    });

    it('should accept valid address with numbers and special characters', () => {
      const result = Delivery.create({
        ...validDeliveryData,
        address: '123 Oak Street, Apt 45B',
      });

      expect(result.ok).toBe(true);
    });
  });

  describe('fromPersistence', () => {
    it('should create a delivery from persistence data', () => {
      const persistenceData = {
        id: 'delivery-1',
        transactionId: 'transaction-1',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        createdAt: new Date(),
      };

      const delivery = Delivery.fromPersistence(persistenceData);

      expect(delivery.id).toBe(persistenceData.id);
      expect(delivery.transactionId).toBe(persistenceData.transactionId);
      expect(delivery.address).toBe(persistenceData.address);
    });
  });
});
