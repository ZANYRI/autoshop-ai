import { Body, Controller, Get, Patch, Post, UseGuards, Request, Param } from '@nestjs/common';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { UsersService } from './users.service';
import { AddAddressDto } from './dto/add-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Controller('users')
@UseGuards(JwtAuthGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Get('me')
  getProfile(@Request() req) {
    return this.usersService.getProfile(req.user.id);
  }

  @Patch('me')
  updateProfile(@Request() req, @Body() updateProfileDto: UpdateProfileDto) {
    return this.usersService.updateProfile(req.user.id, updateProfileDto);
  }

  @Get('me/addresses')
  getAddresses(@Request() req) {
    return this.usersService.getAddresses(req.user.id);
  }

  @Post('me/addresses')
  addAddress(@Request() req, @Body() addAddressDto: AddAddressDto) {
    return this.usersService.addAddress(req.user.id, addAddressDto);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin')
  getAllUsers() {
    return this.usersService.getAllUsers();
  }

  @Patch('admin/:id/role')
  @UseGuards(RolesGuard)
  @Roles('admin')
  updateUserRole(@Param('id') id: string, @Body() body: { role: string }) {
    return this.usersService.updateUserRole(+id, body.role);
  }
}
