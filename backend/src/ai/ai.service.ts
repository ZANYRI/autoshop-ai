import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { encrypt, decrypt } from '../lib/encryption';
import axios from 'axios';
import http from 'http';

const OLLAMA_TIMEOUT = 120000;

interface ChatMessage {
  role: 'system' | 'user' | 'assistant';
  content: string;
}

interface ChatResponse {
  message: string;
  done: boolean;
}

const MAX_RESPONSE_CHARS = 1800;

function clampResponse(text: string) {
  const trimmed = text.trim();
  if (trimmed.length <= MAX_RESPONSE_CHARS) return trimmed;
  return `${trimmed.slice(0, MAX_RESPONSE_CHARS)}...`;
}

@Injectable()
export class AiService {
  constructor(private prisma: PrismaService) {}

  async getConfig() {
    const config = await this.prisma.aiConfig.findFirst();
    if (!config) {
      return null;
    }

    return {
      id: config.id,
      provider: config.provider,
      model: config.model,
      hasApiKey: !!config.apiKey,
      apiUrl: config.apiUrl,
      updatedAt: config.updatedAt,
    };
  }

  async updateConfig(
    userId: number,
    data: {
      provider: string;
      model: string;
      apiKey?: string;
      apiUrl?: string;
    },
  ) {
    const apiKeyEncrypted = data.apiKey ? encrypt(data.apiKey) : null;

    const existing = await this.prisma.aiConfig.findFirst();

    if (existing) {
      return this.prisma.aiConfig.update({
        where: { id: existing.id },
        data: {
          provider: data.provider,
          model: data.model,
          apiKey: apiKeyEncrypted,
          apiUrl: data.apiUrl || null,
          updatedBy: userId,
        },
      });
    }

    return this.prisma.aiConfig.create({
      data: {
        provider: data.provider,
        model: data.model,
        apiKey: apiKeyEncrypted,
        apiUrl: data.apiUrl || null,
        updatedBy: userId,
      },
    });
  }

  async getAiProvider() {
    const config = await this.prisma.aiConfig.findFirst();
    if (!config) {
      throw new NotFoundException('AI configuration not found');
    }

    return {
      provider: config.provider,
      model: config.model,
      apiKey: config.apiKey ? decrypt(config.apiKey) : null,
      apiUrl: config.apiUrl,
    };
  }

