import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class CartService {
  constructor(private prisma: PrismaService) {}

  async getCart(userId: number) {
    const items = await this.prisma.cartItem.findMany({
      where: { userId },
      include: {
        product: {
          include: {
            manufacturer: true,
            category: true,
            images: { where: { isPrimary: true }, take: 1 },
          },
        },
      },
      orderBy: { addedAt: 'desc' },
    });

    const total = items.reduce((sum, item) => {
      return sum + Number(item.product.price) * item.quantity;
    }, 0);

    return {
      items: items.map((item) => ({
        id: item.id,
        quantity: item.quantity,
        addedAt: item.addedAt,
        product: {
          id: item.product.id,
          name: item.product.name,
          articleNumber: item.product.articleNumber,
          price: Number(item.product.price),
          stockQuantity: item.product.stockQuantity,
          manufacturer: item.product.manufacturer.name,
          category: item.product.category.name,
          image: item.product.images[0]?.url || null,
        },
      })),
      total,
      itemCount: items.length,
    };
  }

  async addItem(userId: number, productId: number, quantity: number = 1) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    if (product.stockQuantity < quantity) {
      throw new NotFoundException('Недостаточное количество на складе');
    }

    const existingItem = await this.prisma.cartItem.findUnique({
      where: {
        userId_productId: { userId, productId },
      },
    });

    if (existingItem) {
      const newQuantity = existingItem.quantity + quantity;
      if (product.stockQuantity < newQuantity) {
        throw new NotFoundException('Недостаточное количество на складе');
      }

      return this.prisma.cartItem.update({
        where: { id: existingItem.id },
        data: { quantity: newQuantity },
      });
    }

    return this.prisma.cartItem.create({
      data: {
        userId,
        productId,
        quantity,
      },
    });
  }

  async updateItemQuantity(userId: number, itemId: number, quantity: number) {
    const cartItem = await this.prisma.cartItem.findFirst({
      where: { id: itemId, userId },
      include: { product: true },
    });

    if (!cartItem) {
      throw new NotFoundException('Товар в корзине не найден');
    }

    if (quantity > cartItem.product.stockQuantity) {
      throw new NotFoundException('Недостаточное количество на складе');
    }

    if (quantity <= 0) {
      return this.prisma.cartItem.delete({ where: { id: itemId } });
    }

    return this.prisma.cartItem.update({
      where: { id: itemId },
      data: { quantity },
    });
  }

  async removeItem(userId: number, itemId: number) {
    const cartItem = await this.prisma.cartItem.findFirst({
      where: { id: itemId, userId },
    });

    if (!cartItem) {
      throw new NotFoundException('Товар в корзине не найден');
    }

    return this.prisma.cartItem.delete({ where: { id: itemId } });
  }

  async clearCart(userId: number) {
    return this.prisma.cartItem.deleteMany({ where: { userId } });
  }

  async getCartCount(userId: number) {
    const count = await this.prisma.cartItem.aggregate({
      where: { userId },
      _sum: { quantity: true },
    });
    return count._sum.quantity || 0;
  }
}