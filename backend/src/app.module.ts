import { Module } from '@nestjs/common';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { UsersModule } from './users/users.module';
import { ProductsModule } from './products/products.module';
import { CartModule } from './cart/cart.module';
import { WishlistModule } from './wishlist/wishlist.module';
import { OrdersModule } from './orders/orders.module';
import { ReviewsModule } from './reviews/reviews.module';
import { CatalogModule } from './catalog/catalog.module';
import { SupportModule } from './support/support.module';
import { SuppliersModule } from './suppliers/suppliers.module';
import { AnalyticsModule } from './analytics/analytics.module';
import { AiModule } from './ai/ai.module';
import { WebSearchModule } from './web-search/web-search.module';

@Module({
  imports: [
    PrismaModule,
    AuthModule,
    UsersModule,
    ProductsModule,
    CartModule,
    WishlistModule,
    OrdersModule,
    ReviewsModule,
    CatalogModule,
    SupportModule,
    SuppliersModule,
    AnalyticsModule,
    AiModule,
    WebSearchModule,
  ],
})
export class AppModule {}
