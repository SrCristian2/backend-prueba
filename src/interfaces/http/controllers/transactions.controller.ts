import {
  Controller,
  Post,
  Body,
  Param,
  HttpException,
  Get,
  UseGuards,
} from '@nestjs/common';
import { Throttle } from '@nestjs/throttler';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
  ApiBody,
} from '@nestjs/swagger';

import { CreateTransactionUseCase } from 'src/application/use-cases/transactions/create-transaction.use-case';
import { GetTransactionByIdUseCase } from 'src/application/use-cases/transactions/get-transaction-by-id.use-case';
import { ProcessPaymentUseCase } from 'src/application/use-cases/transactions/process-payment.use-case';
import { CreateTransactionDto } from 'src/application/dto/create-transaction.dto';
import { ProcessPaymentDto } from 'src/application/dto/process-payment.dto';
import { PaymentThrottlerGuard } from 'src/infrastructure/guards/payment-throttler.guard';
import { mapDomainErrorToHttp } from 'src/interfaces/mappers/domain-error.mapper';

@ApiTags('transactions')
@Controller('transactions')
export class TransactionsController {
  constructor(
    private readonly createTransactionUseCase: CreateTransactionUseCase,
    private readonly processPaymentUseCase: ProcessPaymentUseCase,
    private readonly getTransactionByIdUseCase: GetTransactionByIdUseCase,
  ) {}

  @ApiOperation({
    summary: 'Get transaction by ID',
    description: 'Retrieve transaction details including status and amount',
  })
  @ApiParam({
    name: 'id',
    description: 'Transaction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Transaction details',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        status: 'PENDING',
        amount: 9999,
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
  })
  @Get(':id')
  async findById(@Param('id') id: string) {
    const result = await this.getTransactionByIdUseCase.execute(id);

    if (!result.ok) {
      const httpError = mapDomainErrorToHttp(result.error);
      throw new HttpException(httpError.body, httpError.status);
    }

    return {
      id: result.value.id,
      status: result.value.getStatus(),
      amount: result.value.amount,
    };
  }

  @ApiOperation({
    summary: 'Create a new transaction',
    description:
      'Create a transaction for a product purchase. This step initializes the transaction in PENDING status.',
  })
  @ApiBody({
    type: CreateTransactionDto,
  })
  @ApiResponse({
    status: 201,
    description: 'Transaction created successfully',
    schema: {
      example: {
        transactionId: '123e4567-e89b-12d3-a456-426614174000',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - validation error or product not found',
  })
  @Post()
  async create(@Body() dto: CreateTransactionDto) {
    const result = await this.createTransactionUseCase.execute(dto);

    if (!result.ok) {
      const httpError = mapDomainErrorToHttp(result.error);
      throw new HttpException(httpError.body, httpError.status);
    }

    return result.value;
  }

  @ApiOperation({
    summary: 'Process payment for transaction',
    description:
      'Process the payment through Wompi gateway, create delivery record, and update stock. This endpoint has stricter rate limiting to prevent abuse.',
  })
  @ApiParam({
    name: 'id',
    description: 'Transaction ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiBody({
    type: ProcessPaymentDto,
  })
  @ApiResponse({
    status: 200,
    description: 'Payment processed successfully',
    schema: {
      example: {
        status: 'APPROVED',
      },
    },
  })
  @ApiResponse({
    status: 400,
    description: 'Bad request - invalid transaction state or payment declined',
  })
  @ApiResponse({
    status: 404,
    description: 'Transaction not found',
  })
  @ApiResponse({
    status: 429,
    description: 'Too many requests - rate limit exceeded',
  })
  @UseGuards(PaymentThrottlerGuard)
  @Throttle({ payment: { limit: 10, ttl: 60000 } })
  @Post(':id/process-payment')
  async processPayment(
    @Param('id') id: string,
    @Body() dto: ProcessPaymentDto,
  ) {
    const result = await this.processPaymentUseCase.execute(id, {
      cardToken: dto.cardToken,
      address: dto.address,
      city: dto.city,
      country: dto.country,
      acceptanceToken: dto.acceptanceToken,
    });

    if (!result.ok) {
      const httpError = mapDomainErrorToHttp(result.error);
      throw new HttpException(httpError.body, httpError.status);
    }

    return result.value;
  }
}
