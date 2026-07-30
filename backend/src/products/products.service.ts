import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProductDto } from './dto/create-product.dto';
import { UpdateProductDto } from './dto/update-product.dto';

@Injectable()
export class ProductsService {
  constructor(private prisma: PrismaService) {}

  async findAll(query: any) {
    const { categoryId, manufacturerId, search } = query;
    const page = Math.max(1, Number.parseInt(String(query.page ?? '1'), 10) || 1);
    const limit = Math.max(1, Number.parseInt(String(query.limit ?? '10'), 10) || 10);
    const skip = (page - 1) * limit;

    const where: any = {};
    if (categoryId) where.categoryId = Number.parseInt(String(categoryId), 10);
    if (manufacturerId) where.manufacturerId = Number.parseInt(String(manufacturerId), 10);
    if (search) {
      where.OR = [
        { name: { contains: search, mode: 'insensitive' } },
        { description: { contains: search, mode: 'insensitive' } },
        { articleNumber: { contains: search, mode: 'insensitive' } },
      ];
    }

    const [products, total] = await Promise.all([
      this.prisma.product.findMany({
        where,
        include: { manufacturer: true, category: true, images: { where: { isPrimary: true }, take: 1 } },
        skip,
        take: limit,
      }),
      this.prisma.product.count({ where }),
    ]);

    return { products, total, page, limit };
  }

  async findOne(id: number) {
    return this.prisma.product.findUnique({
      where: { id },
      include: {
        manufacturer: true,
        category: true,
        aiSummary: true,
        compatibility: { include: { modification: { include: { model: { include: { brand: true } } } } } },
        reviews: { include: { user: true } },
        images: true,
      },
    });
  }

  async create(createProductDto: CreateProductDto) {
    return this.prisma.product.create({
      data: createProductDto,
      include: { manufacturer: true, category: true },
    });
  }

  async update(id: number, updateProductDto: UpdateProductDto) {
    return this.prisma.product.update({
      where: { id },
      data: updateProductDto,
      include: { manufacturer: true, category: true },
    });
  }

  async updateAiSummary(productId: number, aiConclusion: string) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    return this.prisma.productAiSummary.upsert({
      where: { productId },
      create: {
        productId,
        aiConclusion,
      },
      update: {
        aiConclusion,
      },
    });
  }

  async remove(id: number) {
    return this.prisma.product.delete({
      where: { id },
    });
  }

  async addImages(productId: number, images: { url: string; sortOrder?: number; isPrimary?: boolean }[]) {
    const product = await this.prisma.product.findUnique({ where: { id: productId } });
    if (!product) {
      throw new NotFoundException('Товар не найден');
    }

    if (images.some((img) => img.isPrimary)) {
      await this.prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.productImage.createMany({
      data: images.map((img) => ({
        productId,
        url: img.url,
        sortOrder: img.sortOrder || 0,
        isPrimary: img.isPrimary || false,
      })),
    });
  }

  async removeImage(productId: number, imageId: number) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) {
      throw new NotFoundException('Изображение не найдено');
    }
    return this.prisma.productImage.delete({ where: { id: imageId } });
  }

  async updateImage(productId: number, imageId: number, data: { sortOrder?: number; isPrimary?: boolean }) {
    const image = await this.prisma.productImage.findFirst({
      where: { id: imageId, productId },
    });
    if (!image) {
      throw new NotFoundException('Изображение не найдено');
    }

    if (data.isPrimary) {
      await this.prisma.productImage.updateMany({
        where: { productId, isPrimary: true },
        data: { isPrimary: false },
      });
    }

    return this.prisma.productImage.update({
      where: { id: imageId },
      data,
    });
  }
}