  async testConnection() {
    const config = await this.getAiProvider();

    try {
      switch (config.provider) {
        case 'ollama':
          return this.testOllama(config.model);
        case 'gigachat':
          return this.testGigaChat(config.model, config.apiKey!);
        case 'gemini':
          return this.testGemini(config.model, config.apiKey!);
        case 'openai':
          return this.testOpenAI(config.model, config.apiKey!, config.apiUrl || undefined);
        default:
          throw new Error(`Unknown provider: ${config.provider}`);
      }
    } catch (error) {
      return {
        success: false,
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private async testOllama(model: string) {
    try {
      const response = await axios.get('http://localhost:11434/api/tags', {
        timeout: 10000,
      });
      return { success: true, models: response.data.models?.map((m: any) => m.name) || [] };
    } catch {
      return { success: false, error: 'Failed to connect to Ollama' };
    }
  }

  private async testGigaChat(model: string, apiKey: string) {
    try {
      const response = await axios.post(
        'https://api.sberdevices.ru/llm/v1/chat/completions',
        {
          model,
          messages: [{ role: 'user', content: 'test' }],
        },
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          timeout: 10000,
        },
      );
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to connect to GigaChat' };
    }
  }

  private async testGemini(model: string, apiKey: string) {
    try {
      const response = await axios.post(
        `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`,
        {
          contents: [{ parts: [{ text: 'Hi' }] }],
        },
        { timeout: 10000 },
      );
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to connect to Gemini' };
    }
  }

  private async testOpenAI(model: string, apiKey: string, apiUrl?: string) {
    try {
      const baseUrl = apiUrl || 'https://api.openai.com/v1';
      const response = await axios.post(
        `${baseUrl}/chat/completions`,
        {
          model,
          messages: [{ role: 'user', content: 'test' }],
        },
        {
          headers: { Authorization: `Bearer ${apiKey}` },
          timeout: 10000,
        },
      );
      return { success: true };
    } catch {
      return { success: false, error: 'Failed to connect to OpenAI' };
    }
  }

  async getOllamaModels() {
    try {
      const response = await axios.get('http://localhost:11434/api/tags', {
        timeout: 10000,
      });
      return response.data.models?.map((m: any) => m.name) || [];
    } catch {
      return [];
    }
  }

  async searchExternalReviews(productName: string) {
    const searxngUrl = process.env.SEARXNG_API_URL || 'http://searxng:8080';
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://host.docker.internal:11434';

    try {
      const searchQuery = `${productName} отзывы drom.ru OR drive2.ru OR ozon.ru OR wildberries.ru`;

      const searchResponse = await axios.get(`${searxngUrl}/search`, {
        params: {
          q: searchQuery,
          format: 'json',
          engines: 'google,duckduckgo,startpage',
          limit: 10,
        },
        headers: { 'X-Forwarded-For': '127.0.0.1' },
        timeout: 30000,
      });

      const results = searchResponse.data.results || [];
      const sources = results.slice(0, 5).map((r: any, idx: number) => ({
        id: idx + 1,
        url: r.url,
        title: r.title,
      }));

      let summary = '';
      if (results.length > 0) {
        const context = results.slice(0, 5)
          .map((r: any, i: number) => `[${i + 1}] ${r.title}\n${r.url}\n${(r.content || '').substring(0, 150)}...`)
          .join('\n\n');

        try {
          summary = await this.callOllama(ollamaUrl, 'qwen3.5:9b', `На основе поисковых результатов для "${productName}" составь краткое резюме отзывов покупателей (2-3 предложения) и укажи основные плюсы и минусы если есть.\n\nРезультаты:\n${context}\n\nРезюме:`);
        } catch {
          summary = 'Не удалось получить AI-резюме';
        }
      }

      return {
        sentimentLabel: 'neutral',
        sentimentScore: 0.5,
        keywords: [],
        recommendation: summary || 'Отзывы не найдены',
        text: summary,
        sources: sources,
        error: null,
      };
    } catch (error) {
      console.error('Error searching reviews:', error);
      return {
        sentimentLabel: 'neutral',
        sentimentScore: 0.5,
        keywords: [],
        recommendation: 'Не удалось найти отзывы',
        error: error instanceof Error ? error.message : 'Unknown error',
      };
    }
  }

  private callOllama(baseUrl: string, model: string, prompt: string): Promise<string> {
    return new Promise((resolve, reject) => {
      const postData = JSON.stringify({
        model,
        prompt,
        stream: false,
        options: {
          temperature: 0.7,
          num_predict: 1024,
        },
        think: false,
      });

      const urlObj = new URL(baseUrl);
      const portStr = urlObj.port || (urlObj.protocol === 'https:' ? '443' : '80');
      const reqOptions: http.RequestOptions = {
        hostname: urlObj.hostname,
        port: parseInt(portStr, 10),
        path: '/api/generate',
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Content-Length': Buffer.byteLength(postData),
        },
      };

      const req = http.request(reqOptions, (res) => {
        let data = '';
        res.on('data', (chunk) => { data += chunk; });
        res.on('end', () => {
          if (res.statusCode !== 200) {
            reject(new Error(`Ollama returned status ${res.statusCode}: ${data.substring(0, 200)}`));
            return;
          }
          try {
            const parsed = JSON.parse(data);
            resolve(parsed.response || '');
          } catch (e) {
            reject(new Error(`Failed to parse Ollama response: ${(e as Error).message}`));
          }
        });
      });

      req.on('error', (e) => reject(e));
      req.setTimeout(OLLAMA_TIMEOUT, () => {
        req.destroy();
        reject(new Error('Ollama timeout'));
      });

      req.write(postData);
      req.end();
    });
  }

  async getUserSessions(userId: number) {
    return this.prisma.chatSession.findMany({
      where: { userId },
      orderBy: { updatedAt: 'desc' },
      select: {
        id: true,
        title: true,
        createdAt: true,
        updatedAt: true,
        _count: { select: { messages: true } },
      },
    });
  }

  async getSession(sessionId: number, userId: number) {
    const session = await this.prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
      include: {
        messages: { orderBy: { createdAt: 'asc' } },
      },
    });
    if (!session) throw new NotFoundException('Сессия не найдена');
    return session;
  }

  async deleteSession(sessionId: number, userId: number) {
    const session = await this.prisma.chatSession.findFirst({
      where: { id: sessionId, userId },
    });
    if (!session) throw new NotFoundException('Сессия не найдена');
    await this.prisma.chatSession.delete({ where: { id: sessionId } });
    return { success: true };
  }

  async chatWithSearch(
    query: string,
    userId: number,
    sessionId?: number,
  ) {
    const searxngUrl = process.env.SEARXNG_API_URL || 'http://searxng:8080';
    const ollamaUrl = process.env.OLLAMA_BASE_URL || 'http://host.docker.internal:11434';

    console.error(`[chatWithSearch] query="${query}", searxngUrl=${searxngUrl}, ollamaUrl=${ollamaUrl}`);

    try {
      const searchResponse = await axios.get(`${searxngUrl}/search`, {
        params: {
          q: query,
          format: 'json',
          engines: 'google,duckduckgo,startpage',
          limit: 10,
        },
        headers: { 'X-Forwarded-For': '127.0.0.1' },
        timeout: 30000,
      });

      const results = searchResponse.data.results || [];
      console.error(`[chatWithSearch] SearXNG returned ${results.length} results`);

      const seenUrls = new Set<string>();
      const uniqueResults = results.filter((r: any) => {
        try {
          const urlObj = new URL(r.url);
          const domain = urlObj.hostname;
          if (seenUrls.has(domain)) return false;
          seenUrls.add(domain);
          return true;
        } catch {
          return true;
        }
      }).slice(0, 5);

      const sources = uniqueResults.map((r: any, idx: number) => ({
        id: idx + 1,
        url: r.url,
        title: r.title,
        snippet: (r.content || '').substring(0, 200),
      }));

      let session: any;
      if (sessionId) {
        session = await this.prisma.chatSession.findFirst({
          where: { id: sessionId, userId },
        });
        if (!session) throw new NotFoundException('Сессия не найдена');
      } else {
        session = await this.prisma.chatSession.create({
          data: {
            userId,
            title: query.substring(0, 80),
          },
        });
      }

      await this.prisma.chatMessage.create({
        data: { sessionId: session.id, role: 'user', content: query },
      });

      const recentHistory = await this.prisma.chatMessage.findMany({
        where: { sessionId: session.id },
        orderBy: { createdAt: 'desc' },
        take: 8,
      });

      const historyContext = recentHistory
        .reverse()
        .map((m) => `${m.role === 'user' ? 'Пользователь' : 'Ассистент'}: ${String(m.content || '').slice(0, 300)}`)
        .join('\n');

      let aiResponse = '';

      if (uniqueResults.length > 0) {
        const context = uniqueResults
          .map((r: any, i: number) => `[${i + 1}] ${r.title}\n${r.url}\n${(r.content || '').substring(0, 300)}`)
          .join('\n\n');

        try {
          console.error('Calling Ollama with model qwen3.5:9b...');
          const ollamaStart = Date.now();
          const aiResponseRaw = await this.callOllama(ollamaUrl, 'qwen3.5:9b', `Ты AI-консультант по автозапчастям. Держи контекст текущего диалога и не меняй тему без запроса пользователя. Если пользователь задаёт уточнение (например про производителя), считай, что это продолжение предыдущего вопроса в этой сессии.\n\nПравила ответа:\n1) Отвечай кратко и по делу: 4-8 предложений, максимум 2 коротких списка.\n2) Не уходи в другие темы (например видеокарты), если вопрос про автозапчасти.\n3) Если данных недостаточно, скажи это и попроси 1-2 уточнения.\n4) Используй ссылки на источники в формате [1], [2].\n\nКонтекст диалога:\n${historyContext || 'Контекст отсутствует'}\n\nТекущий вопрос:\n${query}\n\nПоисковые результаты:\n${context}\n\nДай итоговый краткий практичный ответ.`);
          console.error(`Ollama responded in ${Date.now() - ollamaStart}ms, response length: ${aiResponseRaw.length}`);
          aiResponse = clampResponse(aiResponseRaw);
        } catch (error) {
          console.error('Ollama error:', (error as Error).message);
          aiResponse = `По вашему запросу **"${query}"** найдено ${uniqueResults.length} источников:\n\n` +
            uniqueResults.map((r: any, i: number) =>
              `**[${i + 1}] ${r.title}**\n${(r.content || '').substring(0, 200)}\n[Открыть](${r.url})`
            ).join('\n\n') +
            '\n\n💡 *AI-ответ временно недоступен. Подробности можно найти по ссылкам выше.*';
          aiResponse = clampResponse(aiResponse);
        }
      } else {
        aiResponse = 'К сожалению, ничего не найдено по вашему запросу. Уточните марку, модель, год авто или артикул детали.';
      }

      await this.prisma.chatMessage.create({
        data: {
          sessionId: session.id,
          role: 'assistant',
          content: aiResponse,
          sources: sources as any,
        },
      });

      return {
        message: aiResponse,
        sources,
        query,
        sessionId: session.id,
      };
    } catch (error) {
      console.error('Chat with search error:', error);
      return {
        message: 'Произошла ошибка при поиске. Попробуйте позже.',
        sources: [],
        query,
      };
    }
  }
}
