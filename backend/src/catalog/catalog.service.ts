import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import {
  CreateCarBrandDto,
  CreateCarModelDto,
  CreateCarModificationDto,
  CreateProductCompatibilityDto,
  SearchCompatibleProductsDto,
} from './dto';

@Injectable()
export class CatalogService {
  constructor(private prisma: PrismaService) {}

  // Car Brands
  async getCarBrands() {
    return this.prisma.carBrand.findMany({
      include: {
        models: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async getCarBrandById(id: number) {
    const brand = await this.prisma.carBrand.findUnique({
      where: { id },
      include: {
        models: {
          include: {
            modifications: true,
          },
        },
      },
    });

    if (!brand) {
      throw new NotFoundException('Car brand not found');
    }

    return brand;
  }

  async createCarBrand(createCarBrandDto: CreateCarBrandDto) {
    try {
      return await this.prisma.carBrand.create({
        data: createCarBrandDto,
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Car brand with this name already exists');
      }
      throw error;
    }
  }

  // Car Models
  async getCarModelsByBrand(brandId: number) {
    const brand = await this.prisma.carBrand.findUnique({
      where: { id: brandId },
    });

    if (!brand) {
      throw new NotFoundException('Car brand not found');
    }

    return this.prisma.carModel.findMany({
      where: { brandId },
      include: {
        modifications: true,
      },
      orderBy: {
        name: 'asc',
      },
    });
  }

  async getCarModelById(id: number) {
    const model = await this.prisma.carModel.findUnique({
      where: { id },
      include: {
        brand: true,
        modifications: true,
      },
    });

    if (!model) {
      throw new NotFoundException('Car model not found');
    }

    return model;
  }

  async createCarModel(createCarModelDto: CreateCarModelDto) {
    const brand = await this.prisma.carBrand.findUnique({
      where: { id: createCarModelDto.brandId },
    });

    if (!brand) {
      throw new NotFoundException('Car brand not found');
    }

    try {
      return await this.prisma.carModel.create({
        data: createCarModelDto,
        include: {
          brand: true,
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Car model with this name already exists for this brand');
      }
      throw error;
    }
  }

  // Car Modifications
  async getCarModifications(modelId: number) {
    const model = await this.prisma.carModel.findUnique({
      where: { id: modelId },
    });

    if (!model) {
      throw new NotFoundException('Car model not found');
    }

    return this.prisma.carModification.findMany({
      where: { modelId },
      include: {
        model: {
          include: {
            brand: true,
          },
        },
      },
    });
  }

  async getCarModificationById(id: number) {
    const modification = await this.prisma.carModification.findUnique({
      where: { id },
      include: {
        model: {
          include: {
            brand: true,
          },
        },
        compatibility: {
          include: {
            product: true,
          },
        },
      },
    });

    if (!modification) {
      throw new NotFoundException('Car modification not found');
    }

    return modification;
  }

  async createCarModification(createCarModificationDto: CreateCarModificationDto) {
    const model = await this.prisma.carModel.findUnique({
      where: { id: createCarModificationDto.modelId },
    });

    if (!model) {
      throw new NotFoundException('Car model not found');
    }

    try {
      return await this.prisma.carModification.create({
        data: createCarModificationDto,
        include: {
          model: {
            include: {
              brand: true,
            },
          },
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException(
          'Car modification with these parameters already exists for this model',
        );
      }
      throw error;
    }
  }

  // Product Compatibility
  async addProductCompatibility(createProductCompatibilityDto: CreateProductCompatibilityDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: createProductCompatibilityDto.productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    const modification = await this.prisma.carModification.findUnique({
      where: { id: createProductCompatibilityDto.modificationId },
    });

    if (!modification) {
      throw new NotFoundException('Car modification not found');
    }

    try {
      return await this.prisma.productCompatibility.create({
        data: createProductCompatibilityDto,
        include: {
          product: true,
          modification: {
            include: {
              model: {
                include: {
                  brand: true,
                },
              },
            },
          },
        },
      });
    } catch (error) {
      if (error.code === 'P2002') {
        throw new ConflictException('Product is already compatible with this modification');
      }
      throw error;
    }
  }

  async searchCompatibleProducts(
    searchCompatibleProductsDto: SearchCompatibleProductsDto,
  ) {
    const { modificationId, search = '', skip = 0, take = 10 } = searchCompatibleProductsDto;

    const modification = await this.prisma.carModification.findUnique({
      where: { id: modificationId },
    });

    if (!modification) {
      throw new NotFoundException('Car modification not found');
    }

    const where = {
      modification: {
        id: modificationId,
      },
      product: {
        name: {
          contains: search,
          mode: 'insensitive' as const,
        },
      },
    };

    const compatibility = await this.prisma.productCompatibility.findMany({
      where,
      skip,
      take,
      include: {
        product: {
          include: {
            manufacturer: true,
            category: true,
          },
        },
      },
    });

    const total = await this.prisma.productCompatibility.count({
      where,
    });

    return {
      products: compatibility.map((c) => c.product),
      total,
    };
  }

  async getProductCompatibilities(productId: number) {
    const product = await this.prisma.product.findUnique({
      where: { id: productId },
    });

    if (!product) {
      throw new NotFoundException('Product not found');
    }

    return this.prisma.productCompatibility.findMany({
      where: { productId },
      include: {
        modification: {
          include: {
            model: {
              include: {
                brand: true,
              },
            },
          },
        },
      },
    });
  }

  async removeProductCompatibility(id: number) {
    const compatibility = await this.prisma.productCompatibility.findUnique({
      where: { id },
    });

    if (!compatibility) {
      throw new NotFoundException('Product compatibility not found');
    }

    await this.prisma.productCompatibility.delete({
      where: { id },
    });

    return { message: 'Product compatibility removed successfully' };
  }
}
