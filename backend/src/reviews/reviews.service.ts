import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateReviewDto, UpdateReviewDto } from './dto';

@Injectable()
export class ReviewsService {
  constructor(private prisma: PrismaService) {}

  async getAllReviews(skip = 0, take = 50) {
    return this.prisma.review.findMany({
      skip,
      take,
      include: {
        product: { select: { id: true, name: true } },
        user: { select: { id: true, name: true } },
        aiAnalysis: true,
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  async createReview(userId: number, createReviewDto: CreateReviewDto) {
    const { productId, rating, comment } = createReviewDto;

    // Check if product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    // Check if user already reviewed this product
    const existingReview = await this.prisma.review.findFirst({
      where: {
        productId,
        userId,
      },
    });

    if (existingReview) {
      throw new BadRequestException('User has already reviewed this product');
    }

    // Create review
    const review = await this.prisma.review.create({
      data: {
        productId,
        userId,
        rating,
        comment,
      },
      include: {
        product: true,
        user: true,
      },
    });

    // Create analysis task
    await this.prisma.reviewAnalysisTask.create({
      data: {
        reviewId: review.id,
        status: 'pending',
      },
    });

    return review;
  }

  async getProductReviews(productId: number, skip = 0, take = 10) {
    // Check if product exists
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const reviews = await this.prisma.review.findMany({
      where: { productId },
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
          },
        },
        aiAnalysis: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await this.prisma.review.count({
      where: { productId },
    });

    const averageRating =
      reviews.length > 0
        ? reviews.reduce((sum, r) => sum + r.rating, 0) / reviews.length
        : 0;

    return {
      reviews,
      total,
      averageRating: Math.round(averageRating * 100) / 100,
    };
  }

  async getUserReviews(userId: number, skip = 0, take = 10) {
    const reviews = await this.prisma.review.findMany({
      where: { userId },
      skip,
      take,
      include: {
        product: true,
        aiAnalysis: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await this.prisma.review.count({
      where: { userId },
    });

    return { reviews, total };
  }

  async getReviewById(id: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
      include: {
        product: true,
        user: true,
        aiAnalysis: true,
      },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    return review;
  }

  async updateReview(id: number, userId: number, updateReviewDto: UpdateReviewDto) {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new BadRequestException('Review does not belong to user');
    }

    const updated = await this.prisma.review.update({
      where: { id },
      data: {
        ...(updateReviewDto.rating !== undefined && {
          rating: updateReviewDto.rating,
        }),
        ...(updateReviewDto.comment !== undefined && {
          comment: updateReviewDto.comment,
        }),
      },
      include: {
        product: true,
        user: true,
        aiAnalysis: true,
      },
    });

    return updated;
  }

  async deleteReview(id: number, userId: number) {
    const review = await this.prisma.review.findUnique({
      where: { id },
    });

    if (!review) {
      throw new NotFoundException('Review not found');
    }

    if (review.userId !== userId) {
      throw new BadRequestException('Review does not belong to user');
    }

    // Delete related records
    await this.prisma.reviewAnalysisTask.deleteMany({
      where: { reviewId: id },
    });

    await this.prisma.reviewAiAnalysis.deleteMany({
      where: { reviewId: id },
    });

    await this.prisma.review.delete({
      where: { id },
    });

    return { message: 'Review deleted successfully' };
  }
}
