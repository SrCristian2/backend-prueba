import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { CustomerRepositoryOrm } from './customer.repository.typeorm';
import { CustomerOrmEntity } from '../entities/customer.orm-entity';
import { Customer } from 'src/domain/entities/customer.entity';

describe('CustomerRepositoryOrm', () => {
  let repository: CustomerRepositoryOrm;
  let typeOrmRepository: any;

  beforeEach(async () => {
    typeOrmRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CustomerRepositoryOrm,
        {
          provide: getRepositoryToken(CustomerOrmEntity),
          useValue: typeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<CustomerRepositoryOrm>(CustomerRepositoryOrm);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findByEmail', () => {
    it('should return a customer by email', async () => {
      const mockCustomer = {
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as CustomerOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockCustomer);

      const result = await repository.findByEmail('john@example.com');

      expect(result).toBeInstanceOf(Customer);
      expect(result?.name).toBe('John Doe');
      expect(result?.email).toBe('john@example.com');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { email: 'john@example.com' },
      });
    });

    it('should return null when customer is not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findByEmail('nonexistent@example.com');

      expect(result).toBeNull();
    });

    it('should handle different email formats', async () => {
      const mockCustomer = {
        id: 'customer-2',
        name: 'Jane Doe',
        email: 'jane+tag@example.co.uk',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as CustomerOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockCustomer);

      const result = await repository.findByEmail('jane+tag@example.co.uk');

      expect(result?.email).toBe('jane+tag@example.co.uk');
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findByEmail('john@example.com')).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('findById', () => {
    it('should return a customer by id', async () => {
      const mockCustomer = {
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as CustomerOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockCustomer);

      const result = await repository.findById('customer-1');

      expect(result).toBeInstanceOf(Customer);
      expect(result?.id).toBe('customer-1');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'customer-1' },
      });
    });

    it('should return null when customer is not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent-id');

      expect(result).toBeNull();
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findById('customer-1')).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('save', () => {
    it('should save a customer', async () => {
      const customerResult = Customer.create({
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
      });
      expect(customerResult.ok).toBe(true);
      if (!customerResult.ok) return;
      const customer = customerResult.value;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(customer);

      expect(typeOrmRepository.save).toHaveBeenCalled();
      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.id).toBe(customer.id);
      expect(savedEntity.name).toBe('John Doe');
      expect(savedEntity.email).toBe('john@example.com');
    });

    it('should handle save errors', async () => {
      const customerResult = Customer.create({
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
      });

      expect(customerResult.ok).toBe(true);
      if (!customerResult.ok) return;

      typeOrmRepository.save.mockRejectedValue(new Error('Save failed'));

      await expect(repository.save(customerResult.value)).rejects.toThrow(
        'Save failed',
      );
    });

    it('should save multiple customers', async () => {
      const customer1Result = Customer.create({
        id: 'customer-1',
        name: 'Customer 1',
        email: 'customer1@example.com',
        createdAt: new Date(),
      });

      const customer2Result = Customer.create({
        id: 'customer-2',
        name: 'Customer 2',
        email: 'customer2@example.com',
        createdAt: new Date(),
      });

      expect(customer1Result.ok).toBe(true);
      expect(customer2Result.ok).toBe(true);
      if (!customer1Result.ok || !customer2Result.ok) return;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(customer1Result.value);
      await repository.save(customer2Result.value);

      expect(typeOrmRepository.save).toHaveBeenCalledTimes(2);
    });
  });
});
