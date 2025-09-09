/// <reference types="node" />
import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcryptjs';

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 シードデータの投入を開始...');

  // ==========================================
  // カテゴリを作成
  // ==========================================
  const categories = await Promise.all([
    prisma.category.upsert({
      where: { slug: 'programming' },
      update: {},
      create: {
        name: 'プログラミング',
        slug: 'programming',
        description: 'プログラミング関連の動画講座',
        icon: '💻',
        order: 1
      }
    }),
    prisma.category.upsert({
      where: { slug: 'business' },
      update: {},
      create: {
        name: 'ビジネス',
        slug: 'business',
        description: 'ビジネススキル向上のための動画',
        icon: '💼',
        order: 2
      }
    }),
    prisma.category.upsert({
      where: { slug: 'design' },
      update: {},
      create: {
        name: 'デザイン',
        slug: 'design',
        description: 'UI/UXデザインの実践講座',
        icon: '🎨',
        order: 3
      }
    }),
    prisma.category.upsert({
      where: { slug: 'marketing' },
      update: {},
      create: {
        name: 'マーケティング',
        slug: 'marketing',
        description: 'デジタルマーケティング戦略',
        icon: '📈',
        order: 4
      }
    })
  ]);
  console.log(`✅ ${categories.length}個のカテゴリを作成しました`);

  // ==========================================
  // タグを作成
  // ==========================================
  const tags = await Promise.all([
    prisma.tag.upsert({
      where: { slug: 'beginner' },
      update: {},
      create: { name: '初心者向け', slug: 'beginner' }
    }),
    prisma.tag.upsert({
      where: { slug: 'intermediate' },
      update: {},
      create: { name: '中級者向け', slug: 'intermediate' }
    }),
    prisma.tag.upsert({
      where: { slug: 'advanced' },
      update: {},
      create: { name: '上級者向け', slug: 'advanced' }
    })
  ]);
  console.log(`✅ ${tags.length}個のタグを作成しました`);

  // ==========================================
  // ユーザーを作成
  // ==========================================
  
  // パスワードをハッシュ化
  const adminPassword = await bcrypt.hash('Admin@123456', 10);
  const premiumPassword = await bcrypt.hash('Premium@123456', 10);
  const freePassword = await bcrypt.hash('Free@123456', 10);

  // 管理者ユーザー
  const adminUser = await prisma.user.upsert({
    where: { email: 'admin@example.com' },
    update: {},
    create: {
      email: 'admin@example.com',
      password: adminPassword,
      name: 'システム管理者',
      role: 'ADMIN',
      emailVerified: true,
      company: '株式会社サンプル',
      department: 'システム部'
    }
  });
  console.log('✅ 管理者ユーザーを作成しました:', adminUser.email);

  // 有料会員ユーザー
  const premiumUser = await prisma.user.upsert({
    where: { email: 'premium@example.com' },
    update: {},
    create: {
      email: 'premium@example.com',
      password: premiumPassword,
      name: '山田太郎',
      role: 'PREMIUM',
      emailVerified: true,
      company: 'テック株式会社',
      department: '開発部',
      subscription: {
        create: {
          plan: 'MONTHLY',
          status: 'ACTIVE',
          currentPeriodStart: new Date(),
          currentPeriodEnd: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
          stripeCustomerId: 'cus_test_premium'
        }
      }
    }
  });
  console.log('✅ 有料会員ユーザーを作成しました:', premiumUser.email);

  // 無料会員ユーザー
  const freeUser = await prisma.user.upsert({
    where: { email: 'free@example.com' },
    update: {},
    create: {
      email: 'free@example.com',
      password: freePassword,
      name: '鈴木花子',
      role: 'FREE',
      emailVerified: true
    }
  });
  console.log('✅ 無料会員ユーザーを作成しました:', freeUser.email);

  // 追加の無料会員（会員数確認用）
  for (let i = 1; i <= 10; i++) {
    await prisma.user.upsert({
      where: { email: `user${i}@example.com` },
      update: {},
      create: {
        email: `user${i}@example.com`,
        password: await bcrypt.hash('User@123456', 10),
        name: `テストユーザー${i}`,
        role: 'FREE',
        emailVerified: true
      }
    });
  }
  console.log('✅ 追加の無料会員を10名作成しました');

  // 追加の有料会員（会員数確認用）
  for (let i = 1; i <= 5; i++) {
    await prisma.user.upsert({
      where: { email: `premium${i}@example.com` },
      update: {},
      create: {
        email: `premium${i}@example.com`,
        password: await bcrypt.hash('Premium@123456', 10),
        name: `プレミアムユーザー${i}`,
        role: 'PREMIUM',
        emailVerified: true,
        subscription: {
          create: {
            plan: i % 2 === 0 ? 'MONTHLY' : 'YEARLY',
            status: 'ACTIVE',
            currentPeriodStart: new Date(),
            currentPeriodEnd: i % 2 === 0 
              ? new Date(Date.now() + 30 * 24 * 60 * 60 * 1000)
              : new Date(Date.now() + 365 * 24 * 60 * 60 * 1000),
            stripeCustomerId: `cus_test_premium_${i}`
          }
        }
      }
    });
  }
  console.log('✅ 追加の有料会員を5名作成しました');

  // ==========================================
  // サンプル動画を作成
  // ==========================================
  const videos = [
    {
      title: 'Next.js 14 完全マスター講座',
      description: 'Next.js 14の新機能を含む完全ガイド。App Routerの使い方からデプロイまで',
      videoPath: 'samples/nextjs-course.mp4',
      thumbnailPath: 'samples/nextjs-thumb.jpg',
      duration: 3600,
      fileSize: 500000000,
      resolution: '1080p',
      isPremium: false,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 1250,
      categoryId: categories[0].id,
      uploadedById: adminUser.id
    },
    {
      title: 'TypeScript実践入門',
      description: 'TypeScriptの基礎から実践的な型定義まで学べる講座',
      videoPath: 'samples/typescript-course.mp4',
      thumbnailPath: 'samples/typescript-thumb.jpg',
      duration: 2700,
      fileSize: 400000000,
      resolution: '1080p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 890,
      categoryId: categories[0].id,
      uploadedById: adminUser.id
    },
    {
      title: 'React Hooks 完全理解',
      description: 'React Hooksを基礎から応用まで完全解説',
      videoPath: 'samples/react-hooks.mp4',
      thumbnailPath: 'samples/react-hooks-thumb.jpg',
      duration: 3200,
      fileSize: 450000000,
      resolution: '1080p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 2100,
      categoryId: categories[0].id,
      uploadedById: adminUser.id
    },
    {
      title: 'リーダーシップ開発プログラム',
      description: '組織を導くリーダーシップスキルを身につける',
      videoPath: 'samples/leadership.mp4',
      thumbnailPath: 'samples/leadership-thumb.jpg',
      duration: 2400,
      fileSize: 350000000,
      resolution: '720p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 567,
      categoryId: categories[1].id,
      uploadedById: adminUser.id
    },
    {
      title: 'プレゼンテーション技術',
      description: '効果的なプレゼンテーションの作り方と話し方',
      videoPath: 'samples/presentation.mp4',
      thumbnailPath: 'samples/presentation-thumb.jpg',
      duration: 1800,
      fileSize: 250000000,
      resolution: '1080p',
      isPremium: false,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 3456,
      categoryId: categories[1].id,
      uploadedById: adminUser.id
    },
    {
      title: 'Figmaで学ぶUI/UXデザイン',
      description: '実践的なデザインツールFigmaの使い方',
      videoPath: 'samples/figma-design.mp4',
      thumbnailPath: 'samples/figma-thumb.jpg',
      duration: 3200,
      fileSize: 450000000,
      resolution: '1080p',
      isPremium: false,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 2340,
      categoryId: categories[2].id,
      uploadedById: adminUser.id
    },
    {
      title: 'デザインシステム構築',
      description: '一貫性のあるデザインシステムの作り方',
      videoPath: 'samples/design-system.mp4',
      thumbnailPath: 'samples/design-system-thumb.jpg',
      duration: 4200,
      fileSize: 600000000,
      resolution: '1080p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 1234,
      categoryId: categories[2].id,
      uploadedById: adminUser.id
    },
    {
      title: 'SEO最適化の極意',
      description: '検索エンジン最適化の最新テクニック',
      videoPath: 'samples/seo-master.mp4',
      thumbnailPath: 'samples/seo-thumb.jpg',
      duration: 2800,
      fileSize: 380000000,
      resolution: '1080p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 1890,
      categoryId: categories[3].id,
      uploadedById: adminUser.id
    },
    {
      title: 'SNSマーケティング入門',
      description: 'Instagram、Twitter、TikTokを活用した集客方法',
      videoPath: 'samples/sns-marketing.mp4',
      thumbnailPath: 'samples/sns-thumb.jpg',
      duration: 2100,
      fileSize: 300000000,
      resolution: '1080p',
      isPremium: false,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 4567,
      categoryId: categories[3].id,
      uploadedById: adminUser.id
    },
    {
      title: 'Google Analytics 4 マスター講座',
      description: 'GA4の設定から分析まで完全解説',
      videoPath: 'samples/ga4.mp4',
      thumbnailPath: 'samples/ga4-thumb.jpg',
      duration: 3600,
      fileSize: 500000000,
      resolution: '1080p',
      isPremium: true,
      isPublished: true,
      publishedAt: new Date(),
      viewCount: 789,
      categoryId: categories[3].id,
      uploadedById: adminUser.id
    }
  ];

  for (const videoData of videos) {
    const video = await prisma.video.create({
      data: videoData
    });

    // チャプター情報を追加
    if (video.title.includes('Next.js')) {
      await prisma.chapter.createMany({
        data: [
          { videoId: video.id, title: 'イントロダクション', startTime: 0, endTime: 300, order: 1 },
          { videoId: video.id, title: 'App Routerの基礎', startTime: 300, endTime: 1200, order: 2 },
          { videoId: video.id, title: 'データフェッチング', startTime: 1200, endTime: 2100, order: 3 },
          { videoId: video.id, title: 'デプロイメント', startTime: 2100, endTime: 3600, order: 4 }
        ]
      });
    }

    // タグを関連付け
    const tagIndex = video.isPremium ? 2 : 0; // Premium動画は上級、無料は初心者向け
    await prisma.videoTag.create({
      data: {
        videoId: video.id,
        tagId: tags[tagIndex].id
      }
    });
  }
  
  console.log(`✅ ${videos.length}個のサンプル動画を作成しました`);

  // ==========================================
  // 統計情報を表示
  // ==========================================
  const userCount = await prisma.user.count();
  const freeCount = await prisma.user.count({ where: { role: 'FREE' } });
  const premiumCount = await prisma.user.count({ where: { role: 'PREMIUM' } });
  const videoCount = await prisma.video.count();
  const premiumVideoCount = await prisma.video.count({ where: { isPremium: true } });

  console.log('\n📊 データベース統計:');
  console.log(`総ユーザー数: ${userCount}名`);
  console.log(`無料会員: ${freeCount}名`);
  console.log(`有料会員: ${premiumCount}名`);
  console.log(`総動画数: ${videoCount}本`);
  console.log(`プレミアム動画: ${premiumVideoCount}本`);

  console.log('\n🎉 シードデータの投入が完了しました！');
  console.log('\n📝 ログイン情報:');
  console.log('========================================');
  console.log('管理者: admin@example.com / Admin@123456');
  console.log('有料会員: premium@example.com / Premium@123456');
  console.log('無料会員: free@example.com / Free@123456');
  console.log('========================================');
}

main()
  .catch((e) => {
    console.error('❌ エラーが発生しました:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });