import { Injectable } from '@nestjs/common';
import axios from 'axios';

export interface SearchResult {
  title: string;
  url: string;
  content: string;
  engine: string;
}

export interface SearchResponse {
  results: SearchResult[];
  query: string;
  numberOfResults: number;
}

@Injectable()
export class WebSearchService {
  private readonly searxngUrl: string;

  constructor() {
    this.searxngUrl = process.env.SEARXNG_API_URL || 'http://searxng:8080';
  }

  async search(query: string, limit: number = 10): Promise<SearchResponse> {
    try {
      const response = await axios.get(`${this.searxngUrl}/search`, {
        params: {
          q: query,
          format: 'json',
         engines: 'google,duckduckgo,startpage',
          limit: limit,
        },
        headers: {
          'X-Forwarded-For': '127.0.0.1',
        },
        timeout: 30000,
      });

      const data = response.data;
      const results: SearchResult[] = (data.results || []).map((r: any) => ({
        title: r.title || '',
        url: r.url || '',
        content: r.content || '',
        engine: r.engine || 'unknown',
      }));

      return {
        results,
        query: data.query || query,
        numberOfResults: results.length,
      };
    } catch (error) {
      console.error('Web search error:', error);
      return {
        results: [],
        query,
        numberOfResults: 0,
      };
    }
  }

  async searchWithOllamaSummary(query: string, ollamaUrl: string = 'http://host.docker.internal:11434'): Promise<{results: SearchResult[], summary: string}> {
    const searchResults = await this.search(query, 10);
    
    if (searchResults.results.length === 0) {
      return { results: [], summary: 'No results found' };
    }

    let summary = '';
    try {
      const context = searchResults.results
        .slice(0, 5)
        .map((r, i) => `[${i + 1}] ${r.title}\n${r.url}\n${r.content.substring(0, 200)}...`)
        .join('\n\n');

      const summaryResponse = await axios.post(
        `${ollamaUrl}/api/generate`,
        {
              model: 'qwen3.5:9b',
          prompt: `Based on the following search results for "${query}", provide a brief 2-3 sentence summary:\n\n${context}\n\nSummary:`,
          stream: false,
        },
        { timeout: 60000 }
      );

      summary = summaryResponse.data.response || '';
    } catch (error) {
      console.error('Ollama summary error:', error);
      summary = 'Could not generate summary';
    }

    return { results: searchResults.results, summary };
  }
}
