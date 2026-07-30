import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { CatalogService } from './catalog.service';
import {
  CreateCarBrandDto,
  CreateCarModelDto,
  CreateCarModificationDto,
  CreateProductCompatibilityDto,
  SearchCompatibleProductsDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('catalog')
export class CatalogController {
  constructor(private catalogService: CatalogService) {}

  // Car Brands
  @Get('brands')
  async getCarBrands() {
    return this.catalogService.getCarBrands();
  }

  @Get('brands/:id')
  async getCarBrandById(@Param('id') id: string) {
    return this.catalogService.getCarBrandById(parseInt(id));
  }

  @Post('brands')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createCarBrand(@Body() createCarBrandDto: CreateCarBrandDto) {
    return this.catalogService.createCarBrand(createCarBrandDto);
  }

  // Car Models
  @Get('models/brand/:brandId')
  async getCarModelsByBrand(@Param('brandId') brandId: string) {
    return this.catalogService.getCarModelsByBrand(parseInt(brandId));
  }

  @Get('models/:id')
  async getCarModelById(@Param('id') id: string) {
    return this.catalogService.getCarModelById(parseInt(id));
  }

  @Post('models')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createCarModel(@Body() createCarModelDto: CreateCarModelDto) {
    return this.catalogService.createCarModel(createCarModelDto);
  }

  // Car Modifications
  @Get('modifications/model/:modelId')
  async getCarModifications(@Param('modelId') modelId: string) {
    return this.catalogService.getCarModifications(parseInt(modelId));
  }

  @Get('modifications/:id')
  async getCarModificationById(@Param('id') id: string) {
    return this.catalogService.getCarModificationById(parseInt(id));
  }

  @Post('modifications')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createCarModification(@Body() createCarModificationDto: CreateCarModificationDto) {
    return this.catalogService.createCarModification(createCarModificationDto);
  }

  // Product Compatibility
  @Post('compatibility')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async addProductCompatibility(
    @Body() createProductCompatibilityDto: CreateProductCompatibilityDto,
  ) {
    return this.catalogService.addProductCompatibility(createProductCompatibilityDto);
  }

  @Post('compatibility/search')
  async searchCompatibleProducts(
    @Body() searchCompatibleProductsDto: SearchCompatibleProductsDto,
  ) {
    return this.catalogService.searchCompatibleProducts(searchCompatibleProductsDto);
  }

  @Get('compatibility/product/:productId')
  async getProductCompatibilities(@Param('productId') productId: string) {
    return this.catalogService.getProductCompatibilities(parseInt(productId));
  }

  @Delete('compatibility/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async removeProductCompatibility(@Param('id') id: string) {
    return this.catalogService.removeProductCompatibility(parseInt(id));
  }
}
