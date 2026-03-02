import { ApiProperty } from '@nestjs/swagger';
import { IsString, IsNotEmpty } from 'class-validator';
import { IsValidCardToken } from 'src/domain/validators/is-valid-card-token.validator';

export class ProcessPaymentDto {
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

  @ApiProperty({
    description: 'Wompi acceptance token for terms and conditions',
    example: 'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...',
  })
  @IsString({ message: 'Acceptance token must be a string' })
  @IsNotEmpty({ message: 'Acceptance token is required' })
  acceptanceToken: string;
}
