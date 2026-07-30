import { Module } from '@nestjs/common';
import { WebSearchService } from './web-search.service';
import { WebSearchController } from './web-search.controller';

@Module({
  providers: [WebSearchService],
  controllers: [WebSearchController],
  exports: [WebSearchService],
})
export class WebSearchModule {}
