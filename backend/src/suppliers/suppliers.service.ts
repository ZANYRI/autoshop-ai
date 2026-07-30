import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  CreateSupplierProductDto,
} from './dto';

@Injectable()
export class SuppliersService {
  constructor(private prisma: PrismaService) {}

  async getSuppliers(skip = 0, take = 10) {
    const suppliers = await this.prisma.supplier.findMany({
      skip,
      take,
      include: {
        products: true,
      },
    });

    const total = await this.prisma.supplier.count();

    return { suppliers, total };
  }

  async getSupplierById(id: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
      include: {
        products: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    return supplier;
  }

  async createSupplier(createSupplierDto: CreateSupplierDto) {
    try {
      return await this.prisma.supplier.create({
        data: createSupplierDto,
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Supplier with this name already exists');
      }
      throw error;
    }
  }

  async updateSupplier(id: number, updateSupplierDto: UpdateSupplierDto) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    try {
      return await this.prisma.supplier.update({
        where: { id },
        data: updateSupplierDto,
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Supplier with this name already exists');
      }
      throw error;
    }
  }

  async deleteSupplier(id: number) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    // Delete related products
    await this.prisma.supplierProduct.deleteMany({
      where: { supplierId: id },
    });

    await this.prisma.supplier.delete({
      where: { id },
    });

    return { message: 'Supplier deleted successfully' };
  }

  async addSupplierProduct(createSupplierProductDto: CreateSupplierProductDto) {
    const { supplierId, productId } = createSupplierProductDto;

    const supplier = await this.prisma.supplier.findUnique({
      where: { id: supplierId },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.supplierProduct.create({
      data: {
        supplierId,
        productId,
        externalProductId: createSupplierProductDto.externalProductId,
        price: createSupplierProductDto.price
          ? createSupplierProductDto.price
          : undefined,
        stockQuantity: createSupplierProductDto.stockQuantity,
        lastSyncDate: new Date(),
      },
      include: {
        supplier: true,
        product: true,
      },
    });
  }

  async getSupplierProducts(supplierId: number, skip = 0, take = 10) {
    const supplier = await this.prisma.supplier.findUnique({
      where: { id: supplierId },
    });

    if (!supplier) {
      throw new NotFoundException('Supplier not found');
    }

    const products = await this.prisma.supplierProduct.findMany({
      where: { supplierId },
      skip,
      take,
      include: {
        product: true,
      },
    });

    const total = await this.prisma.supplierProduct.count({
      where: { supplierId },
    });

    return { products, total };
  }

  async getProductSuppliers(productId: number) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.supplierProduct.findMany({
      where: { productId },
      include: {
        supplier: true,
      },
    });
  }

  async updateSupplierProduct(id: number, updateData: any) {
    const supplierProduct = await this.prisma.supplierProduct.findUnique({
      where: { id },
    });

    if (!supplierProduct) {
      throw new NotFoundException('Supplier product not found');
    }

    return this.prisma.supplierProduct.update({
      where: { id },
      data: {
        ...updateData,
        lastSyncDate: new Date(),
      },
      include: {
        supplier: true,
        product: true,
      },
    });
  }

  async removeSupplierProduct(id: number) {
    const supplierProduct = await this.prisma.supplierProduct.findUnique({
      where: { id },
    });

    if (!supplierProduct) {
      throw new NotFoundException('Supplier product not found');
    }

    await this.prisma.supplierProduct.delete({
      where: { id },
    });

    return { message: 'Supplier product removed successfully' };
  }
}
