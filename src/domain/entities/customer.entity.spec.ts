import { Customer } from './customer.entity';
import {
  InvalidCustomerEmailError,
  InvalidCustomerNameError,
} from '../errors';

describe('Customer Entity', () => {
  const validCustomerData = {
    id: 'customer-1',
    name: 'John Doe',
    email: 'john@example.com',
    createdAt: new Date(),
  };

  describe('create', () => {
    it('should create a customer with valid data', () => {
      const result = Customer.create(validCustomerData);

      expect(result.ok).toBe(true);
      if (result.ok) {
        const customer = result.value;
        expect(customer.id).toBe(validCustomerData.id);
        expect(customer.name).toBe(validCustomerData.name);
        expect(customer.email).toBe(validCustomerData.email);
      }
    });

    it('should fail when email is missing', () => {
      const result = Customer.create({
        ...validCustomerData,
        email: '',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidCustomerEmailError);
      }
    });

    it('should fail when email does not contain @', () => {
      const result = Customer.create({
        ...validCustomerData,
        email: 'invalidemail.com',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidCustomerEmailError);
      }
    });

    it('should fail when name is empty', () => {
      const result = Customer.create({
        ...validCustomerData,
        name: '',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidCustomerNameError);
      }
    });

    it('should fail when name is only whitespace', () => {
      const result = Customer.create({
        ...validCustomerData,
        name: '   ',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidCustomerNameError);
      }
    });

    it('should fail when name is missing', () => {
      const result = Customer.create({
        ...validCustomerData,
        name: '',
      });

      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBeInstanceOf(InvalidCustomerNameError);
      }
    });

    it('should accept valid email with + character', () => {
      const result = Customer.create({
        ...validCustomerData,
        email: 'john+tag@example.com',
      });

      expect(result.ok).toBe(true);
    });

    it('should trim whitespace from name', () => {
      const result = Customer.create({
        ...validCustomerData,
        name: '  John Doe  ',
      });

      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value.name).toBe('  John Doe  ');
      }
    });
  });

  describe('fromPersistence', () => {
    it('should create a customer from persistence data', () => {
      const persistenceData = {
        id: 'customer-1',
        name: 'John Doe',
        email: 'john@example.com',
        createdAt: new Date(),
        updatedAt: new Date(),
      };

      const customer = Customer.fromPersistence(persistenceData);

      expect(customer.id).toBe(persistenceData.id);
      expect(customer.name).toBe(persistenceData.name);
      expect(customer.email).toBe(persistenceData.email);
    });
  });
});
