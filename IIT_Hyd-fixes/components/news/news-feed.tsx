'use client'

import { useState, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Loader2, RefreshCw, ExternalLink, TrendingUp, TrendingDown, Minus } from 'lucide-react'
import { getSentimentLabel, getSentimentColor } from '@/services/news-service'

interface NewsArticle {
  id?: string
  title: string
  source: string
  url: string
  published_at?: string
  publishedAt?: Date
  sentiment_score?: number
  sentimentScore?: number
}

interface NewsFeedProps {
  borrowerId: string
  companyName: string
}

export function NewsFeed({ borrowerId, companyName }: NewsFeedProps) {
  const [articles, setArticles] = useState<NewsArticle[]>([])
  const [aggregateScore, setAggregateScore] = useState<number>(0)
  const [loading, setLoading] = useState(true)
  const [refreshing, setRefreshing] = useState(false)
  const [error, setError] = useState<string | null>(null)

  const fetchNews = async (forceRefresh = false) => {
    try {
      if (forceRefresh) {
        setRefreshing(true)
      } else {
        setLoading(true)
      }
      
      const url = `/api/news/${borrowerId}`
      const method = forceRefresh ? 'POST' : 'GET'
      
      const response = await fetch(url, { method })
      
      if (!response.ok) {
        throw new Error('Failed to fetch news')
      }
      
      const data = await response.json()
      setArticles(data.articles || [])
      setAggregateScore(data.aggregateScore || 0)
      setError(null)
    } catch (err: any) {
      console.error('Error fetching news:', err)
      setError(err.message)
    } finally {
      setLoading(false)
      setRefreshing(false)
    }
  }

  useEffect(() => {
    fetchNews()
  }, [borrowerId])

  const handleRefresh = () => {
    fetchNews(true)
  }

  const getSentimentIcon = (score: number) => {
    if (score > 0.3) return <TrendingUp className="w-4 h-4" />
    if (score < -0.3) return <TrendingDown className="w-4 h-4" />
    return <Minus className="w-4 h-4" />
  }

  const formatDate = (dateString: string | Date) => {
    const date = typeof dateString === 'string' ? new Date(dateString) : dateString
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffHours = Math.floor(diffMs / (1000 * 60 * 60))
    const diffDays = Math.floor(diffHours / 24)
    
    if (diffHours < 1) return 'Just now'
    if (diffHours < 24) return `${diffHours}h ago`
    if (diffDays < 7) return `${diffDays}d ago`
    return date.toLocaleDateString('en-IN', { month: 'short', day: 'numeric' })
  }

  if (loading) {
    return (
      <Card className="bg-card border border-border p-6">
        <div className="flex items-center justify-center py-8">
          <Loader2 className="w-6 h-6 animate-spin text-muted-foreground" />
        </div>
      </Card>
    )
  }

  if (error) {
    return (
      <Card className="bg-card border border-border p-6">
        <div className="text-center py-8">
          <p className="text-destructive mb-2">Failed to load news</p>
          <p className="text-sm text-muted-foreground mb-4">{error}</p>
          <Button onClick={() => fetchNews()} variant="outline" size="sm">
            Try Again
          </Button>
        </div>
      </Card>
    )
  }

  return (
    <Card className="bg-card border border-border">
      {/* Header */}
      <div className="border-b border-border p-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <h3 className="text-sm font-semibold uppercase tracking-widest text-muted-foreground">
            News & Sentiment
          </h3>
          {articles.length > 0 && (
            <div 
              className="flex items-center gap-1.5 px-2 py-1 rounded text-xs font-medium"
              style={{
                color: getSentimentColor(aggregateScore),
                backgroundColor: getSentimentColor(aggregateScore) + '10',
                border: `1px solid ${getSentimentColor(aggregateScore)}30`
              }}
            >
              {getSentimentIcon(aggregateScore)}
              <span>{getSentimentLabel(aggregateScore)}</span>
              <span className="font-mono">({aggregateScore.toFixed(2)})</span>
            </div>
          )}
        </div>
        <Button
          onClick={handleRefresh}
          disabled={refreshing}
          variant="ghost"
          size="sm"
          className="h-8 px-3 text-xs"
        >
          <RefreshCw className={`w-3.5 h-3.5 mr-1.5 ${refreshing ? 'animate-spin' : ''}`} />
          Refresh
        </Button>
      </div>

      {/* Articles List */}
      <div className="divide-y divide-border">
        {articles.length === 0 ? (
          <div className="p-8 text-center text-muted-foreground text-sm">
            No recent news found for {companyName}
          </div>
        ) : (
          articles.map((article, index) => {
            const score = article.sentiment_score ?? article.sentimentScore ?? 0
            const publishedDate = article.published_at || article.publishedAt
            
            return (
              <div key={article.id || index} className="p-4 hover:bg-secondary/5 transition-colors">
                <div className="flex items-start gap-3">
                  {/* Sentiment Indicator */}
                  <div 
                    className="flex-shrink-0 w-8 h-8 rounded flex items-center justify-center mt-0.5"
                    style={{
                      color: getSentimentColor(score),
                      backgroundColor: getSentimentColor(score) + '10'
                    }}
                  >
                    {getSentimentIcon(score)}
                  </div>
                  
                  {/* Article Content */}
                  <div className="flex-1 min-w-0">
                    <a
                      href={article.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group"
                    >
                      <h4 className="text-sm font-medium text-foreground group-hover:text-accent transition-colors line-clamp-2 mb-1">
                        {article.title}
                      </h4>
                    </a>
                    
                    <div className="flex items-center gap-2 text-xs text-muted-foreground">
                      <span className="font-medium">{article.source}</span>
                      <span>•</span>
                      <span>{publishedDate ? formatDate(publishedDate) : 'Unknown date'}</span>
                      <span>•</span>
                      <span className="font-mono">{score.toFixed(2)}</span>
                    </div>
                  </div>
                  
                  {/* External Link Icon */}
                  <a
                    href={article.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-shrink-0 text-muted-foreground hover:text-accent transition-colors"
                  >
                    <ExternalLink className="w-4 h-4" />
                  </a>
                </div>
              </div>
            )
          })
        )}
      </div>

      {/* Footer */}
      {articles.length > 0 && (
        <div className="border-t border-border p-3 bg-secondary/5">
          <p className="text-xs text-muted-foreground text-center">
            Showing {articles.length} recent articles • Sentiment analysis powered by keyword matching
          </p>
        </div>
      )}
    </Card>
  )
}
