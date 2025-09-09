import { Request, Response } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AuthController {
  // ログイン機能
  async login(req: Request, res: Response) {
    try {
      const { email, password } = req.body;
      
      console.log('ログイン試行:', email); // デバッグ用

      // 1. 入力チェック
      if (!email || !password) {
        return res.status(400).json({
          success: false,
          message: 'メールアドレスとパスワードを入力してください'
        });
      }

      // 2. ユーザーを検索
      const user = await prisma.user.findUnique({
        where: { email },
        include: {
          subscription: true
        }
      });

      if (!user) {
        console.log('ユーザーが見つかりません:', email);
        return res.status(401).json({
          success: false,
          message: 'メールアドレスまたはパスワードが正しくありません'
        });
      }

      // 3. パスワードを検証
      const isPasswordValid = await bcrypt.compare(password, user.password || '');

      if (!isPasswordValid) {
        console.log('パスワードが一致しません');
        return res.status(401).json({
          success: false,
          message: 'メールアドレスまたはパスワードが正しくありません'
        });
      }

      // 4. JWTトークンを生成
      const token = jwt.sign(
        {
          id: user.id,
          email: user.email,
          role: user.role
        },
        process.env.JWT_SECRET || 'secret',
        {
          expiresIn: '7d'
        }
      );

      console.log('ログイン成功:', user.email);

      // 5. レスポンスを返す
      res.json({
        success: true,
        message: 'ログインに成功しました',
        data: {
          token,
          user: {
            id: user.id,
            email: user.email,
            name: user.name,
            role: user.role,
            subscription: user.subscription
          }
        }
      });
    } catch (error) {
      console.error('ログインエラー:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

export default new AuthController();