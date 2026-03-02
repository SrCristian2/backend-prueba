import { NestFactory } from '@nestjs/core';
import { AppModule } from './app.module';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { Logger, ValidationPipe } from '@nestjs/common';
import { SwaggerModule, DocumentBuilder } from '@nestjs/swagger';
import helmetFastify from '@fastify/helmet';
import cors from '@fastify/cors';

async function bootstrap() {
  const adapterOptions = {
    logger: process.env.NODE_ENV !== 'production',
  };

  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter(adapterOptions),
  );

  const corsOptions = {
    origin: process.env.ALLOWED_ORIGINS?.split(',') || ['*'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'PATCH', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
    credentials: true,
    maxAge: 3600,
  };

  app.register(cors, corsOptions);

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  const config = new DocumentBuilder()
    .setTitle('Payment Checkout API')
    .setDescription(
      'API for managing products, transactions, and payments with Wompi integration',
    )
    .setVersion('1.0.0')
    .addTag('products', 'Product management endpoints')
    .addTag('transactions', 'Transaction and payment processing endpoints')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: {
      persistAuthorization: true,
    },
  });

  await app.register(helmetFastify, {
    contentSecurityPolicy: {
      directives: {
        defaultSrc: ["'self'"],
        styleSrc: ["'self'", "'unsafe-inline'"],
        scriptSrc: ["'self'", "'unsafe-inline'"],
        imgSrc: ["'self'", 'data:', 'https:'],
      },
    },
    hsts: {
      maxAge: 63072000,
      includeSubDomains: true,
      preload: true,
    },
    frameguard: { action: 'deny' },
    noSniff: true,
    xssFilter: true,
    referrerPolicy: { policy: 'strict-origin-when-cross-origin' },
  });
  app.setGlobalPrefix('api/v1');

  const logger = new Logger('bootstrap');

  await app.listen({
    port: parseInt(process.env.PORT ?? '3000'),
    host: process.env.HOST || '0.0.0.0',
  });
  logger.log(`servidor corriendo por el puerto ${process.env.PORT}`);
  logger.log(
    `API docs disponible en http://localhost:${process.env.PORT ?? '3000'}/api/docs`,
  );
  logger.log(`Security headers enabled (HSTS, CSP, XSS Protection)`);
}
bootstrap();
