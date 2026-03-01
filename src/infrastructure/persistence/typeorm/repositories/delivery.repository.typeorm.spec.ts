import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { DeliveryRepositoryOrm } from './delivery.repository.typeorm';
import { DeliveryOrmEntity } from '../entities/delivery.orm-entity';
import { Delivery } from 'src/domain/entities/delivery.entity';

describe('DeliveryRepositoryOrm', () => {
  let repository: DeliveryRepositoryOrm;
  let typeOrmRepository: any;

  beforeEach(async () => {
    typeOrmRepository = {
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        DeliveryRepositoryOrm,
        {
          provide: getRepositoryToken(DeliveryOrmEntity),
          useValue: typeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<DeliveryRepositoryOrm>(DeliveryRepositoryOrm);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findById', () => {
    it('should return a delivery by id', async () => {
      const mockDelivery = {
        id: 'delivery-1',
        transactionId: 'transaction-1',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        createdAt: new Date(),
      } as DeliveryOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockDelivery);

      const result = await repository.findById('delivery-1');

      expect(result).toBeInstanceOf(Delivery);
      expect(result?.id).toBe('delivery-1');
      expect(result?.address).toBe('123 Main St');
      expect(result?.city).toBe('New York');
      expect(result?.country).toBe('USA');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'delivery-1' },
      });
    });

    it('should return null when delivery is not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle different delivery data', async () => {
      const mockDelivery = {
        id: 'del-456',
        transactionId: 'tx-456',
        address: '456 Oak Avenue, Apt 10',
        city: 'Los Angeles',
        country: 'USA',
        createdAt: new Date(),
      } as DeliveryOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockDelivery);

      const result = await repository.findById('del-456');

      expect(result?.address).toBe('456 Oak Avenue, Apt 10');
      expect(result?.transactionId).toBe('tx-456');
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findById('delivery-1')).rejects.toThrow(
        'Database error',
      );
    });
  });

  describe('save', () => {
    it('should save a delivery', async () => {
      const deliveryResult = Delivery.create({
        id: 'delivery-1',
        transactionId: 'transaction-1',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        createdAt: new Date(),
      });
      expect(deliveryResult.ok).toBe(true);
      if (!deliveryResult.ok) return;
      const delivery = deliveryResult.value;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(delivery);

      expect(typeOrmRepository.save).toHaveBeenCalled();
      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.id).toBe(delivery.id);
      expect(savedEntity.address).toBe('123 Main St');
      expect(savedEntity.city).toBe('New York');
    });

    it('should save delivery with complex address', async () => {
      const deliveryResult = Delivery.create({
        id: 'delivery-2',
        transactionId: 'transaction-2',
        address: '789 Elm Street, Suite 200, Building A',
        city: 'Chicago',
        country: 'USA',
        createdAt: new Date(),
      });

      expect(deliveryResult.ok).toBe(true);
      if (!deliveryResult.ok) return;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(deliveryResult.value);

      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.address).toBe('789 Elm Street, Suite 200, Building A');
    });

    it('should handle save errors', async () => {
      const deliveryResult = Delivery.create({
        id: 'delivery-1',
        transactionId: 'transaction-1',
        address: '123 Main St',
        city: 'New York',
        country: 'USA',
        createdAt: new Date(),
      });

      expect(deliveryResult.ok).toBe(true);
      if (!deliveryResult.ok) return;

      typeOrmRepository.save.mockRejectedValue(new Error('Save failed'));

      await expect(repository.save(deliveryResult.value)).rejects.toThrow(
        'Save failed',
      );
    });

    it('should save multiple deliveries', async () => {
      const delivery1Result = Delivery.create({
        id: 'delivery-1',
        transactionId: 'transaction-1',
        address: 'Address 1',
        city: 'City 1',
        country: 'Country 1',
        createdAt: new Date(),
      });

      const delivery2Result = Delivery.create({
        id: 'delivery-2',
        transactionId: 'transaction-2',
        address: 'Address 2',
        city: 'City 2',
        country: 'Country 2',
        createdAt: new Date(),
      });

      expect(delivery1Result.ok).toBe(true);
      expect(delivery2Result.ok).toBe(true);
      if (!delivery1Result.ok || !delivery2Result.ok) return;

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(delivery1Result.value);
      await repository.save(delivery2Result.value);

      expect(typeOrmRepository.save).toHaveBeenCalledTimes(2);
    });
  });
});
