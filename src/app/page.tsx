'use client'

import { useState, useEffect } from 'react'
import { getSupabase, isSupabaseConfigured } from '@/lib/supabase'
import { Message } from '@/types/message'

export default function Home() {
  const [messages, setMessages] = useState<Message[]>([])
  const [content, setContent] = useState('')
  const [author, setAuthor] = useState('')
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [configured, setConfigured] = useState(false)

  useEffect(() => {
    setConfigured(isSupabaseConfigured())
    if (isSupabaseConfigured()) {
      fetchMessages()
    } else {
      setLoading(false)
    }
  }, [])

  async function fetchMessages() {
    const supabase = getSupabase()
    if (!supabase) return
    try {
      const { data, error } = await supabase
        .from('messages')
        .select('*')
        .order('created_at', { ascending: false })

      if (error) throw error
      setMessages(data || [])
    } catch (error) {
      console.error('获取留言失败:', error)
    } finally {
      setLoading(false)
    }
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault()
    const supabase = getSupabase()
    if (!content.trim() || !author.trim() || !supabase) return

    setSubmitting(true)
    try {
      const { error } = await supabase
        .from('messages')
        .insert([{ content: content.trim(), author: author.trim() }])

      if (error) throw error
      setContent('')
      fetchMessages()
    } catch (error) {
      console.error('添加留言失败:', error)
      alert('添加留言失败，请检查数据库配置')
    } finally {
      setSubmitting(false)
    }
  }

  async function handleDelete(id: number) {
    const supabase = getSupabase()
    if (!confirm('确定要删除这条留言吗？') || !supabase) return

    try {
      const { error } = await supabase
        .from('messages')
        .delete()
        .eq('id', id)

      if (error) throw error
      setMessages(messages.filter(m => m.id !== id))
    } catch (error) {
      console.error('删除留言失败:', error)
      alert('删除留言失败')
    }
  }

  function formatDate(dateString: string) {
    return new Date(dateString).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit'
    })
  }

  if (!configured) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50 flex items-center justify-center">
        <div className="bg-white rounded-2xl shadow-lg p-8 max-w-md text-center">
          <div className="text-6xl mb-4">⚠️</div>
          <h1 className="text-2xl font-bold text-gray-800 mb-4">Supabase 未配置</h1>
          <p className="text-gray-600 mb-6">请先配置 Supabase 数据库连接</p>
          <div className="text-left bg-gray-50 rounded-xl p-4 text-sm">
            <p className="font-medium text-gray-700 mb-2">配置步骤：</p>
            <ol className="list-decimal list-inside space-y-2 text-gray-600">
              <li>在 Supabase 创建新项目</li>
              <li>在 SQL Editor 中执行 <code className="bg-gray-200 px-1 rounded">supabase/init.sql</code></li>
              <li>复制项目 URL 和 anon key 到 <code className="bg-gray-200 px-1 rounded">.env.local</code></li>
              <li>重新运行项目</li>
            </ol>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-purple-50 via-pink-50 to-blue-50">
      <div className="container mx-auto px-4 py-8 max-w-4xl">
        <header className="text-center mb-8">
          <h1 className="text-4xl font-bold bg-gradient-to-r from-purple-600 to-pink-600 bg-clip-text text-transparent mb-2">
            留言墙
          </h1>
          <p className="text-gray-600">分享你的想法，留下你的足迹</p>
        </header>

        <form onSubmit={handleSubmit} className="bg-white rounded-2xl shadow-lg p-6 mb-8">
          <div className="mb-4">
            <input
              type="text"
              placeholder="你的名字"
              value={author}
              onChange={(e) => setAuthor(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all"
              required
            />
          </div>
          <div className="mb-4">
            <textarea
              placeholder="写下你的留言..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              className="w-full px-4 py-3 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-purple-500 focus:border-transparent transition-all resize-none h-24"
              required
            />
          </div>
          <button
            type="submit"
            disabled={submitting}
            className="w-full bg-gradient-to-r from-purple-600 to-pink-600 text-white py-3 rounded-xl font-medium hover:opacity-90 transition-opacity disabled:opacity-50"
          >
            {submitting ? '发布中...' : '发布留言'}
          </button>
        </form>

        {loading ? (
          <div className="text-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-purple-600 mx-auto"></div>
            <p className="mt-4 text-gray-500">加载中...</p>
          </div>
        ) : messages.length === 0 ? (
          <div className="text-center py-12 bg-white rounded-2xl shadow-lg">
            <p className="text-gray-500">暂无留言，来发表第一条吧！</p>
          </div>
        ) : (
          <div className="grid gap-4 md:grid-cols-2">
            {messages.map((message) => (
              <div
                key={message.id}
                className="bg-white rounded-2xl shadow-lg p-5 hover:shadow-xl transition-shadow relative group"
              >
                <button
                  onClick={() => handleDelete(message.id)}
                  className="absolute top-3 right-3 opacity-0 group-hover:opacity-100 text-gray-400 hover:text-red-500 transition-all"
                  title="删除"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                  </svg>
                </button>
                <p className="text-gray-800 mb-3 break-words">{message.content}</p>
                <div className="flex items-center justify-between text-sm text-gray-500">
                  <span className="font-medium text-purple-600">{message.author}</span>
                  <span>{formatDate(message.created_at)}</span>
                </div>
              </div>
            ))}
          </div>
        )}

        <footer className="text-center mt-12 text-gray-500 text-sm">
          <p>Powered by Next.js + Supabase + Vercel</p>
        </footer>
      </div>
    </div>
  )
}
