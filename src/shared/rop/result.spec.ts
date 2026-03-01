import { Result, map, chain, asyncMap, asyncChain } from './result';

describe('Result - Railway Oriented Programming Pattern', () => {
  describe('Result.ok()', () => {
    it('should create a successful result', () => {
      const result = Result.ok(42);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toBe(42);
      }
    });

    it('should create a successful result with complex object', () => {
      const data = { id: 1, name: 'test' };
      const result = Result.ok(data);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toEqual(data);
      }
    });

    it('should create a successful result with null', () => {
      const result = Result.ok(null);
      expect(result.ok).toBe(true);
      if (result.ok) {
        expect(result.value).toBeNull();
      }
    });
  });

  describe('Result.fail()', () => {
    it('should create a failed result with string error', () => {
      const result = Result.fail('An error occurred');
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toBe('An error occurred');
      }
    });

    it('should create a failed result with error object', () => {
      const error = new Error('Test error');
      const result = Result.fail(error);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toEqual(error);
      }
    });

    it('should create a failed result with custom error object', () => {
      const customError = { code: 'INVALID_INPUT', message: 'Invalid input' };
      const result = Result.fail(customError);
      expect(result.ok).toBe(false);
      if (!result.ok) {
        expect(result.error).toEqual(customError);
      }
    });
  });

  describe('map()', () => {
    it('should transform a successful result', () => {
      const result = Result.ok(5);
      const mapped = map(result, (value) => value * 2);

      expect(mapped.ok).toBe(true);
      if (mapped.ok) {
        expect(mapped.value).toBe(10);
      }
    });

    it('should not transform a failed result', () => {
      const result = Result.fail('Error');
      const mapped = map(result, (value: any) => value * 2);

      expect(mapped.ok).toBe(false);
      if (!mapped.ok) {
        expect(mapped.error).toBe('Error');
      }
    });

    it('should allow chaining map calls', () => {
      const result = Result.ok(2);
      const mapped = map(
        map(result, (x) => x * 3),
        (x) => x + 1,
      );

      expect(mapped.ok).toBe(true);
      if (mapped.ok) {
        expect(mapped.value).toBe(7);
      }
    });

    it('should preserve error through map chain', () => {
      const result = Result.fail('Initial error');
      const mapped = map(
        map(result, (x: any) => x * 3),
        (x) => x + 1,
      );

      expect(mapped.ok).toBe(false);
      if (!mapped.ok) {
        expect(mapped.error).toBe('Initial error');
      }
    });
  });

  describe('chain()', () => {
    it('should flatMap a successful result', () => {
      const result = Result.ok(5);
      const chained = chain(result, (value) => Result.ok(value * 2));

      expect(chained.ok).toBe(true);
      if (chained.ok) {
        expect(chained.value).toBe(10);
      }
    });

    it('should short-circuit on chain error', () => {
      const result = Result.ok(5);
      const chained = chain(result, () => Result.fail('Chain error'));

      expect(chained.ok).toBe(false);
      if (!chained.ok) {
        expect(chained.error).toBe('Chain error');
      }
    });

    it('should not execute fn when result is failed', () => {
      const result = Result.fail('Initial error');
      const fn = jest.fn().mockReturnValue(Result.ok(10));
      const chained = chain(result, fn);

      expect(fn).not.toHaveBeenCalled();
      expect(chained.ok).toBe(false);
      if (!chained.ok) {
        expect(chained.error).toBe('Initial error');
      }
    });

    it('should allow multiple chain calls', () => {
      const result = Result.ok(2);
      const chained = chain(result, (x) =>
        chain(Result.ok(x * 3), (y) => Result.ok(y + 1)),
      );

      expect(chained.ok).toBe(true);
      if (chained.ok) {
        expect(chained.value).toBe(7);
      }
    });
  });

  describe('asyncMap()', () => {
    it('should transform a successful result asynchronously', async () => {
      const result = Result.ok(5);
      const mapped = await asyncMap(
        result,
        async (value) => await Promise.resolve(value * 2),
      );

      expect(mapped.ok).toBe(true);
      if (mapped.ok) {
        expect(mapped.value).toBe(10);
      }
    });

    it('should not transform a failed result', async () => {
      const result = Result.fail('Error');
      const fn = jest.fn();
      const mapped = await asyncMap(result, fn);

      expect(fn).not.toHaveBeenCalled();
      expect(mapped.ok).toBe(false);
      if (!mapped.ok) {
        expect(mapped.error).toBe('Error');
      }
    });

    it('should handle promise rejections by throwing', async () => {
      const result = Result.ok(5);

      await expect(
        asyncMap(result, async () => {
          throw new Error('Async error');
        }),
      ).rejects.toThrow('Async error');
    });

    it('should allow chaining asyncMap calls', async () => {
      const result = Result.ok(2);
      const intermediate = await asyncMap(result, async (x) =>
        Promise.resolve(x * 3),
      );
      const final = await asyncMap(intermediate, async (x) =>
        Promise.resolve(x + 1),
      );

      expect(final.ok).toBe(true);
      if (final.ok) {
        expect(final.value).toBe(7);
      }
    });
  });

  describe('asyncChain()', () => {
    it('should flatMap a successful result asynchronously', async () => {
      const result = Result.ok(5);
      const chained = await asyncChain(
        result,
        async (value) => await Promise.resolve(Result.ok(value * 2)),
      );

      expect(chained.ok).toBe(true);
      if (chained.ok) {
        expect(chained.value).toBe(10);
      }
    });

    it('should short-circuit on asyncChain error', async () => {
      const result = Result.ok(5);
      const chained = await asyncChain(
        result,
        async () => await Promise.resolve(Result.fail('Chain error')),
      );

      expect(chained.ok).toBe(false);
      if (!chained.ok) {
        expect(chained.error).toBe('Chain error');
      }
    });

    it('should not execute fn when result is failed', async () => {
      const result = Result.fail('Initial error');
      const fn = jest.fn().mockResolvedValue(Result.ok(10));
      const chained = await asyncChain(result, fn);

      expect(fn).not.toHaveBeenCalled();
      expect(chained.ok).toBe(false);
      if (!chained.ok) {
        expect(chained.error).toBe('Initial error');
      }
    });

    it('should allow multiple asyncChain calls', async () => {
      const result = Result.ok(2);
      const chained = await asyncChain(result, async (x) =>
        asyncChain(Result.ok(x * 3), async (y) => Result.ok(y + 1)),
      );

      expect(chained.ok).toBe(true);
      if (chained.ok) {
        expect(chained.value).toBe(7);
      }
    });
  });

  describe('Integration - Complex workflows', () => {
    it('should handle mixed sync and async operations', async () => {
      const result = Result.ok(10);

      const intermediate = map(result, (x) => x * 2);
      const final = await asyncMap(intermediate, async (x) => x + 5);

      expect(final.ok).toBe(true);
      if (final.ok) {
        expect(final.value).toBe(25);
      }
    });

    it('should short-circuit on first error in workflow', async () => {
      const result = Result.fail('Initial error');

      const step1 = map(result, (x: any) => x * 2);
      const step2 = await asyncChain(step1, async (x) => Result.ok(x + 1));

      expect(step2.ok).toBe(false);
      if (!step2.ok) {
        expect(step2.error).toBe('Initial error');
      }
    });

    it('should handle result transformation workflow', () => {
      const parseResult = Result.ok('42');

      const toNumber = map(parseResult, (str) => parseInt(str, 10));
      const isPositive = chain(toNumber, (num) =>
        num > 0 ? Result.ok(num) : Result.fail('Must be positive'),
      );
      const doubled = map(isPositive, (num) => num * 2);

      expect(doubled.ok).toBe(true);
      if (doubled.ok) {
        expect(doubled.value).toBe(84);
      }
    });
  });
});
