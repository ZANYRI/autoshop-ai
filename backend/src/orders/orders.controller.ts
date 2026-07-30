import {
  Controller,
  Get,
  Post,
  Patch,
  Body,
  Param,
  Query,
  UseGuards,
  Request,
} from '@nestjs/common';
import { OrdersService } from './orders.service';
import { CreateOrderDto, UpdateOrderStatusDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('orders')
@UseGuards(JwtAuthGuard)
export class OrdersController {
  constructor(private ordersService: OrdersService) {}

  @Post()
  async createOrder(@Request() req, @Body() createOrderDto: CreateOrderDto) {
    return this.ordersService.createOrder(req.user.id, createOrderDto);
  }

  @Get()
  async getOrders(
    @Request() req,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.ordersService.getOrders(req.user.id, skip, take);
  }

  @Get(':id')
  async getOrderById(@Request() req, @Param('id') id: string) {
    return this.ordersService.getOrderById(parseInt(id), req.user.id);
  }

  @Patch(':id/status')
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager')
  async updateOrderStatus(
    @Param('id') id: string,
    @Body() updateOrderStatusDto: UpdateOrderStatusDto,
  ) {
    return this.ordersService.updateOrderStatus(parseInt(id), updateOrderStatusDto);
  }

  @Patch(':id/cancel')
  async cancelOrder(@Request() req, @Param('id') id: string) {
    return this.ordersService.cancelOrder(parseInt(id), req.user.id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager')
  async getAdminOrders(
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('status') status?: string,
  ) {
    return this.ordersService.getAdminOrders(Number(skip), Number(take), status);
  }
}
