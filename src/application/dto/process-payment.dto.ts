import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';
import { IsValidCardToken } from 'src/domain/validators/is-valid-card-token.validator';

export class ProcessPaymentDto {
  @ApiProperty({
    description: 'Transaction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @IsString({ message: 'Transaction ID must be a string' })
  @IsNotEmpty({ message: 'Transaction ID is required' })
  transactionId: string;

  @ApiProperty({
    description: 'Credit card token from payment gateway (tokenized, never raw card data)',
    example: 'tok_visa_debit_4242',
  })
  @IsString({ message: 'Card token must be a string' })
  @IsNotEmpty({ message: 'Card token is required' })
  @IsValidCardToken({ message: 'Card token must be a valid tokenized payment string' })
  cardToken: string;

  @ApiProperty({
    description: 'Delivery address',
    example: '123 Main Street, Apt 4B',
  })
  @IsString({ message: 'Address must be a string' })
  @IsNotEmpty({ message: 'Address is required' })
  address: string;

  @ApiProperty({
    description: 'City name',
    example: 'New York',
  })
  @IsString({ message: 'City must be a string' })
  @IsNotEmpty({ message: 'City is required' })
  city: string;

  @ApiProperty({
    description: 'Country name',
    example: 'United States',
  })
  @IsString({ message: 'Country must be a string' })
  @IsNotEmpty({ message: 'Country is required' })
  country: string;
}
