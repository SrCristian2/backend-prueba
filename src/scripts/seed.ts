import { NestFactory } from '@nestjs/core';
import { AppModule } from '../app.module';
import { DataSource } from 'typeorm';
import { randomUUID } from 'crypto';

async function seed() {
  const app = await NestFactory.create(AppModule);
  const dataSource = app.get(DataSource);

  try {
    if (!dataSource.isInitialized) {
      await dataSource.initialize();
    }
    
    console.log('🔄 Synchronizing database schema...');
    await dataSource.synchronize();
    console.log('✅ Database schema synchronized');
  } catch (syncError) {
    console.error('⚠️ Could not synchronize schema:', syncError.message);
  }

  const products = [
    {
      id: randomUUID(),
      name: 'Wireless Headphones',
      description:
        'Premium noise-cancelling wireless headphones with 30-hour battery life',
      price: 799900,
      stock: 25,
      imageUrl: 'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto,w_auto,dpr_auto,c_limit/v1772388151/WHCH720NL.CE7_0_ikyp9p.png',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: randomUUID(),
      name: 'Mechanical Keyboard',
      description: 'RGB mechanical keyboard with cherry mx switches',
      price: 599900,
      stock: 50,
      imageUrl: 'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto,w_auto,dpr_auto,c_limit/v1772388099/png-clipart-computer-keyboard-msi-vigor-gk80-red-keyboard-cherry-msi-vigor-gk80-rgb-mechanical-gaming-keyboard-gaming-keyboard-computer-keyboard-cherry_qfncqy.png',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: randomUUID(),
      name: '4K Webcam',
      description: '4K ultra HD webcam with autofocus for streaming and calls',
      price: 359900,
      stock: 30,
      imageUrl:
        'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto,w_auto,dpr_auto,c_limit/v1772388051/Presis-G-Suite-Logitech-Brio-Zijaanzicht_eba7db1b-78d4-4b92-a5d1-30c857e11d0b_ierqjj.webp',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: randomUUID(),
      name: 'USB-C Hub',
      description: '7-in-1 USB-C hub with multiple ports',
      price: 199900,
      stock: 100,
      imageUrl:
        'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto:eco,w_600,dpr_auto/v1772387881/61YhimUKCaL._AC_UF894_1000_QL80__x8wfim.jpg',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: randomUUID(),
      name: 'Portable SSD 1TB',
      description: 'Fast portable SSD with 1TB storage capacity',
      price: 519900,
      stock: 40,
      imageUrl:
        'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto:eco,w_800,dpr_auto/v1772387769/436-4366870_samsung-ssd-png-image-samsung-860-pro-2-5_cbhyuz.png',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
    {
      id: randomUUID(),
      name: 'Laptop Stand',
      description: 'Adjustable aluminum laptop stand for better ergonomics',
      price: 159900,
      stock: 75,
      imageUrl:
        'https://res.cloudinary.com/dq8dw1uh9/image/upload/f_auto,q_auto,w_auto,dpr_auto,c_limit/v1772387972/png-transparent-laptop-computer-icons-laptop-electronics-gadget-image-file-formats_tkxp6a.png',
      createdAt: new Date(),
      updatedAt: new Date(),
    },
  ];

  try {
    const queryRunner = dataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    for (const product of products) {
      await queryRunner.query(
        `INSERT INTO products (id, name, description, price, stock, image_url, created_at, updated_at)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8)`,
        [
          product.id,
          product.name,
          product.description,
          product.price,
          product.stock,
          product.imageUrl,
          product.createdAt,
          product.updatedAt,
        ],
      );
    }

    await queryRunner.commitTransaction();
    console.log('✅ Database seeded successfully with 6 products');
  } catch (error) {
    console.error('❌ Error seeding database:', error.message);
  } finally {
    await app.close();
  }
}

seed();
