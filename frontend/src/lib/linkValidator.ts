interface ValidatedSource {
  url: string;
  title: string;
  isAlive: boolean;
  statusCode?: number;
  isRelevant?: boolean;
}

interface PerplexicaSource {
  url: string;
  title: string;
}

/**
 * Извлекает ключевые слова из вопроса для проверки релевантности
 */
function extractKeywords(query: string): string[] {
  // Убираем стоп-слова и извлекаем значимые слова
  const stopWords = [
    'как',
    'что',
    'где',
    'когда',
    'почему',
    'для',
    'в',
    'на',
    'с',
    'из',
    'и',
    'или',
    'не',
    'это',
    'то',
    'по',
    'к',
    'у',
    'который',
    'которые',
    'который',
    'какой',
    'какая',
    'какое'
  ];

  return query
    .toLowerCase()
    .split(/\s+/)
    .filter(
      (word) =>
        word.length > 2 &&
        !stopWords.includes(word) &&
        /[а-яa-z]/.test(word)
    );
}

/**
 * Проверяет релевантность текста к вопросу
 */
function checkRelevance(pageText: string, query: string): boolean {
  if (!pageText || !query) return true; // Если не смогли получить текст, не блокируем

  const keywords = extractKeywords(query);
  const lowerText = pageText.toLowerCase();

  // Проверяем наличие хотя бы 30% ключевых слов
  const matchedKeywords = keywords.filter((keyword) =>
    lowerText.includes(keyword)
  );

  const relevanceScore = matchedKeywords.length / keywords.length;
  return relevanceScore >= 0.3; // 30% совпадений ключевых слов
}

/**
 * Извлекает текст из HTML (простой парсинг)
 */
function extractTextFromHtml(html: string): string {
  // Убираем скрипты и стили
  let text = html
    .replace(/<script\b[^<]*(?:(?!<\/script>)<[^<]*)*<\/script>/gi, '')
    .replace(/<style\b[^<]*(?:(?!<\/style>)<[^<]*)*<\/style>/gi, '');

  // Убираем HTML теги
  text = text.replace(/<[^>]+>/g, ' ');

  // Убираем лишние пробелы
  text = text.replace(/\s+/g, ' ').trim();

  return text.substring(0, 10000); // Берем первые 10000 символов для проверки
}

/**
 * Валидирует живы ли ссылки через HEAD/GET запросы
 * Проверяет статус коды и релевантность контента
 */
export async function validateLinks(
  sources: PerplexicaSource[],
  query?: string
): Promise<ValidatedSource[]> {
  const results = await Promise.allSettled(
    sources.map(async (source) => {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 5000); // 5 сек таймаут

        let response = await fetch(source.url, {
          method: 'HEAD',
          signal: controller.signal,
          redirect: 'follow',
          headers: {
            'User-Agent': 'Mozilla/5.0 (compatible; Autoparts-LinkChecker/1.0)'
          }
        });

        // Явно проверяем статус код
        // 404 - не найдено, 410 - удалено, 403 - доступ запрещен, 500+ - ошибки сервера
        if (
          response.status === 404 ||
          response.status === 410 ||
          response.status >= 500
        ) {
          clearTimeout(timeout);
          return {
            url: source.url,
            title: source.title,
            isAlive: false,
            statusCode: response.status,
            isRelevant: false
          };
        }

        // Если 403/405 на HEAD — пробуем GET для получения контента
        if (
          response.status === 403 ||
          response.status === 405 ||
          response.status === 400
        ) {
          response = await fetch(source.url, {
            method: 'GET',
            signal: controller.signal,
            redirect: 'follow',
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; Autoparts-LinkChecker/1.0)'
            }
          });
        } else if (response.ok && query) {
          // Если успешный GET, то получаем контент для проверки релевантности
          response = await fetch(source.url, {
            method: 'GET',
            signal: controller.signal,
            redirect: 'follow',
            headers: {
              'User-Agent': 'Mozilla/5.0 (compatible; Autoparts-LinkChecker/1.0)'
            }
          });
        }

        clearTimeout(timeout);

        // Проверяем релевантность если есть контент и вопрос
        let isRelevant = true;
        if (query && response.ok && response.headers.get('content-type')?.includes('text/html')) {
          try {
            const html = await response.text();
            const pageText = extractTextFromHtml(html);
            isRelevant = checkRelevance(pageText, query);
          } catch (e) {
            // Если не удалось получить контент, не блокируем ссылку
            isRelevant = true;
          }
        }

        return {
          url: source.url,
          title: source.title,
          isAlive: response.ok && response.status !== 404 && response.status !== 410,
          statusCode: response.status,
          isRelevant
        };
      } catch (error) {
        return {
          url: source.url,
          title: source.title,
          isAlive: false,
          statusCode: 0,
          isRelevant: false
        };
      }
    })
  );

  return results.map((result) =>
    result.status === 'fulfilled'
      ? result.value
      : {
          url: '',
          title: '',
          isAlive: false,
          statusCode: 0,
          isRelevant: false
        }
  );
}

/**
 * Фильтрует только живые и релевантные ссылки
 */
export async function filterDeadLinks(
  sources: PerplexicaSource[],
  query?: string
): Promise<PerplexicaSource[]> {
  const validated = await validateLinks(sources, query);
  return validated
    .filter((s) => s.isAlive && (s.isRelevant !== false))
    .map((s) => ({
      url: s.url,
      title: s.title
    }));
}

/**
 * Парсит текст и извлекает ссылки в формате [число] url
 */
export function extractReferencesFromText(text: string): PerplexicaSource[] {
  const linkRegex = /\[(\d+)\]\s+(https?:\/\/[^\s\]]+)/g;
  const sources: PerplexicaSource[] = [];
  let match;

  while ((match = linkRegex.exec(text)) !== null) {
    const url = match[2];
    // Избегаем дубликатов
    if (!sources.find((s) => s.url === url)) {
      sources.push({
        url,
        title: `Reference [${match[1]}]`
      });
    }
  }

  return sources;
}
