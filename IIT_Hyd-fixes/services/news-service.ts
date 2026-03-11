/**
 * News Service
 * Fetches financial news for borrowers using Google News RSS
 * Performs basic sentiment analysis
 */

interface NewsArticle {
  title: string
  source: string
  url: string
  publishedAt: Date
  sentimentScore: number // -1 to 1
}

interface NewsSearchResult {
  articles: NewsArticle[]
  totalResults: number
}

/**
 * Fetch news articles for a company
 * Uses Google News RSS feed (free, no API key required)
 */
export async function fetchCompanyNews(
  companyName: string,
  maxResults: number = 10
): Promise<NewsSearchResult> {
  try {
    // Google News RSS URL
    const searchQuery = encodeURIComponent(`${companyName} India financial`)
    const rssUrl = `https://news.google.com/rss/search?q=${searchQuery}&hl=en-IN&gl=IN&ceid=IN:en`
    
    // Fetch RSS feed
    const response = await fetch(rssUrl, {
      headers: {
        'User-Agent': 'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36'
      }
    })
    
    if (!response.ok) {
      throw new Error(`Failed to fetch news: ${response.statusText}`)
    }
    
    const xmlText = await response.text()
    
    // Parse RSS XML
    const articles = parseRSSFeed(xmlText, maxResults)
    
    // Add sentiment analysis
    const articlesWithSentiment = articles.map(article => ({
      ...article,
      sentimentScore: analyzeSentiment(article.title)
    }))
    
    return {
      articles: articlesWithSentiment,
      totalResults: articlesWithSentiment.length
    }
  } catch (error) {
    console.error('Error fetching news:', error)
    return {
      articles: [],
      totalResults: 0
    }
  }
}

/**
 * Parse Google News RSS feed
 */
function parseRSSFeed(xmlText: string, maxResults: number): Omit<NewsArticle, 'sentimentScore'>[] {
  const articles: Omit<NewsArticle, 'sentimentScore'>[] = []
  
  try {
    // Extract items using regex (simple XML parsing)
    const itemRegex = /<item>([\s\S]*?)<\/item>/g
    const matches = xmlText.matchAll(itemRegex)
    
    let count = 0
    for (const match of matches) {
      if (count >= maxResults) break
      
      const itemXml = match[1]
      
      // Extract title
      const titleMatch = itemXml.match(/<title><!\[CDATA\[(.*?)\]\]><\/title>/)
      const title = titleMatch ? titleMatch[1] : ''
      
      // Extract link
      const linkMatch = itemXml.match(/<link>(.*?)<\/link>/)
      const url = linkMatch ? linkMatch[1] : ''
      
      // Extract source
      const sourceMatch = itemXml.match(/<source.*?>(.*?)<\/source>/)
      const source = sourceMatch ? sourceMatch[1] : 'Unknown'
      
      // Extract published date
      const pubDateMatch = itemXml.match(/<pubDate>(.*?)<\/pubDate>/)
      const publishedAt = pubDateMatch ? new Date(pubDateMatch[1]) : new Date()
      
      if (title && url) {
        articles.push({
          title,
          source,
          url,
          publishedAt
        })
        count++
      }
    }
  } catch (error) {
    console.error('Error parsing RSS feed:', error)
  }
  
  return articles
}

/**
 * Simple sentiment analysis based on keywords
 * Returns score between -1 (negative) and 1 (positive)
 */
function analyzeSentiment(text: string): number {
  const lowerText = text.toLowerCase()
  
  // Positive keywords
  const positiveKeywords = [
    'growth', 'profit', 'gain', 'success', 'strong', 'rise', 'increase',
    'expansion', 'positive', 'boost', 'improve', 'record', 'high',
    'surge', 'rally', 'upgrade', 'outperform', 'beat', 'exceed'
  ]
  
  // Negative keywords
  const negativeKeywords = [
    'loss', 'decline', 'fall', 'drop', 'weak', 'concern', 'risk',
    'default', 'debt', 'crisis', 'fraud', 'scandal', 'lawsuit',
    'downgrade', 'miss', 'fail', 'struggle', 'plunge', 'crash',
    'bankruptcy', 'investigation', 'penalty', 'fine'
  ]
  
  let score = 0
  
  // Count positive keywords
  for (const keyword of positiveKeywords) {
    if (lowerText.includes(keyword)) {
      score += 0.1
    }
  }
  
  // Count negative keywords
  for (const keyword of negativeKeywords) {
    if (lowerText.includes(keyword)) {
      score -= 0.15 // Negative keywords weighted slightly higher
    }
  }
  
  // Clamp between -1 and 1
  return Math.max(-1, Math.min(1, score))
}

/**
 * Get sentiment label from score
 */
export function getSentimentLabel(score: number): string {
  if (score > 0.3) return 'Positive'
  if (score < -0.3) return 'Negative'
  return 'Neutral'
}

/**
 * Get sentiment color for UI
 */
export function getSentimentColor(score: number): string {
  if (score > 0.3) return '#10b981' // green
  if (score < -0.3) return '#ef4444' // red
  return '#6b7280' // gray
}

/**
 * Calculate aggregate news sentiment for a company
 */
export function calculateAggregateNewsScore(articles: NewsArticle[]): number {
  if (articles.length === 0) return 0
  
  // Weight recent articles more heavily
  const now = new Date().getTime()
  const weights = articles.map(article => {
    const ageInDays = (now - article.publishedAt.getTime()) / (1000 * 60 * 60 * 24)
    // Articles older than 30 days get less weight
    return Math.max(0.1, 1 - (ageInDays / 30))
  })
  
  const totalWeight = weights.reduce((sum, w) => sum + w, 0)
  const weightedScore = articles.reduce((sum, article, i) => {
    return sum + (article.sentimentScore * weights[i])
  }, 0)
  
  return weightedScore / totalWeight
}
