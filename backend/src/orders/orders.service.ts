import { Injectable, BadRequestException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto';

@Injectable()
export class OrdersService {
  constructor(private prisma: PrismaService) {}

  async createOrder(userId: number, createOrderDto: CreateOrderDto) {
    const { addressId, items } = createOrderDto;

    // Verify address belongs to user
    const address = await this.prisma.userAddress.findUnique({
      where: { id: addressId },
    });

    if (!address || address.userId !== userId) {
      throw new BadRequestException('Address not found or does not belong to user');
    }

    // Get products and calculate total
    let totalAmount = 0;
    const orderItems: any[] = [];

    for (const item of items) {
      const product = await this.prisma.product.findUnique({
        where: { id: item.productId },
      });

      if (!product) {
        throw new BadRequestException(`Product with id ${item.productId} not found`);
      }

      if (product.stockQuantity < item.quantity) {
        throw new BadRequestException(`Product ${product.name} has insufficient stock`);
      }

      totalAmount += Number(product.price) * item.quantity;
      orderItems.push({
        productId: item.productId,
        quantity: item.quantity,
        priceAtTime: product.price,
      });
    }

    // Create order
    const order = await this.prisma.order.create({
      data: {
        userId,
        addressId,
        totalAmount,
        items: {
          createMany: {
            data: orderItems,
          },
        },
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        user: true,
        address: true,
      },
    });

    return order;
  }

  async getOrders(userId: number, skip = 0, take = 10) {
    const orders = await this.prisma.order.findMany({
      where: { userId },
      skip,
      take,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        statusHistory: true,
      },
      orderBy: {
        orderDate: 'desc',
      },
    });

    const total = await this.prisma.order.count({
      where: { userId },
    });

    return { orders, total };
  }

  async getOrderById(id: number, userId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        user: true,
        statusHistory: true,
      },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Order does not belong to user');
    }

    return order;
  }

  async updateOrderStatus(id: number, updateOrderStatusDto: UpdateOrderStatusDto) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    // Record status history
    await this.prisma.orderStatusHistory.create({
      data: {
        orderId: id,
        oldStatus: order.status,
        newStatus: updateOrderStatusDto.status,
      },
    });

    const updated = await this.prisma.order.update({
      where: { id },
      data: {
        status: updateOrderStatusDto.status,
        ...(updateOrderStatusDto.paymentStatus && {
          paymentStatus: updateOrderStatusDto.paymentStatus,
        }),
      },
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        statusHistory: true,
      },
    });

    return updated;
  }

  async cancelOrder(id: number, userId: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
    });

    if (!order) {
      throw new NotFoundException('Order not found');
    }

    if (order.userId !== userId) {
      throw new BadRequestException('Order does not belong to user');
    }

    if (order.status !== 'pending') {
      throw new BadRequestException('Can only cancel pending orders');
    }

    return this.updateOrderStatus(id, {
      status: 'cancelled',
    });
  }

  async getAdminOrders(skip = 0, take = 10, status?: string) {
    const where = status ? { status } : {};

    const orders = await this.prisma.order.findMany({
      where,
      skip,
      take,
      include: {
        items: {
          include: {
            product: true,
          },
        },
        address: true,
        user: true,
        statusHistory: true,
      },
      orderBy: {
        orderDate: 'desc',
      },
    });

    const total = await this.prisma.order.count({
      where,
    });

    return { orders, total };
  }
}
