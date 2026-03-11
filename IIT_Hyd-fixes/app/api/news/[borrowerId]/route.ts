import { NextRequest, NextResponse } from 'next/server'
import { requireAuth } from '@/lib/auth/utils'
import { supabaseAdmin } from '@/lib/supabase/server'
import { fetchCompanyNews, calculateAggregateNewsScore } from '@/services/news-service'

export async function GET(
  request: NextRequest,
  { params }: { params: { borrowerId: string } }
) {
  try {
    const user = await requireAuth()
    const { borrowerId } = params
    
    // Verify borrower belongs to user's organization
    const { data: borrower, error: borrowerError } = await supabaseAdmin
      .from('borrowers')
      .select('id, company_name, organization_id')
      .eq('id', borrowerId)
      .eq('organization_id', user.organizationId)
      .single()
    
    if (borrowerError || !borrower) {
      return NextResponse.json(
        { error: 'Borrower not found' },
        { status: 404 }
      )
    }
    
    // Check if we have cached news (less than 1 hour old)
    const { data: cachedNews, error: cacheError } = await supabaseAdmin
      .from('news_articles')
      .select('*')
      .eq('borrower_id', borrowerId)
      .gte('created_at', new Date(Date.now() - 60 * 60 * 1000).toISOString())
      .order('published_at', { ascending: false })
    
    if (!cacheError && cachedNews && cachedNews.length > 0) {
      // Return cached news
      const aggregateScore = calculateAggregateNewsScore(
        cachedNews.map(n => ({
          title: n.title,
          source: n.source || '',
          url: n.url || '',
          publishedAt: new Date(n.published_at),
          sentimentScore: n.sentiment_score || 0
        }))
      )
      
      return NextResponse.json({
        articles: cachedNews,
        aggregateScore,
        cached: true
      })
    }
    
    // Fetch fresh news
    const newsResult = await fetchCompanyNews(borrower.company_name, 15)
    
    if (newsResult.articles.length === 0) {
      return NextResponse.json({
        articles: [],
        aggregateScore: 0,
        cached: false
      })
    }
    
    // Store news in database
    const newsToInsert = newsResult.articles.map(article => ({
      borrower_id: borrowerId,
      organization_id: user.organizationId,
      title: article.title,
      source: article.source,
      url: article.url,
      published_at: article.publishedAt.toISOString(),
      sentiment_score: article.sentimentScore
    }))
    
    const { error: insertError } = await supabaseAdmin
      .from('news_articles')
      .insert(newsToInsert)
    
    if (insertError) {
      console.error('Error storing news articles:', insertError)
      // Continue anyway, return the fetched news
    }
    
    // Calculate aggregate score
    const aggregateScore = calculateAggregateNewsScore(newsResult.articles)
    
    return NextResponse.json({
      articles: newsResult.articles,
      aggregateScore,
      cached: false
    })
  } catch (error: any) {
    console.error('News API error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}

/**
 * Refresh news for a borrower (force fetch)
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { borrowerId: string } }
) {
  try {
    const user = await requireAuth()
    const { borrowerId } = params
    
    // Verify borrower belongs to user's organization
    const { data: borrower, error: borrowerError } = await supabaseAdmin
      .from('borrowers')
      .select('id, company_name, organization_id')
      .eq('id', borrowerId)
      .eq('organization_id', user.organizationId)
      .single()
    
    if (borrowerError || !borrower) {
      return NextResponse.json(
        { error: 'Borrower not found' },
        { status: 404 }
      )
    }
    
    // Delete old news for this borrower
    await supabaseAdmin
      .from('news_articles')
      .delete()
      .eq('borrower_id', borrowerId)
    
    // Fetch fresh news
    const newsResult = await fetchCompanyNews(borrower.company_name, 15)
    
    if (newsResult.articles.length === 0) {
      return NextResponse.json({
        articles: [],
        aggregateScore: 0,
        refreshed: true
      })
    }
    
    // Store news in database
    const newsToInsert = newsResult.articles.map(article => ({
      borrower_id: borrowerId,
      organization_id: user.organizationId,
      title: article.title,
      source: article.source,
      url: article.url,
      published_at: article.publishedAt.toISOString(),
      sentiment_score: article.sentimentScore
    }))
    
    const { error: insertError } = await supabaseAdmin
      .from('news_articles')
      .insert(newsToInsert)
    
    if (insertError) {
      console.error('Error storing news articles:', insertError)
      return NextResponse.json(
        { error: 'Failed to store news articles' },
        { status: 500 }
      )
    }
    
    // Calculate aggregate score
    const aggregateScore = calculateAggregateNewsScore(newsResult.articles)
    
    return NextResponse.json({
      articles: newsResult.articles,
      aggregateScore,
      refreshed: true
    })
  } catch (error: any) {
    console.error('News refresh API error:', error)
    return NextResponse.json(
      { error: error.message || 'Internal server error' },
      { status: error.message === 'Unauthorized' ? 401 : 500 }
    )
  }
}
