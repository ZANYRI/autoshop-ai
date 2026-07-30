import { Controller, Get, Query } from '@nestjs/common';
import { WebSearchService } from './web-search.service';

@Controller('web-search')
export class WebSearchController {
  constructor(private readonly webSearchService: WebSearchService) {}

  @Get()
  async search(@Query('q') query: string, @Query('limit') limit?: string) {
    if (!query) {
      return { error: 'Query parameter q is required' };
    }
    const results = await this.webSearchService.search(
      query,
      limit ? parseInt(limit) : 10,
    );
    return results;
  }
}
