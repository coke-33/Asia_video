import { Request, Response } from 'express';
import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

export class AdminController {
  // ダッシュボード統計情報
  async getDashboardStats(req: Request, res: Response) {
    try {
      // ユーザー統計
      const totalUsers = await prisma.user.count();
      const freeUsers = await prisma.user.count({
        where: { role: 'FREE' }
      });
      const premiumUsers = await prisma.user.count({
        where: { role: 'PREMIUM' }
      });
      const adminUsers = await prisma.user.count({
        where: { role: 'ADMIN' }
      });

      // 動画統計
      const totalVideos = await prisma.video.count();
      const publishedVideos = await prisma.video.count({
        where: { isPublished: true }
      });
      const premiumVideos = await prisma.video.count({
        where: { isPremium: true }
      });

      // サブスクリプション統計
      const activeSubscriptions = await prisma.subscription.count({
        where: { status: 'ACTIVE' }
      });
      const monthlySubscriptions = await prisma.subscription.count({
        where: { 
          status: 'ACTIVE',
          plan: 'MONTHLY'
        }
      });
      const yearlySubscriptions = await prisma.subscription.count({
        where: { 
          status: 'ACTIVE',
          plan: 'YEARLY'
        }
      });

      // 最近の登録ユーザー
      const recentUsers = await prisma.user.findMany({
        take: 5,
        orderBy: { createdAt: 'desc' },
        select: {
          id: true,
          name: true,
          email: true,
          role: true,
          createdAt: true
        }
      });

      // 人気動画
      const popularVideos = await prisma.video.findMany({
        take: 5,
        orderBy: { viewCount: 'desc' },
        where: { isPublished: true },
        select: {
          id: true,
          title: true,
          viewCount: true,
          isPremium: true,
          category: {
            select: {
              name: true
            }
          }
        }
      });

      res.json({
        success: true,
        data: {
          users: {
            total: totalUsers,
            free: freeUsers,
            premium: premiumUsers,
            admin: adminUsers
          },
          videos: {
            total: totalVideos,
            published: publishedVideos,
            premium: premiumVideos
          },
          subscriptions: {
            active: activeSubscriptions,
            monthly: monthlySubscriptions,
            yearly: yearlySubscriptions
          },
          recentUsers,
          popularVideos
        }
      });
    } catch (error) {
      console.error('Dashboard stats error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }

  // ユーザー一覧取得
  async getUsers(req: Request, res: Response) {
    try {
      const { page = 1, limit = 10, role, search } = req.query;
      const skip = (Number(page) - 1) * Number(limit);

      const where: any = {};
      
      if (role) {
        where.role = role;
      }
      
      if (search) {
        where.OR = [
          { name: { contains: String(search), mode: 'insensitive' } },
          { email: { contains: String(search), mode: 'insensitive' } }
        ];
      }

      const [users, total] = await Promise.all([
        prisma.user.findMany({
          where,
          skip,
          take: Number(limit),
          orderBy: { createdAt: 'desc' },
          include: {
            subscription: true,
            _count: {
              select: {
                watchHistory: true,
                favorites: true
              }
            }
          }
        }),
        prisma.user.count({ where })
      ]);

      res.json({
        success: true,
        data: {
          users,
          pagination: {
            total,
            page: Number(page),
            limit: Number(limit),
            pages: Math.ceil(total / Number(limit))
          }
        }
      });
    } catch (error) {
      console.error('Get users error:', error);
      res.status(500).json({
        success: false,
        message: 'サーバーエラーが発生しました'
      });
    }
  }
}

export default new AdminController();