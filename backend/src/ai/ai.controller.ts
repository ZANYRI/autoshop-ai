import {
  Controller,
  Get,
  Post,
  Delete,
  Patch,
  Body,
  Param,
  UseGuards,
  Request,
} from '@nestjs/common';
import { AiService } from './ai.service';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';
import { RolesGuard } from '../auth/guards/roles.guard';
import { Roles } from '../auth/decorators/roles.decorator';
import { IsString, IsOptional, IsInt } from 'class-validator';
import { Type } from 'class-transformer';

class UpdateConfigDto {
  @IsString() provider: string;
  @IsString() model: string;
  @IsString() @IsOptional() apiKey?: string;
  @IsString() @IsOptional() apiUrl?: string;
}

class SearchReviewsDto {
  @IsString() productName: string;
}

class ChatDto {
  @IsString() query: string;
  @IsInt() @IsOptional() @Type(() => Number) sessionId?: number;
}

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Get('config')
  async getConfig() {
    return this.aiService.getConfig();
  }

  @Get('ollama-models')
  async getOllamaModels() {
    return this.aiService.getOllamaModels();
  }

  @Post('test')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async testConnection() {
    return this.aiService.testConnection();
  }

  @Patch('config')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles('admin')
  async updateConfig(@Request() req, @Body() dto: UpdateConfigDto) {
    return this.aiService.updateConfig(req.user.id, dto);
  }

  @Post('search-reviews')
  async searchReviews(@Body() dto: SearchReviewsDto) {
    return this.aiService.searchExternalReviews(dto.productName);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions')
  async getSessions(@Request() req) {
    return this.aiService.getUserSessions(req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Get('sessions/:id')
  async getSession(@Param('id') id: number, @Request() req) {
    return this.aiService.getSession(+id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Delete('sessions/:id')
  async deleteSession(@Param('id') id: number, @Request() req) {
    return this.aiService.deleteSession(+id, req.user.id);
  }

  @UseGuards(JwtAuthGuard)
  @Post('chat')
  async chat(@Request() req, @Body() body: ChatDto) {
    return this.aiService.chatWithSearch(
      body.query,
      req.user.id,
      body.sessionId,
    );
  }
}
