import {
  Controller,
  Get,
  Post,
  Patch,
  Delete,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { SuppliersService } from './suppliers.service';
import {
  CreateSupplierDto,
  UpdateSupplierDto,
  CreateSupplierProductDto,
} from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('suppliers')
export class SuppliersController {
  constructor(private suppliersService: SuppliersService) {}

  @Get()
  async getSuppliers(
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.suppliersService.getSuppliers(skip, take);
  }

  @Get(':id')
  async getSupplierById(@Param('id') id: string) {
    return this.suppliersService.getSupplierById(parseInt(id));
  }

  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async createSupplier(@Body() createSupplierDto: CreateSupplierDto) {
    return this.suppliersService.createSupplier(createSupplierDto);
  }

  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateSupplier(
    @Param('id') id: string,
    @Body() updateSupplierDto: UpdateSupplierDto,
  ) {
    return this.suppliersService.updateSupplier(parseInt(id), updateSupplierDto);
  }

  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async deleteSupplier(@Param('id') id: string) {
    return this.suppliersService.deleteSupplier(parseInt(id));
  }

  @Post('products')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async addSupplierProduct(@Body() createSupplierProductDto: CreateSupplierProductDto) {
    return this.suppliersService.addSupplierProduct(createSupplierProductDto);
  }

  @Get(':supplierId/products')
  async getSupplierProducts(
    @Param('supplierId') supplierId: string,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.suppliersService.getSupplierProducts(parseInt(supplierId), skip, take);
  }

  @Get('product/:productId')
  async getProductSuppliers(@Param('productId') productId: string) {
    return this.suppliersService.getProductSuppliers(parseInt(productId));
  }

  @Patch('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateSupplierProduct(
    @Param('id') id: string,
    @Body() updateData: any,
  ) {
    return this.suppliersService.updateSupplierProduct(parseInt(id), updateData);
  }

  @Delete('products/:id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async removeSupplierProduct(@Param('id') id: string) {
    return this.suppliersService.removeSupplierProduct(parseInt(id));
  }
}
