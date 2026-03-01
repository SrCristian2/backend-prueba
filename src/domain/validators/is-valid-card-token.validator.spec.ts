import { validate } from 'class-validator';
import { IsValidCardToken } from './is-valid-card-token.validator';

class TestDto {
  @IsValidCardToken()
  cardToken: string;
}

describe('IsValidCardToken Validator', () => {
  describe('Valid card tokens', () => {
    it('should accept a valid 20-character alphanumeric token', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_12345678901234567890';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept a longer token', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test_payment_token_with_underscores_12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept token with hyphens', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok-payment-gateway-token-12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept token with mixed case', async () => {
      const dto = new TestDto();
      dto.cardToken = 'TOK_Test_PayMent_123456789';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept exactly 20-character token', async () => {
      const dto = new TestDto();
      dto.cardToken = '12345678901234567890';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept numeric-only token of 20+ chars', async () => {
      const dto = new TestDto();
      dto.cardToken = '123456789012345678901234';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });
  });

  describe('Invalid card tokens', () => {
    it('should reject token shorter than 20 characters', async () => {
      const dto = new TestDto();
      dto.cardToken = 'short_token_12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints).toHaveProperty('isValidCardToken');
      expect(errors[0].constraints?.isValidCardToken).toContain(
        'Card token must be a valid tokenized payment string',
      );
    });

    it('should reject empty token', async () => {
      const dto = new TestDto();
      dto.cardToken = '';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints).toHaveProperty('isValidCardToken');
    });

    it('should reject token with special characters', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test@payment$token!12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
      expect(errors[0].constraints).toHaveProperty('isValidCardToken');
    });

    it('should reject token with spaces', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test payment token 12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject token starting with special character', async () => {
      const dto = new TestDto();
      dto.cardToken = '@tok_test_payment_token_12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject token with dots', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok.test.payment.token.12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject null value', async () => {
      const dto = new TestDto();
      dto.cardToken = null as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThanOrEqual(1);
    });

    it('should reject undefined value', async () => {
      const dto = new TestDto();
      dto.cardToken = undefined as any;

      const errors = await validate(dto);
      expect(errors.length).toBeGreaterThanOrEqual(1);
    });

    it('should reject numeric value', async () => {
      const dto = new TestDto();
      dto.cardToken = 12345678901234567890 as any;

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject object value', async () => {
      const dto = new TestDto();
      dto.cardToken = { token: 'test' } as any;

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject 19-character token (just under minimum)', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test_token_1234';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });
  });

  describe('Edge cases', () => {
    it('should accept token with multiple consecutive underscores', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok__test__payment__tokens__123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept token with multiple consecutive hyphens', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok--test--payment--tokens--123';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept very long token (100+ chars)', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_' + '1'.repeat(100);

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept all lowercase token', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_payment_token_lowercase_12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept all uppercase token', async () => {
      const dto = new TestDto();
      dto.cardToken = 'TOK_PAYMENT_TOKEN_UPPERCASE_12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept token starting with letter', async () => {
      const dto = new TestDto();
      dto.cardToken = 'aaaaaa_bbbbbb_cccccc_ddddd_123456';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should accept token starting with number', async () => {
      const dto = new TestDto();
      dto.cardToken = '9999999_88888888_77777777_666666_5';

      const errors = await validate(dto);
      expect(errors).toHaveLength(0);
    });

    it('should reject token with escaped characters', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test\\payment\\token\\12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });

    it('should reject token with newline characters', async () => {
      const dto = new TestDto();
      dto.cardToken = 'tok_test\npayment\ntoken\n12345';

      const errors = await validate(dto);
      expect(errors).toHaveLength(1);
    });
  });
});
