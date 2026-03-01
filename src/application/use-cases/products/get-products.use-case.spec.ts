import { Test, TestingModule } from '@nestjs/testing';
import { GetProductsUseCase } from './get-products.use-case';
import { Product } from 'src/domain/entities/product.entity';
import { Result } from 'src/shared/rop/result';

describe('GetProductsUseCase', () => {
  let useCase: GetProductsUseCase;
  let productRepository: any;

  beforeEach(async () => {
    productRepository = {
      findAll: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetProductsUseCase,
        {
          provide: 'ProductRepository',
          useValue: productRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetProductsUseCase>(GetProductsUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should return all products', async () => {
      const mockProducts = [
        new Product(
          '1',
          'Product 1',
          'Description 1',
          100,
          10,
          'http://example.com/1.jpg',
          new Date(),
          new Date(),
        ),
        new Product(
          '2',
          'Product 2',
          'Description 2',
          200,
          5,
          'http://example.com/2.jpg',
          new Date(),
          new Date(),
        ),
      ];

      productRepository.findAll.mockResolvedValue(mockProducts);

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(2);
        expect(result.value[0].name).toBe('Product 1');
        expect(result.value[1].name).toBe('Product 2');
      }
      expect(productRepository.findAll).toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      productRepository.findAll.mockResolvedValue([]);

      const result = await useCase.execute();

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toHaveLength(0);
      }
    });

    it('should propagate repository errors', async () => {
      const error = new Error('Database error');
      productRepository.findAll.mockRejectedValue(error);

      await expect(useCase.execute()).rejects.toThrow('Database error');
    });
  });
});
