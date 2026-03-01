import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { ProductRepositoryTypeOrm } from './product.repository.typeorm';
import { ProductOrmEntity } from '../entities/product.orm-entity';
import { Product } from 'src/domain/entities/product.entity';

describe('ProductRepositoryTypeOrm', () => {
  let repository: ProductRepositoryTypeOrm;
  let typeOrmRepository: any;

  beforeEach(async () => {
    typeOrmRepository = {
      find: jest.fn(),
      findOne: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProductRepositoryTypeOrm,
        {
          provide: getRepositoryToken(ProductOrmEntity),
          useValue: typeOrmRepository,
        },
      ],
    }).compile();

    repository = module.get<ProductRepositoryTypeOrm>(ProductRepositoryTypeOrm);
  });

  it('should be defined', () => {
    expect(repository).toBeDefined();
  });

  describe('findAll', () => {
    it('should return all products', async () => {
      const mockProducts = [
        {
          id: '1',
          name: 'Product 1',
          description: 'Description 1',
          price: 100,
          stock: 10,
          imageUrl: 'http://example.com/1.jpg',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
        {
          id: '2',
          name: 'Product 2',
          description: 'Description 2',
          price: 200,
          stock: 5,
          imageUrl: 'http://example.com/2.jpg',
          createdAt: new Date(),
          updatedAt: new Date(),
        },
      ] as ProductOrmEntity[];

      typeOrmRepository.find.mockResolvedValue(mockProducts);

      const result = await repository.findAll();

      expect(result).toHaveLength(2);
      expect(result[0]).toBeInstanceOf(Product);
      expect(result[1]).toBeInstanceOf(Product);
      expect(typeOrmRepository.find).toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      typeOrmRepository.find.mockResolvedValue([]);

      const result = await repository.findAll();

      expect(result).toHaveLength(0);
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.find.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findAll()).rejects.toThrow('Database error');
    });
  });

  describe('findById', () => {
    it('should return a product by id', async () => {
      const mockProduct = {
        id: '1',
        name: 'Product 1',
        description: 'Description 1',
        price: 100,
        stock: 10,
        imageUrl: 'http://example.com/1.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ProductOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockProduct);

      const result = await repository.findById('1');

      expect(result).toBeInstanceOf(Product);
      expect(result?.name).toBe('Product 1');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: '1' },
      });
    });

    it('should return null when product is not found', async () => {
      typeOrmRepository.findOne.mockResolvedValue(null);

      const result = await repository.findById('nonexistent');

      expect(result).toBeNull();
    });

    it('should handle different product ids', async () => {
      const mockProduct = {
        id: 'uuid-123',
        name: 'Test Product',
        description: 'Test',
        price: 50,
        stock: 20,
        imageUrl: 'http://example.com/test.jpg',
        createdAt: new Date(),
        updatedAt: new Date(),
      } as ProductOrmEntity;

      typeOrmRepository.findOne.mockResolvedValue(mockProduct);

      const result = await repository.findById('uuid-123');

      expect(result?.id).toBe('uuid-123');
      expect(typeOrmRepository.findOne).toHaveBeenCalledWith({
        where: { id: 'uuid-123' },
      });
    });

    it('should handle repository errors', async () => {
      typeOrmRepository.findOne.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(repository.findById('1')).rejects.toThrow('Database error');
    });
  });

  describe('save', () => {
    it('should save a product', async () => {
      const product = new Product(
        '1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(product);

      expect(typeOrmRepository.save).toHaveBeenCalled();
      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.id).toBe(product.id);
      expect(savedEntity.name).toBe(product.name);
    });

    it('should handle save errors', async () => {
      const product = new Product(
        '1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      typeOrmRepository.save.mockRejectedValue(new Error('Save failed'));

      await expect(repository.save(product)).rejects.toThrow('Save failed');
    });

    it('should save updated product', async () => {
      const product = new Product(
        '1',
        'Updated Product',
        'Updated Description',
        150,
        8,
        'http://example.com/updated.jpg',
        new Date(),
        new Date(),
      );

      typeOrmRepository.save.mockResolvedValue({});

      await repository.save(product);

      const savedEntity = typeOrmRepository.save.mock.calls[0][0];
      expect(savedEntity.name).toBe('Updated Product');
      expect(savedEntity.price).toBe(150);
      expect(savedEntity.stock).toBe(8);
    });
  });
});
