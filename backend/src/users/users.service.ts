import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { AddAddressDto } from './dto/add-address.dto';
import { UpdateProfileDto } from './dto/update-profile.dto';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async getProfile(userId: number) {
    return this.prisma.user.findUnique({
      where: { id: userId },
      include: { role: true },
    });
  }

  async updateProfile(userId: number, updateProfileDto: UpdateProfileDto) {
    return this.prisma.user.update({
      where: { id: userId },
      data: updateProfileDto,
      include: { role: true },
    });
  }

  async getAddresses(userId: number) {
    return this.prisma.userAddress.findMany({
      where: { userId },
    });
  }

  async addAddress(userId: number, addAddressDto: AddAddressDto) {
    // If setting as default, unset others
    if (addAddressDto.isDefault) {
      await this.prisma.userAddress.updateMany({
        where: { userId },
        data: { isDefault: false },
      });
    }

    return this.prisma.userAddress.create({
      data: {
        ...addAddressDto,
        userId,
      },
    });
  }

  async getAllUsers() {
    return this.prisma.user.findMany({
      include: { role: true },
      orderBy: { createdAt: 'desc' },
    });
  }

  async updateUserRole(userId: number, roleName: string) {
    const role = await this.prisma.role.findUnique({ where: { roleName } });
    if (!role) {
      throw new Error('Role not found');
    }

    return this.prisma.user.update({
      where: { id: userId },
      data: { roleId: role.id },
      include: { role: true },
    });
  }
}
