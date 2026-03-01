import { Product } from './product.entity';
import {
  InvalidPriceError,
  InvalidStockError,
  InvalidQuantityError,
  InsufficientStockError,
} from '../errors';

describe('Product Entity', () => {
  const validProductData = {
    id: '1',
    name: 'Test Product',
    description: 'A test product',
    price: 100,
    stock: 10,
    imageUrl: 'http://example.com/image.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  };

  describe('constructor', () => {
    it('should create a product with valid data', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        validProductData.stock,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      expect(product.id).toBe(validProductData.id);
      expect(product.name).toBe(validProductData.name);
      expect(product.description).toBe(validProductData.description);
      expect(product.price).toBe(validProductData.price);
      expect(product.stock).toBe(validProductData.stock);
    });

    it('should throw InvalidPriceError when price is negative', () => {
      expect(() => {
        new Product(
          validProductData.id,
          validProductData.name,
          validProductData.description,
          -10,
          validProductData.stock,
          validProductData.imageUrl,
          validProductData.createdAt,
          validProductData.updatedAt,
        );
      }).toThrow(InvalidPriceError);
    });

    it('should throw InvalidStockError when stock is negative', () => {
      expect(() => {
        new Product(
          validProductData.id,
          validProductData.name,
          validProductData.description,
          validProductData.price,
          -5,
          validProductData.imageUrl,
          validProductData.createdAt,
          validProductData.updatedAt,
        );
      }).toThrow(InvalidStockError);
    });

    it('should allow zero price', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        0,
        validProductData.stock,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      expect(product.price).toBe(0);
    });

    it('should allow zero stock', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        0,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      expect(product.stock).toBe(0);
    });
  });

  describe('hasStock', () => {
    it('should return true when stock is greater than 0', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        5,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      expect(product.hasStock()).toBe(true);
    });

    it('should return false when stock is 0', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        0,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      expect(product.hasStock()).toBe(false);
    });
  });

  describe('decreaseStock', () => {
    it('should decrease stock by the given quantity', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        10,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      const result = product.decreaseStock(3);

      expect(result.ok).toBe(true);
      expect(product.stock).toBe(7);
    });

    it('should fail when quantity is 0', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        10,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      const result = product.decreaseStock(0);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidQuantityError);
      }
      expect(product.stock).toBe(10);
    });

    it('should fail when quantity is negative', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        10,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      const result = product.decreaseStock(-5);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidQuantityError);
      }
    });

    it('should fail when quantity exceeds stock', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        5,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      const result = product.decreaseStock(10);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InsufficientStockError);
      }
      expect(product.stock).toBe(5);
    });

    it('should decrease stock to 0', () => {
      const product = new Product(
        validProductData.id,
        validProductData.name,
        validProductData.description,
        validProductData.price,
        5,
        validProductData.imageUrl,
        validProductData.createdAt,
        validProductData.updatedAt,
      );

      const result = product.decreaseStock(5);

      expect(result.ok).toBe(true);
      expect(product.stock).toBe(0);
    });
  });
});
