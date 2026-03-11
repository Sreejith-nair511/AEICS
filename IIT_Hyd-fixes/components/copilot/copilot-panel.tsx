'use client'

import { useState, useRef, useEffect } from 'react'
import { Card } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import { Textarea } from '@/components/ui/textarea'
import { ScrollArea } from '@/components/ui/scroll-area'
import { Loader2, Send, Sparkles, FileText, Scale, TrendingUp } from 'lucide-react'

interface Message {
  role: 'user' | 'assistant'
  content: string
  timestamp: string
}

interface CopilotPanelProps {
  borrowerId: string
  isOpen: boolean
  onClose: () => void
}

export function CopilotPanel({ borrowerId, isOpen, onClose }: CopilotPanelProps) {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState('')
  const [isLoading, setIsLoading] = useState(false)
  const scrollRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight
    }
  }, [messages])

  const sendQuery = async (query: string, action: string = 'chat') => {
    if (!query.trim() && action === 'chat') return

    setIsLoading(true)

    // Add user message for chat
    if (action === 'chat') {
      const userMessage: Message = {
        role: 'user',
        content: query,
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, userMessage])
      setInput('')
    }

    try {
      const response = await fetch(`/api/copilot/${borrowerId}`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          query: query || `Generate ${action}`,
          action,
          conversation_history: messages
        })
      })

      if (!response.ok) {
        throw new Error('Failed to get copilot response')
      }

      const data = await response.json()

      const assistantMessage: Message = {
        role: 'assistant',
        content: data.response,
        timestamp: data.timestamp
      }

      setMessages(prev => [...prev, assistantMessage])
    } catch (error) {
      console.error('Copilot error:', error)
      const errorMessage: Message = {
        role: 'assistant',
        content: 'I apologize, but I encountered an error processing your request. Please try again.',
        timestamp: new Date().toISOString()
      }
      setMessages(prev => [...prev, errorMessage])
    } finally {
      setIsLoading(false)
    }
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    sendQuery(input)
  }

  const quickActions = [
    {
      label: 'Explain Risk Drivers',
      query: 'Explain the key risk drivers for this borrower based on the SHAP values',
      icon: TrendingUp
    },
    {
      label: 'Suggest Covenants',
      action: 'covenants',
      icon: Scale
    },
    {
      label: 'Committee Notes',
      action: 'committee_notes',
      icon: FileText
    },
    {
      label: 'Industry Comparison',
      action: 'benchmarks',
      icon: TrendingUp
    }
  ]

  if (!isOpen) return null

  return (
    <div className="fixed right-0 top-0 h-screen w-[480px] bg-card border-l border-border shadow-2xl z-50 flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between p-4 border-b border-border bg-secondary/20">
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-accent" />
          <div>
            <h3 className="text-sm font-semibold text-foreground">AI Underwriting Copilot</h3>
            <p className="text-xs text-muted-foreground">Powered by Groq Llama 3.3</p>
          </div>
        </div>
        <Button variant="ghost" size="sm" onClick={onClose} className="h-8 w-8 p-0">
          ×
        </Button>
      </div>

      {/* Quick Actions */}
      {messages.length === 0 && (
        <div className="p-4 space-y-3 border-b border-border">
          <p className="text-xs text-muted-foreground uppercase tracking-widest">Quick Actions</p>
          <div className="grid grid-cols-2 gap-2">
            {quickActions.map((action, i) => (
              <Button
                key={i}
                variant="outline"
                size="sm"
                onClick={() => action.action ? sendQuery('', action.action) : sendQuery(action.query!)}
                disabled={isLoading}
                className="justify-start text-xs h-auto py-2"
              >
                <action.icon className="w-3 h-3 mr-2" />
                {action.label}
              </Button>
            ))}
          </div>
        </div>
      )}

      {/* Messages */}
      <ScrollArea className="flex-1 p-4" ref={scrollRef}>
        {messages.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-full text-center space-y-3">
            <Sparkles className="w-12 h-12 text-muted-foreground opacity-20" />
            <div>
              <p className="text-sm font-medium text-foreground">AI Copilot Ready</p>
              <p className="text-xs text-muted-foreground mt-1">
                Ask questions about risk drivers, financial trends, or use quick actions above
              </p>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            {messages.map((message, i) => (
              <div
                key={i}
                className={`flex ${message.role === 'user' ? 'justify-end' : 'justify-start'}`}
              >
                <div
                  className={`max-w-[85%] rounded px-3 py-2 ${
                    message.role === 'user'
                      ? 'bg-accent text-accent-foreground'
                      : 'bg-secondary text-foreground border border-border'
                  }`}
                >
                  <p className="text-xs whitespace-pre-wrap leading-relaxed">{message.content}</p>
                  <p className="text-[10px] opacity-50 mt-1">
                    {new Date(message.timestamp).toLocaleTimeString()}
                  </p>
                </div>
              </div>
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="bg-secondary border border-border rounded px-3 py-2">
                  <Loader2 className="w-4 h-4 animate-spin text-muted-foreground" />
                </div>
              </div>
            )}
          </div>
        )}
      </ScrollArea>

      {/* Input */}
      <form onSubmit={handleSubmit} className="p-4 border-t border-border bg-secondary/10">
        <div className="flex gap-2">
          <Textarea
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder="Ask about risk drivers, financial trends, covenants..."
            className="min-h-[60px] max-h-[120px] text-xs resize-none"
            disabled={isLoading}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault()
                handleSubmit(e)
              }
            }}
          />
          <Button
            type="submit"
            size="sm"
            disabled={isLoading || !input.trim()}
            className="h-[60px] px-3"
          >
            {isLoading ? (
              <Loader2 className="w-4 h-4 animate-spin" />
            ) : (
              <Send className="w-4 h-4" />
            )}
          </Button>
        </div>
        <p className="text-[10px] text-muted-foreground mt-2">
          Press Enter to send • Shift+Enter for new line
        </p>
      </form>

      {/* Disclaimer */}
      <div className="px-4 py-2 bg-secondary/20 border-t border-border">
        <p className="text-[10px] text-muted-foreground">
          AI Copilot provides analysis assistance only. Final credit decisions require human underwriter approval.
        </p>
      </div>
    </div>
  )
}
