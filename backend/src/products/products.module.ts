import { Module } from '@nestjs/common';
import { ProductsService } from './products.service';
import { ProductsController } from './products.controller';
import { ProductSearchService } from './product-search.service';

@Module({
  providers: [ProductsService, ProductSearchService],
  controllers: [ProductsController],
  exports: [ProductSearchService]
})
export class ProductsModule {}
