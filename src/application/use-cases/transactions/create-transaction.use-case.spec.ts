import { Test, TestingModule } from '@nestjs/testing';
import { CreateTransactionUseCase } from './create-transaction.use-case';
import { Product } from 'src/domain/entities/product.entity';
import { Customer } from 'src/domain/entities/customer.entity';
import { Transaction } from 'src/domain/entities/transaction.entity';
import {
  ProductNotFoundError,
  InsufficientStockError,
} from 'src/domain/errors';

describe('CreateTransactionUseCase', () => {
  let useCase: CreateTransactionUseCase;
  let productRepository: any;
  let transactionRepository: any;
  let customerRepository: any;

  beforeEach(async () => {
    productRepository = {
      findById: jest.fn(),
    };

    transactionRepository = {
      save: jest.fn(),
    };

    customerRepository = {
      findByEmail: jest.fn(),
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        CreateTransactionUseCase,
        {
          provide: 'ProductRepository',
          useValue: productRepository,
        },
        {
          provide: 'TransactionRepository',
          useValue: transactionRepository,
        },
        {
          provide: 'CustomerRepository',
          useValue: customerRepository,
        },
      ],
    }).compile();

    useCase = module.get<CreateTransactionUseCase>(CreateTransactionUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const mockDto = {
      productId: '1',
      customerName: 'John Doe',
      customerEmail: 'john@example.com',
    };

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

    it('should create a transaction with an existing customer', async () => {
      const mockCustomer = Customer.fromPersistence({
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);

      const result = await useCase.execute(mockDto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.transactionId).toBeDefined();
      }
      expect(customerRepository.findByEmail).toHaveBeenCalledWith(
        mockDto.customerEmail,
      );
      expect(customerRepository.save).not.toHaveBeenCalled();
      expect(transactionRepository.save).toHaveBeenCalled();
    });

    it('should create a transaction with a new customer', async () => {
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findByEmail.mockResolvedValue(null);

      const result = await useCase.execute(mockDto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.transactionId).toBeDefined();
      }
      expect(customerRepository.save).toHaveBeenCalled();
      expect(transactionRepository.save).toHaveBeenCalled();
    });

    it('should fail when product is not found', async () => {
      productRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute(mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ProductNotFoundError);
      }
      expect(transactionRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when product has no stock', async () => {
      const noStockProduct = new Product(
        '1',
        'Product 1',
        'Description 1',
        100,
        0,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      productRepository.findById.mockResolvedValue(noStockProduct);

      const result = await useCase.execute(mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InsufficientStockError);
      }
      expect(transactionRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when invalid customer data prevents creation', async () => {
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findByEmail.mockResolvedValue(null);

      const invalidDto = {
        productId: '1',
        customerName: '',
        customerEmail: 'john@example.com',
      };

      const result = await useCase.execute(invalidDto);

      expect(result.ok).toBe(false);
    });

    it('should save transaction with correct amount', async () => {
      const mockCustomer = Customer.fromPersistence({
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);

      const result = await useCase.execute(mockDto);

      expect(result.ok).toBe(true);
      const savedTransaction = transactionRepository.save.mock.calls[0][0];
      expect(savedTransaction.amount).toBe(mockProduct.price);
    });

    it('should handle repository errors on save', async () => {
      const mockCustomer = Customer.fromPersistence({
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findByEmail.mockResolvedValue(mockCustomer);
      transactionRepository.save.mockRejectedValue(
        new Error('Database error'),
      );

      await expect(useCase.execute(mockDto)).rejects.toThrow(
        'Database error',
      );
    });
  });
});
