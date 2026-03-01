import { DeliveryMapper } from './delivery.mapper';
import { DeliveryOrmEntity } from '../entities/delivery.orm-entity';
import { Delivery } from 'src/domain/entities/delivery.entity';

describe('DeliveryMapper', () => {
  const mockOrmDelivery = {
    id: 'delivery-1',
    transactionId: 'transaction-1',
    address: '123 Main St',
    city: 'New York',
    country: 'USA',
    createdAt: new Date(),
  } as DeliveryOrmEntity;

  describe('toDomain', () => {
    it('should map ORM entity to domain entity', () => {
      const result = DeliveryMapper.toDomain(mockOrmDelivery);

      expect(result).toBeInstanceOf(Delivery);
      expect(result.id).toBe(mockOrmDelivery.id);
      expect(result.transactionId).toBe(mockOrmDelivery.transactionId);
      expect(result.address).toBe(mockOrmDelivery.address);
      expect(result.city).toBe(mockOrmDelivery.city);
      expect(result.country).toBe(mockOrmDelivery.country);
    });

    it('should preserve createdAt date', () => {
      const result = DeliveryMapper.toDomain(mockOrmDelivery);

      expect(result.createdAt).toEqual(mockOrmDelivery.createdAt);
    });

    it('should handle different delivery data', () => {
      const customOrmDelivery = {
        id: 'del-123',
        transactionId: 'tx-456',
        address: '456 Oak Avenue, Apt 10',
        city: 'Los Angeles',
        country: 'USA',
        createdAt: new Date('2024-02-01'),
      } as DeliveryOrmEntity;

      const result = DeliveryMapper.toDomain(customOrmDelivery);

      expect(result.id).toBe('del-123');
      expect(result.transactionId).toBe('tx-456');
      expect(result.address).toBe('456 Oak Avenue, Apt 10');
      expect(result.city).toBe('Los Angeles');
      expect(result.country).toBe('USA');
    });
  });

  describe('toOrm', () => {
    it('should map domain entity to ORM entity', () => {
      const domainDelivery = Delivery.fromPersistence({
        id: mockOrmDelivery.id,
        transactionId: mockOrmDelivery.transactionId,
        address: mockOrmDelivery.address,
        city: mockOrmDelivery.city,
        country: mockOrmDelivery.country,
        createdAt: mockOrmDelivery.createdAt,
      });

      const result = DeliveryMapper.toOrm(domainDelivery);

      expect(result).toBeInstanceOf(DeliveryOrmEntity);
      expect(result.id).toBe(domainDelivery.id);
      expect(result.transactionId).toBe(domainDelivery.transactionId);
      expect(result.address).toBe(domainDelivery.address);
      expect(result.city).toBe(domainDelivery.city);
      expect(result.country).toBe(domainDelivery.country);
    });

    it('should preserve all address details', () => {
      const domainDelivery = Delivery.fromPersistence({
        id: 'del-789',
        transactionId: 'tx-789',
        address: '789 Elm Street, Suite 200',
        city: 'Chicago',
        country: 'USA',
        createdAt: new Date(),
      });

      const result = DeliveryMapper.toOrm(domainDelivery);

      expect(result.id).toBe('del-789');
      expect(result.address).toBe('789 Elm Street, Suite 200');
      expect(result.city).toBe('Chicago');
      expect(result.country).toBe('USA');
    });
  });

  describe('round-trip mapping', () => {
    it('should correctly map from ORM to domain and back', () => {
      const ormDelivery = DeliveryMapper.toOrm(
        DeliveryMapper.toDomain(mockOrmDelivery),
      );

      expect(ormDelivery.id).toBe(mockOrmDelivery.id);
      expect(ormDelivery.transactionId).toBe(mockOrmDelivery.transactionId);
      expect(ormDelivery.address).toBe(mockOrmDelivery.address);
      expect(ormDelivery.city).toBe(mockOrmDelivery.city);
      expect(ormDelivery.country).toBe(mockOrmDelivery.country);
    });

    it('should handle complex addresses in round-trip', () => {
      const complexDelivery = {
        ...mockOrmDelivery,
        address: '123 Very Long Address Street, Building A, Floor 5, Unit 501',
        city: 'San Francisco',
        country: 'United States',
      };

      const result = DeliveryMapper.toOrm(
        DeliveryMapper.toDomain(complexDelivery),
      );

      expect(result.address).toBe(complexDelivery.address);
      expect(result.city).toBe(complexDelivery.city);
      expect(result.country).toBe(complexDelivery.country);
    });
  });
});
