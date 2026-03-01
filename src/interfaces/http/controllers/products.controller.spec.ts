import { Test, TestingModule } from '@nestjs/testing';
import { HttpException } from '@nestjs/common';
import { ProductsController } from './products.controller';
import { GetProductsUseCase } from 'src/application/use-cases/products/get-products.use-case';
import { GetProductByIdUseCase } from 'src/application/use-cases/products/get-product-by-id.use-case';
import { Product } from 'src/domain/entities/product.entity';
import { ProductNotFoundError } from 'src/domain/errors';

describe('ProductsController', () => {
  let controller: ProductsController;
  let getProductsUseCase: any;
  let getProductByIdUseCase: any;

  beforeEach(async () => {
    getProductsUseCase = {
      execute: jest.fn(),
    };

    getProductByIdUseCase = {
      execute: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [ProductsController],
      providers: [
        {
          provide: GetProductsUseCase,
          useValue: getProductsUseCase,
        },
        {
          provide: GetProductByIdUseCase,
          useValue: getProductByIdUseCase,
        },
      ],
    }).compile();

    controller = module.get<ProductsController>(ProductsController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('findAll', () => {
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

      getProductsUseCase.execute.mockResolvedValue({
        ok: true,
        value: mockProducts,
      });

      const result = await controller.findAll();

      expect(result).toHaveLength(2);
      expect(result[0].name).toBe('Product 1');
      expect(getProductsUseCase.execute).toHaveBeenCalled();
    });

    it('should return empty array when no products exist', async () => {
      getProductsUseCase.execute.mockResolvedValue({
        ok: true,
        value: [],
      });

      const result = await controller.findAll();

      expect(result).toHaveLength(0);
    });

    it('should throw HttpException when use case fails', async () => {
      getProductsUseCase.execute.mockResolvedValue({
        ok: false,
        error: new ProductNotFoundError('1'),
      });

      await expect(controller.findAll()).rejects.toThrow(HttpException);
    });
  });

  describe('findById', () => {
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

      getProductByIdUseCase.execute.mockResolvedValue({
        ok: true,
        value: mockProduct,
      });

      const result = await controller.findById('1');

      expect(result.name).toBe('Product 1');
      expect(getProductByIdUseCase.execute).toHaveBeenCalledWith('1');
    });

    it('should throw HttpException when product is not found', async () => {
      getProductByIdUseCase.execute.mockResolvedValue({
        ok: false,
        error: new ProductNotFoundError('99'),
      });

      await expect(controller.findById('99')).rejects.toThrow(HttpException);
    });

    it('should handle different product ids', async () => {
      const mockProduct = new Product(
        'uuid-123',
        'Test Product',
        'Test Desc',
        50,
        20,
        'http://example.com/test.jpg',
        new Date(),
        new Date(),
      );

      getProductByIdUseCase.execute.mockResolvedValue({
        ok: true,
        value: mockProduct,
      });

      const result = await controller.findById('uuid-123');

      expect(result.id).toBe('uuid-123');
      expect(getProductByIdUseCase.execute).toHaveBeenCalledWith('uuid-123');
    });
  });
});
