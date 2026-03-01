import { ProductMapper } from './product.mapper';
import { ProductOrmEntity } from '../entities/product.orm-entity';
import { Product } from 'src/domain/entities/product.entity';

describe('ProductMapper', () => {
  const mockOrmProduct = {
    id: 'product-1',
    name: 'Test Product',
    description: 'Test Description',
    price: 100,
    stock: 10,
    imageUrl: 'http://example.com/image.jpg',
    createdAt: new Date(),
    updatedAt: new Date(),
  } as ProductOrmEntity;

  describe('toDomain', () => {
    it('should map ORM entity to domain entity', () => {
      const result = ProductMapper.toDomain(mockOrmProduct);

      expect(result).toBeInstanceOf(Product);
      expect(result.id).toBe(mockOrmProduct.id);
      expect(result.name).toBe(mockOrmProduct.name);
      expect(result.description).toBe(mockOrmProduct.description);
      expect(result.price).toBe(mockOrmProduct.price);
      expect(result.stock).toBe(mockOrmProduct.stock);
      expect(result.imageUrl).toBe(mockOrmProduct.imageUrl);
    });

    it('should convert price to number', () => {
      const ormProduct = { ...mockOrmProduct, price: '150' } as any;

      const result = ProductMapper.toDomain(ormProduct);

      expect(result.price).toBe(150);
      expect(typeof result.price).toBe('number');
    });

    it('should preserve dates', () => {
      const result = ProductMapper.toDomain(mockOrmProduct);

      expect(result.createdAt).toEqual(mockOrmProduct.createdAt);
      expect(result.updatedAt).toEqual(mockOrmProduct.updatedAt);
    });
  });

  describe('toOrm', () => {
    it('should map domain entity to ORM entity', () => {
      const domainProduct = new Product(
        mockOrmProduct.id,
        mockOrmProduct.name,
        mockOrmProduct.description,
        mockOrmProduct.price,
        mockOrmProduct.stock,
        mockOrmProduct.imageUrl,
        mockOrmProduct.createdAt,
        mockOrmProduct.updatedAt,
      );

      const result = ProductMapper.toOrm(domainProduct);

      expect(result).toBeInstanceOf(ProductOrmEntity);
      expect(result.id).toBe(domainProduct.id);
      expect(result.name).toBe(domainProduct.name);
      expect(result.description).toBe(domainProduct.description);
      expect(result.price).toBe(domainProduct.price);
      expect(result.stock).toBe(domainProduct.stock);
    });

    it('should preserve all properties', () => {
      const domainProduct = new Product(
        'custom-id',
        'Custom Product',
        'Custom Description',
        250,
        20,
        'http://example.com/custom.jpg',
        new Date(),
        new Date(),
      );

      const result = ProductMapper.toOrm(domainProduct);

      expect(result.id).toBe('custom-id');
      expect(result.name).toBe('Custom Product');
      expect(result.description).toBe('Custom Description');
      expect(result.price).toBe(250);
      expect(result.stock).toBe(20);
      expect(result.imageUrl).toBe('http://example.com/custom.jpg');
    });

    it('should handle zero price and stock', () => {
      const domainProduct = new Product(
        'id',
        'name',
        'desc',
        0,
        0,
        'url',
        new Date(),
        new Date(),
      );

      const result = ProductMapper.toOrm(domainProduct);

      expect(result.price).toBe(0);
      expect(result.stock).toBe(0);
    });
  });

  describe('round-trip mapping', () => {
    it('should correctly map from ORM to domain and back', () => {
      const ormProduct = ProductMapper.toOrm(
        ProductMapper.toDomain(mockOrmProduct),
      );

      expect(ormProduct.id).toBe(mockOrmProduct.id);
      expect(ormProduct.name).toBe(mockOrmProduct.name);
      expect(ormProduct.price).toBe(mockOrmProduct.price);
      expect(ormProduct.stock).toBe(mockOrmProduct.stock);
    });
  });
});
