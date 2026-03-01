import { Controller, Get, Param, HttpException } from '@nestjs/common';
import {
  ApiTags,
  ApiOperation,
  ApiResponse,
  ApiParam,
} from '@nestjs/swagger';

import { GetProductsUseCase } from 'src/application/use-cases/products/get-products.use-case';
import { GetProductByIdUseCase } from 'src/application/use-cases/products/get-product-by-id.use-case';
import { mapDomainErrorToHttp } from 'src/interfaces/mappers/domain-error.mapper';

@ApiTags('products')
@Controller('products')
export class ProductsController {
  constructor(
    private readonly getProductsUseCase: GetProductsUseCase,
    private readonly getProductByIdUseCase: GetProductByIdUseCase,
  ) {}

  @ApiOperation({
    summary: 'Get all products',
    description: 'Retrieve a list of all available products with their stock information',
  })
  @ApiResponse({
    status: 200,
    description: 'List of all products',
    schema: {
      example: [
        {
          id: '123e4567-e89b-12d3-a456-426614174000',
          name: 'Laptop',
          description: 'High-performance laptop',
          price: 999.99,
          stock: 10,
          imageUrl: 'https://example.com/laptop.jpg',
        },
      ],
    },
  })
  @Get()
  async findAll() {
    const result = await this.getProductsUseCase.execute();

    if (!result.ok) {
      const httpError = mapDomainErrorToHttp(result.error as any);
      throw new HttpException(httpError.body, httpError.status);
    }

    return result.value;
  }

  @ApiOperation({
    summary: 'Get product by ID',
    description: 'Retrieve a specific product by its ID',
  })
  @ApiParam({
    name: 'id',
    description: 'Product ID',
    example: '123e4567-e89b-12d3-a456-426614174000',
  })
  @ApiResponse({
    status: 200,
    description: 'Product details',
    schema: {
      example: {
        id: '123e4567-e89b-12d3-a456-426614174000',
        name: 'Laptop',
        description: 'High-performance laptop',
        price: 999.99,
        stock: 10,
        imageUrl: 'https://example.com/laptop.jpg',
      },
    },
  })
  @ApiResponse({
    status: 404,
    description: 'Product not found',
  })
  @Get(':id')
  async findById(@Param('id') id: string) {
    const result = await this.getProductByIdUseCase.execute(id);

    if (!result.ok) {
      const httpError = mapDomainErrorToHttp(result.error);
      throw new HttpException(httpError.body, httpError.status);
    }

    return result.value;
  }
}
