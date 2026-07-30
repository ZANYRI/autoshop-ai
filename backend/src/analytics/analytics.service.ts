import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getDashboardStats() {
    const totalUsers = await this.prisma.user.count();
    const totalOrders = await this.prisma.order.count();
    const totalProducts = await this.prisma.product.count();
    const totalRevenue = await this.prisma.order.aggregate({
      _sum: {
        totalAmount: true,
      },
    });

    const pendingOrders = await this.prisma.order.count({
      where: { status: 'pending' },
    });

    const activeUsers = await this.prisma.user.count({
      where: { status: 'active' },
    });

    const lowStockProducts = await this.prisma.product.findMany({
      where: {
        stockQuantity: {
          lte: 10,
        },
      },
      select: {
        id: true,
        name: true,
        stockQuantity: true,
      },
    });

    return {
      totalUsers,
      totalOrders,
      totalProducts,
      totalRevenue: totalRevenue._sum.totalAmount || 0,
      pendingOrders,
      activeUsers,
      lowStockProducts,
    };
  }

  async getOrderStats(startDate?: Date, endDate?: Date) {
    const where = {
      ...(startDate && endDate && {
        orderDate: {
          gte: startDate,
          lte: endDate,
        },
      }),
    };

    const orders = await this.prisma.order.findMany({
      where,
      select: {
        id: true,
        totalAmount: true,
        status: true,
        orderDate: true,
      },
    });

    const statusStats = {};
    orders.forEach((order) => {
      statusStats[order.status] = (statusStats[order.status] || 0) + 1;
    });

    const totalRevenue = orders.reduce((sum, order) => {
      return sum + Number(order.totalAmount);
    }, 0);

    const averageOrderValue = orders.length > 0 ? totalRevenue / orders.length : 0;

    return {
      totalOrders: orders.length,
      totalRevenue,
      averageOrderValue,
      statusStats,
      orders,
    };
  }

  async getProductStats() {
    const topProducts = await this.prisma.orderItem.groupBy({
      by: ['productId'],
      _count: {
        productId: true,
      },
      orderBy: {
        _count: {
          productId: 'desc',
        },
      },
      take: 10,
    });

    const topProductsDetails = await Promise.all(
      topProducts.map(async (item) => {
        const product = await this.prisma.product.findUnique({
          where: { id: item.productId },
          select: {
            id: true,
            name: true,
          },
        });
        return {
          product,
          orderCount: item._count.productId,
        };
      }),
    );

    const reviewStats = await this.prisma.review.groupBy({
      by: ['productId'],
      _avg: {
        rating: true,
      },
      _count: {
        productId: true,
      },
    });

    return {
      topProducts: topProductsDetails,
      reviewStats,
    };
  }

  async getUserActivityStats(userId?: number) {
    const where = userId ? { userId } : {};

    const activities = await this.prisma.userActivity.findMany({
      where,
      select: {
        actionType: true,
        entityType: true,
        createdAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
      take: 100,
    });

    const activityCounts = {};
    activities.forEach((activity) => {
      const key = `${activity.actionType}:${activity.entityType}`;
      activityCounts[key] = (activityCounts[key] || 0) + 1;
    });

    return {
      totalActivities: activities.length,
      activityCounts,
      recentActivities: activities.slice(0, 20),
    };
  }

  async getSupplierStats() {
    const suppliers = await this.prisma.supplier.findMany({
      select: {
        id: true,
        name: true,
      },
    });

    const supplierStats = await Promise.all(
      suppliers.map(async (supplier) => {
        const productCount = await this.prisma.supplierProduct.count({
          where: { supplierId: supplier.id },
        });
        return {
          supplier,
          productCount,
        };
      }),
    );

    return supplierStats;
  }
}
