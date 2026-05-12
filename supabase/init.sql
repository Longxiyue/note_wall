-- 在 Supabase SQL Editor 中执行此脚本

-- 创建留言表
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  content TEXT NOT NULL,
  author VARCHAR(100) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 启用 RLS (Row Level Security)
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- 创建策略：允许所有人读取留言
CREATE POLICY "Allow public read access" ON messages
  FOR SELECT
  USING (true);

-- 创建策略：允许所有人插入留言
CREATE POLICY "Allow public insert access" ON messages
  FOR INSERT
  WITH CHECK (true);

-- 创建策略：允许所有人删除留言
CREATE POLICY "Allow public delete access" ON messages
  FOR DELETE
  USING (true);

-- 创建索引以优化查询
CREATE INDEX IF NOT EXISTS messages_created_at_idx ON messages(created_at DESC);
