import { Test, TestingModule } from '@nestjs/testing';
import { GetProductByIdUseCase } from './get-product-by-id.use-case';
import { Product } from 'src/domain/entities/product.entity';
import { ProductNotFoundError } from 'src/domain/errors';

describe('GetProductByIdUseCase', () => {
  let useCase: GetProductByIdUseCase;
  let productRepository: any;

  beforeEach(async () => {
    productRepository = {
      findById: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        GetProductByIdUseCase,
        {
          provide: 'ProductRepository',
          useValue: productRepository,
        },
      ],
    }).compile();

    useCase = module.get<GetProductByIdUseCase>(GetProductByIdUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    it('should return a product by id', async () => {
      const mockProduct = new Product(
        '1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      productRepository.findById.mockResolvedValue(mockProduct);

      const result = await useCase.execute('1');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.name).toBe('Product 1');
        expect(result.value.price).toBe(100);
      }
      expect(productRepository.findById).toHaveBeenCalledWith('1');
    });

    it('should fail when product is not found', async () => {
      productRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute('99');

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ProductNotFoundError);
      }
      expect(productRepository.findById).toHaveBeenCalledWith('99');
    });

    it('should handle repository errors', async () => {
      const error = new Error('Database error');
      productRepository.findById.mockRejectedValue(error);

      await expect(useCase.execute('1')).rejects.toThrow('Database error');
    });

    it('should work with different product ids', async () => {
      const mockProduct = new Product(
        'uuid-123',
        'Product Test',
        'Test Desc',
        50,
        20,
        'http://example.com/test.jpg',
        new Date(),
        new Date(),
      );

      productRepository.findById.mockResolvedValue(mockProduct);

      const result = await useCase.execute('uuid-123');

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.id).toBe('uuid-123');
      }
    });
  });
});
