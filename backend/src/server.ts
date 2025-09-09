import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';

// ルートをインポート
import authRoutes from './routes/auth.routes';

// 環境変数を読み込み
dotenv.config();

const app = express();
const PORT = process.env.PORT || 5000;

// ミドルウェア設定
app.use(cors({
  origin: 'http://localhost:3000',
  credentials: true
}));
app.use(express.json());

// ヘルスチェック
app.get('/api/health', (req, res) => {
  res.json({
    success: true,
    message: 'API is running!',
    timestamp: new Date().toISOString()
  });
});

// 認証ルートを追加
app.use('/api/auth', authRoutes);

// 404エラー
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: 'エンドポイントが見つかりません'
  });
});

// サーバー起動
app.listen(PORT, () => {
  console.log(`
  ================================
  🚀 Server is running!
  ================================
  📡 http://localhost:${PORT}
  
  テスト用エンドポイント:
  POST /api/auth/login
  ================================
  `);
});