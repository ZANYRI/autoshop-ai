import { Injectable, NotFoundException, BadRequestException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateSupportTicketDto, UpdateSupportTicketDto } from './dto';

@Injectable()
export class SupportService {
  constructor(private prisma: PrismaService) {}

  async createTicket(userId: number, createSupportTicketDto: CreateSupportTicketDto) {
    return this.prisma.supportTicket.create({
      data: {
        userId,
        ...createSupportTicketDto,
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getTicketsByUser(userId: number, skip = 0, take = 10) {
    const tickets = await this.prisma.supportTicket.findMany({
      where: { userId },
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await this.prisma.supportTicket.count({
      where: { userId },
    });

    return { tickets, total };
  }

  async getTicketById(id: number, userId: number) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!ticket) {
      throw new NotFoundException('Support ticket not found');
    }

    if (ticket.userId !== userId) {
      throw new BadRequestException('Ticket does not belong to user');
    }

    return ticket;
  }

  async updateTicket(id: number, userId: number, updateSupportTicketDto: UpdateSupportTicketDto) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException('Support ticket not found');
    }

    if (ticket.userId !== userId) {
      throw new BadRequestException('Ticket does not belong to user');
    }

    return this.prisma.supportTicket.update({
      where: { id },
      data: updateSupportTicketDto,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async closeTicket(id: number, userId: number) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException('Support ticket not found');
    }

    if (ticket.userId !== userId) {
      throw new BadRequestException('Ticket does not belong to user');
    }

    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: 'closed',
        closedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async getAllTickets(skip = 0, take = 10, status?: string) {
    const where = status ? { status } : {};

    const tickets = await this.prisma.supportTicket.findMany({
      where,
      skip,
      take,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    const total = await this.prisma.supportTicket.count({
      where,
    });

    return { tickets, total };
  }

  async closeTicketAdmin(id: number) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException('Support ticket not found');
    }

    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        status: 'closed',
        closedAt: new Date(),
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }

  async replyToTicketAdmin(id: number, reply: string, status?: string) {
    const ticket = await this.prisma.supportTicket.findUnique({
      where: { id },
    });

    if (!ticket) {
      throw new NotFoundException('Support ticket not found');
    }

    const replyBlock = `\n\n---\nОтвет поддержки (${new Date().toLocaleString('ru-RU')}):\n${reply}`;

    return this.prisma.supportTicket.update({
      where: { id },
      data: {
        message: `${ticket.message}${replyBlock}`,
        status: status || 'in_progress',
      },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });
  }
}
