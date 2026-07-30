import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import axios from 'axios';

export interface SearchResult {
  source: 'shop' | 'ozon' | 'wildberries' | 'yula' | 'exist' | 'drom' | 'avito';
  url: string;
  title: string;
  price?: number;
  currency?: string;
  availability?: string;
  imageUrl?: string;
}

export interface ProductSearchResponse {
  query: string;
  results: SearchResult[];
  totalShop: number;
  totalMarketplaces: number;
  totalOtherShops: number;
}

@Injectable()
export class ProductSearchService {
  private marketplaceTimeout = 15000;

  constructor(private prisma: PrismaService) {}

  async searchProducts(query: string): Promise<ProductSearchResponse> {
    const searchTerms = this.extractSearchTerms(query);

    const [shopResults, marketplaceResults, otherShopResults] = await Promise.all([
      this.searchShopProducts(searchTerms),
      this.searchMarketplaces(searchTerms),
      this.searchOtherShops(searchTerms),
    ]);

    const totalResults = shopResults.length + marketplaceResults.length + otherShopResults.length;

    return {
      query,
      results: [...shopResults, ...marketplaceResults, ...otherShopResults],
      totalShop: shopResults.length,
      totalMarketplaces: marketplaceResults.length,
      totalOtherShops: otherShopResults.length,
    };
  }

  private extractSearchTerms(query: string): string {
    const queryLower = query.toLowerCase();
    
    const stopWords = ['как', 'что', 'где', 'купить', 'цена', 'сколько', 'стоимость', 'отзывы', 'подобрать', 'посоветуешь', 'какие', 'какой', 'для', 'на', 'моя', 'моё', 'мой'];
    const terms = queryLower.split(/\s+/).filter(w => !stopWords.includes(w) && w.length > 1);
    
    return terms.join(' ');
  }

  private async searchShopProducts(searchTerms: string): Promise<SearchResult[]> {
    try {
      const products = await this.prisma.product.findMany({
        where: {
          OR: [
            { name: { contains: searchTerms, mode: 'insensitive' } },
            { description: { contains: searchTerms, mode: 'insensitive' } },
            { articleNumber: { contains: searchTerms, mode: 'insensitive' } },
          ],
        },
        include: {
          manufacturer: true,
          images: { where: { isPrimary: true }, take: 1 },
        },
        take: 5,
      });

      return products.map(p => ({
        source: 'shop' as const,
        url: `/products/${p.id}`,
        title: `${p.manufacturer?.name || ''} ${p.name}`.trim(),
        price: Number(p.price),
        currency: 'RUB',
        availability: p.stockQuantity > 0 ? 'В наличии' : 'Под заказ',
        imageUrl: p.images[0]?.url,
      }));
    } catch (error) {
      console.error('Shop search error:', error);
      return [];
    }
  }

  private async searchMarketplaces(searchTerms: string): Promise<SearchResult[]> {
    const [ozon, wildberries, yula] = await Promise.allSettled([
      this.searchOzon(searchTerms),
      this.searchWildberries(searchTerms),
      this.searchYula(searchTerms),
    ]);

    const results: SearchResult[] = [];
    if (ozon.status === 'fulfilled') results.push(...ozon.value);
    if (wildberries.status === 'fulfilled') results.push(...wildberries.value);
    if (yula.status === 'fulfilled') results.push(...yula.value);

    return results.slice(0, 5);
  }

  private async searchOtherShops(searchTerms: string): Promise<SearchResult[]> {
    const [exist, drom, avito] = await Promise.allSettled([
      this.searchExist(searchTerms),
      this.searchDrom(searchTerms),
      this.searchAvito(searchTerms),
    ]);

    const results: SearchResult[] = [];
    if (exist.status === 'fulfilled') results.push(...exist.value);
    if (drom.status === 'fulfilled') results.push(...drom.value);
    if (avito.status === 'fulfilled') results.push(...avito.value);

    return results.slice(0, 5);
  }

