import { CustomerMapper } from './customer.mapper';
import { CustomerOrmEntity } from '../entities/customer.orm-entity';
import { Customer } from 'src/domain/entities/customer.entity';

describe('CustomerMapper', () => {
  const mockOrmCustomer = {
    id: 'customer-1',
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as CustomerOrmEntity;

  describe('toDomain', () => {
    it('should map ORM entity to domain entity', () => {
      const result = CustomerMapper.toDomain(mockOrmCustomer);

      expect(result).toBeInstanceOf(Customer);
      expect(result.id).toBe(mockOrmCustomer.id);
      expect(result.name).toBe(mockOrmCustomer.name);
      expect(result.email).toBe(mockOrmCustomer.email);
    });

    it('should preserve dates', () => {
      const result = CustomerMapper.toDomain(mockOrmCustomer);

      expect(result.createdAt).toEqual(mockOrmCustomer.createdAt);
      expect(result.updatedAt).toEqual(mockOrmCustomer.updatedAt);
    });

    it('should handle different customer data', () => {
      const customOrmCustomer = {
        id: 'cust-123',
        name: 'Jane Smith',
        email: 'jane@test.com',
        createdAt: new Date('2024-01-01'),
        updatedAt: new Date('2024-01-15'),
      } as CustomerOrmEntity;

      const result = CustomerMapper.toDomain(customOrmCustomer);

      expect(result.id).toBe('cust-123');
      expect(result.name).toBe('Jane Smith');
      expect(result.email).toBe('jane@test.com');
    });
  });

  describe('toOrm', () => {
    it('should map domain entity to ORM entity', () => {
      const domainCustomer = Customer.fromPersistence({
        id: mockOrmCustomer.id,
        name: mockOrmCustomer.name,
        email: mockOrmCustomer.email,
        createdAt: mockOrmCustomer.createdAt,
        updatedAt: mockOrmCustomer.updatedAt,
      });

      const result = CustomerMapper.toOrm(domainCustomer);

      expect(result).toBeInstanceOf(CustomerOrmEntity);
      expect(result.id).toBe(domainCustomer.id);
      expect(result.name).toBe(domainCustomer.name);
      expect(result.email).toBe(domainCustomer.email);
    });

    it('should preserve all properties', () => {
      const domainCustomer = Customer.fromPersistence({
        id: 'custom-id',
        name: 'Bob Johnson',
        email: 'bob@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const result = CustomerMapper.toOrm(domainCustomer);

      expect(result.id).toBe('custom-id');
      expect(result.name).toBe('Bob Johnson');
      expect(result.email).toBe('bob@example.com');
    });
  });

  describe('round-trip mapping', () => {
    it('should correctly map from ORM to domain and back', () => {
      const ormCustomer = CustomerMapper.toOrm(
        CustomerMapper.toDomain(mockOrmCustomer),
      );

      expect(ormCustomer.id).toBe(mockOrmCustomer.id);
      expect(ormCustomer.name).toBe(mockOrmCustomer.name);
      expect(ormCustomer.email).toBe(mockOrmCustomer.email);
    });
  });
});
