import {
  Controller,
  Get,
  Post,
  Delete,
  Param,
  Body,
  UseGuards,
  Request,
} from '@nestjs/common';
import { WishlistService } from './wishlist.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { IsNumber } from 'class-validator';

class AddToWishlistDto {
  @IsNumber()
  productId: number;
}

@Controller('wishlist')
@UseGuards(JwtAuthGuard)
export class WishlistController {
  constructor(private readonly wishlistService: WishlistService) {}

  @Get()
  async getWishlist(@Request() req) {
    return this.wishlistService.getWishlist(req.user.id);
  }

  @Post()
  async addItem(@Request() req, @Body() dto: AddToWishlistDto) {
    return this.wishlistService.addItem(req.user.id, dto.productId);
  }

  @Delete(':id')
  async removeItem(@Request() req, @Param('id') id: string) {
    return this.wishlistService.removeItem(req.user.id, +id);
  }
}