  private async searchOzon(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://www.ozon.ru/search/?text=${searchQuery}`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept-Language': 'ru-RU,ru',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const itemRegex = /"product(?:Card)?"(?:Id)?"\s*:\s*(\d+)[^}]*?"title"\s*:\s*"([^"]+)"/g;
      let match;
      let count = 0;
      
      while ((match = itemRegex.exec(html)) !== null && count < 3) {
        const productId = match[1];
        const title = this.decodeHtmlEntities(match[2].slice(0, 100));
        
        results.push({
          source: 'ozon',
          url: `https://www.ozon.ru/product/${productId}`,
          title,
        });
        count++;
      }

      if (results.length === 0) {
        const linkRegex = new RegExp('href="(\\/product\/\\d+)[^"]*"([^"]+)"[^>]*>([^<]+)<\\/a>', 'g');
        let linkMatch;
        count = 0;
        while ((linkMatch = linkRegex.exec(html)) !== null && count < 3) {
          results.push({
            source: 'ozon',
            url: 'https://www.ozon.ru' + linkMatch[1],
            title: this.decodeHtmlEntities(linkMatch[3].slice(0, 100)),
          });
          count++;
        }
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Ozon search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private async searchWildberries(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://www.wildberries.ru/search/?search=${searchQuery}`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept-Language': 'ru-RU,ru',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const linkRegex = new RegExp('href="(\\/catalog\\/[a-z0-9-]+\\/(\\d+)\\?[^"]*)"[^>]*>([^<]+)<\\/a>', 'g');
      let match;
      let count = 0;
      
      while ((match = linkRegex.exec(html)) !== null && count < 3) {
        const cardId = match[2];
        const title = this.decodeHtmlEntities(match[3].slice(0, 100));
        
        results.push({
          source: 'wildberries',
          url: `https://www.wildberries.ru/catalog/${cardId}.aspx`,
          title,
        });
        count++;
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Wildberries search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private async searchYula(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://youla.ru/search?q=${searchQuery}&category_id=10`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept-Language': 'ru-RU,ru',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const linkRegex = new RegExp('href="(\\/product\\/[a-z0-9-]+)"[^>]*>([^<]+)<\\/a>', 'g');
      let match;
      let count = 0;
      
      while ((match = linkRegex.exec(html)) !== null && count < 3) {
        results.push({
          source: 'yula',
          url: 'https://youla.ru' + match[1],
          title: this.decodeHtmlEntities(match[2].slice(0, 100)),
        });
        count++;
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Yula search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private async searchExist(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://www.exist.ru/catalog/Parts?q=${searchQuery}`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const linkRegex = new RegExp('href="(\\/catalog\\/[a-z0-9_\\/]+\\/[a-z0-9]+)"[^>]*>([^<]+)<\\/a>', 'g');
      let match;
      let count = 0;
      
      while ((match = linkRegex.exec(html)) !== null && count < 3) {
        results.push({
          source: 'exist',
          url: 'https://www.exist.ru' + match[1],
          title: this.decodeHtmlEntities(match[2].slice(0, 100)),
        });
        count++;
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Exist search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private async searchDrom(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://www.drom.ru/parts/?q=${searchQuery}`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const linkRegex = new RegExp('href="(\\/parts\\/[a-z0-9_-]+\\.html)"[^>]*>([^<]+)<\\/a>', 'g');
      let match;
      let count = 0;
      
      while ((match = linkRegex.exec(html)) !== null && count < 3) {
        results.push({
          source: 'drom',
          url: 'https://www.drom.ru' + match[1],
          title: this.decodeHtmlEntities(match[2].slice(0, 100)),
        });
        count++;
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Drom search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private async searchAvito(query: string): Promise<SearchResult[]> {
    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), this.marketplaceTimeout);

    try {
      const searchQuery = encodeURIComponent(query);
      const response = await axios.get(
        `https://www.avito.ru/moskva?q=${searchQuery}&categoryId=10`,
        {
          signal: controller.signal,
          headers: {
            'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36',
            'Accept-Language': 'ru-RU,ru',
          },
          timeout: this.marketplaceTimeout,
        }
      );

      const html = response.data;
      const results: SearchResult[] = [];
      
      const linkRegex = new RegExp('href="(\/moskva\\/[a-z0-9_-]+\\/\\d+)"[^>]*>([^<]+)<\\/a>', 'g');
      let match;
      let count = 0;
      
      while ((match = linkRegex.exec(html)) !== null && count < 3) {
        results.push({
          source: 'avito',
          url: 'https://www.avito.ru' + match[1],
          title: this.decodeHtmlEntities(match[2].slice(0, 100)),
        });
        count++;
      }

      clearTimeout(timeout);
      return results;
    } catch (error) {
      clearTimeout(timeout);
      console.error('Avito search error:', error instanceof Error ? error.message : 'Unknown');
      return [];
    }
  }

  private decodeHtmlEntities(text: string): string {
    return text
      .replace(/&amp;/g, '&')
      .replace(/&lt;/g, '<')
      .replace(/&gt;/g, '>')
      .replace(/&quot;/g, '"')
      .replace(/&#39;/g, "'")
      .replace(/&nbsp;/g, ' ');
  }
}