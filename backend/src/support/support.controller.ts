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
import { SupportService } from './support.service';
import { CreateSupportTicketDto, UpdateSupportTicketDto } from './dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';

@Controller('support')
@UseGuards(JwtAuthGuard)
export class SupportController {
  constructor(private supportService: SupportService) {}

  @Post('tickets')
  async createTicket(@Request() req, @Body() createSupportTicketDto: CreateSupportTicketDto) {
    return this.supportService.createTicket(req.user.id, createSupportTicketDto);
  }

  @Get('tickets')
  async getTicketsByUser(
    @Request() req,
    @Query('skip') skip = 0,
    @Query('take') take = 10,
  ) {
    return this.supportService.getTicketsByUser(req.user.id, skip, take);
  }

  @Get('tickets/:id')
  async getTicketById(@Request() req, @Param('id') id: string) {
    return this.supportService.getTicketById(parseInt(id), req.user.id);
  }

  @Patch('tickets/:id')
  async updateTicket(
    @Request() req,
    @Param('id') id: string,
    @Body() updateSupportTicketDto: UpdateSupportTicketDto,
  ) {
    return this.supportService.updateTicket(parseInt(id), req.user.id, updateSupportTicketDto);
  }

  @Patch('tickets/:id/close')
  async closeTicket(@Request() req, @Param('id') id: string) {
    return this.supportService.closeTicket(parseInt(id), req.user.id);
  }

  @Get('admin/all')
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager', 'support')
  async getAllTickets(
    @Query('skip') skip = 0,
    @Query('take') take = 10,
    @Query('status') status?: string,
  ) {
    return this.supportService.getAllTickets(skip, take, status);
  }

  @Patch('admin/tickets/:id/close')
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager', 'support')
  async closeTicketAdmin(@Param('id') id: string) {
    return this.supportService.closeTicketAdmin(parseInt(id));
  }

  @Patch('admin/tickets/:id/reply')
  @UseGuards(RolesGuard)
  @Roles('admin', 'manager', 'support')
  async replyToTicketAdmin(
    @Param('id') id: string,
    @Body() body: { reply: string; status?: string },
  ) {
    return this.supportService.replyToTicketAdmin(parseInt(id), body.reply, body.status);
  }
}
