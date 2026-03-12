import { Test, TestingModule } from '@nestjs/testing';
import { ProcessPaymentUseCase } from './process-payment.use-case';
import { Product } from 'src/domain/entities/product.entity';
import { Customer } from 'src/domain/entities/customer.entity';
import { Transaction } from 'src/domain/entities/transaction.entity';
import { Delivery } from 'src/domain/entities/delivery.entity';
import { TransactionStatus } from 'src/domain/enums/transaction-status.enum';
import { Result } from 'src/shared/rop/result';
import {
  InvalidTransactionStateError,
  ProductNotFoundError,
  InsufficientStockError,
  InvalidQuantityError,
  InvalidAddressError,
} from 'src/domain/errors';

describe('ProcessPaymentUseCase', () => {
  let useCase: ProcessPaymentUseCase;
  let transactionRepository: any;
  let productRepository: any;
  let customerRepository: any;
  let paymentGateway: any;
  let deliveryRepository: any;

  beforeEach(async () => {
    transactionRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };

    productRepository = {
      findById: jest.fn(),
      save: jest.fn(),
    };

    customerRepository = {
      findById: jest.fn(),
    };

    paymentGateway = {
      charge: jest.fn(),
    };

    deliveryRepository = {
      save: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ProcessPaymentUseCase,
        {
          provide: 'TransactionRepository',
          useValue: transactionRepository,
        },
        {
          provide: 'ProductRepository',
          useValue: productRepository,
        },
        {
          provide: 'CustomerRepository',
          useValue: customerRepository,
        },
        {
          provide: 'PaymentGateway',
          useValue: paymentGateway,
        },
        {
          provide: 'DeliveryRepository',
          useValue: deliveryRepository,
        },
      ],
    }).compile();

    useCase = module.get<ProcessPaymentUseCase>(ProcessPaymentUseCase);
  });

  it('should be defined', () => {
    expect(useCase).toBeDefined();
  });

  describe('execute', () => {
    const mockDto = {
      cardToken: 'card-token-123',
      address: '123 Main St',
      city: 'New York',
      country: 'USA',
      acceptanceToken: 'acceptance-token-123',
    };

    const transactionId = 'transaction-1';

    const mockTransaction = Transaction.fromPersistence({
      id: 'transaction-1',
      productId: 'product-1',
      customerId: 'customer-1',
      amount: 100,
      ivaFee: 19,
      status: TransactionStatus.PENDING,
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    const mockProduct = new Product(
      'product-1',
      'Product 1',
      'Description 1',
      100,
      10,
      'http://example.com/1.jpg',
      new Date(),
      new Date(),
    );

    const mockCustomer = Customer.fromPersistence({
      id: 'customer-1',
      name: 'John Doe',
      email: 'john@example.com',
      createdAt: new Date(),
      updatedAt: new Date(),
    });

    it('should approve payment and save all entities when payment is successful', async () => {
      transactionRepository.findById.mockResolvedValue(mockTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: mockTransaction.ivaFee,
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.status).toBe('APPROVED');
      }
      expect(productRepository.save).toHaveBeenCalled();
      expect(transactionRepository.save).toHaveBeenCalled();
      expect(deliveryRepository.save).toHaveBeenCalled();
    });

    it('should decline and save transaction when payment is declined', async () => {
      const declinedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(declinedTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'DECLINED',
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.status).toBe('DECLINED');
      }
      expect(transactionRepository.save).toHaveBeenCalled();
      expect(deliveryRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when transaction is not found', async () => {
      transactionRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    it('should fail when transaction is not in PENDING status', async () => {
      const approvedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.APPROVED,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(approvedTransaction);

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    it('should fail when product is not found', async () => {
      const newTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(newTransaction);
      productRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(ProductNotFoundError);
      }
      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    it('should fail when product has no stock', async () => {
      const noStockProduct = new Product(
        'product-1',
        'Product 1',
        'Description 1',
        100,
        0,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      const newTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(newTransaction);
      productRepository.findById.mockResolvedValue(noStockProduct);

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InsufficientStockError);
      }
      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    it('should fail when customer is not found', async () => {
      transactionRepository.findById.mockResolvedValue(mockTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(null);

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
      expect(paymentGateway.charge).not.toHaveBeenCalled();
    });

    it('should decrease stock by 1 on successful payment', async () => {
      const clonedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const clonedProduct = new Product(
        'product-1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      transactionRepository.findById.mockResolvedValue(clonedTransaction);
      productRepository.findById.mockResolvedValue(clonedProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: clonedTransaction.ivaFee,
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(true);
      expect(clonedProduct.stock).toBe(9);
    });

    it('should handle payment gateway errors gracefully', async () => {
      const newTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(newTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockRejectedValue(new Error('Gateway error'));

      try {
        await useCase.execute(transactionId, mockDto);
      } catch (error) {
        expect(error).toBeDefined();
      }
    });

    it('should call payment gateway with correct parameters', async () => {
      const newTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(newTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: newTransaction.ivaFee,
      });

      await useCase.execute(transactionId, mockDto);

      expect(paymentGateway.charge).toHaveBeenCalledWith({
        amount: newTransaction.amount,
        cardToken: mockDto.cardToken,
        customerEmail: mockCustomer.email,
        acceptanceToken: mockDto.acceptanceToken,
        ivaFee: newTransaction.ivaFee,
      });
    });

    it('should fail when transaction.decline() fails', async () => {
      const declinedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      jest
        .spyOn(declinedTransaction, 'decline')
        .mockReturnValue(Result.fail(new InvalidTransactionStateError()));

      transactionRepository.findById.mockResolvedValue(declinedTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'DECLINED',
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
    });

    it('should fail when product.decreaseStock() fails', async () => {
      const approvedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const invalidStockProduct = new Product(
        'product-1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      jest
        .spyOn(invalidStockProduct, 'decreaseStock')
        .mockReturnValue(Result.fail(new InvalidQuantityError()));

      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      productRepository.findById.mockResolvedValue(invalidStockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: approvedTransaction.ivaFee,
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidQuantityError);
      }
      expect(transactionRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when transaction.approve() fails', async () => {
      const approvedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      jest
        .spyOn(approvedTransaction, 'approve')
        .mockReturnValue(Result.fail(new InvalidTransactionStateError()));

      transactionRepository.findById.mockResolvedValue(approvedTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: approvedTransaction.ivaFee,
      });

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidTransactionStateError);
      }
      expect(transactionRepository.save).not.toHaveBeenCalled();
    });

    it('should fail when Delivery.create() fails', async () => {
      const clonedTransaction = Transaction.fromPersistence({
        id: 'transaction-1',
        productId: 'product-1',
        customerId: 'customer-1',
        amount: 100,
        ivaFee: 19,
        status: TransactionStatus.PENDING,
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      const clonedProduct = new Product(
        'product-1',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      transactionRepository.findById.mockResolvedValue(clonedTransaction);
      productRepository.findById.mockResolvedValue(clonedProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'APPROVED',
        transactionId: 'wompi-123',
        ivaFee: clonedTransaction.ivaFee,
      });

      jest
        .spyOn(Delivery, 'create')
        .mockReturnValue(Result.fail(new InvalidAddressError()));

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidAddressError);
      }
      expect(deliveryRepository.save).not.toHaveBeenCalled();
    });

    it('should return PENDING status when payment is pending', async () => {
      const transactionId = 'transaction-123';
      const mockTransaction = {
        id: transactionId,
        productId: 'product-123',
        customerId: 'customer-123',
        amount: 100,
        getStatus: jest.fn(() => TransactionStatus.PENDING),
        decline: jest.fn(),
        approve: jest.fn(),
      };

      const mockProduct = new Product(
        'product-123',
        'Product 1',
        'Description 1',
        100,
        10,
        'http://example.com/1.jpg',
        new Date(),
        new Date(),
      );

      const mockCustomer = Customer.fromPersistence({
        id: 'customer-123',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      });

      transactionRepository.findById.mockResolvedValue(mockTransaction);
      productRepository.findById.mockResolvedValue(mockProduct);
      customerRepository.findById.mockResolvedValue(mockCustomer);
      paymentGateway.charge.mockResolvedValue({
        status: 'PENDING',
        transactionId: 'wompi-pending-123',
      });

      const mockDto = {
        cardToken: 'card-token',
        acceptanceToken: 'acceptance-token',
        address: '123 Main St',
        city: 'Bogota',
        country: 'Colombia',
      };

      const result = await useCase.execute(transactionId, mockDto);

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.status).toBe('PENDING');
      }
      expect(transactionRepository.save).toHaveBeenCalledWith(mockTransaction);
      expect(productRepository.save).not.toHaveBeenCalled();
      expect(deliveryRepository.save).not.toHaveBeenCalled();
      expect(mockTransaction.approve).not.toHaveBeenCalled();
    });
  });
});
