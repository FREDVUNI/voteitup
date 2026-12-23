import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SIGNUP_WINDOW_DAYS = 14;

@Injectable()
export class AnalyticsService {
  constructor(private prisma: PrismaService) {}

  async getPlatformStats() {
    const [
      totalSchools,
      usersByRoleRows,
      campaignsByStatusRows,
      totalPolls,
      totalVotes,
      blogPostsByPublishedRows,
      topSchools,
      recentUsers,
    ] = await Promise.all([
      this.prisma.school.count(),
      this.prisma.user.groupBy({ by: ['role'], _count: { _all: true } }),
      this.prisma.campaign.groupBy({ by: ['status'], _count: { _all: true } }),
      this.prisma.poll.count(),
      this.prisma.vote.count(),
      this.prisma.blogPost.groupBy({
        by: ['published'],
        _count: { _all: true },
      }),
      this.prisma.school.findMany({
        select: {
          id: true,
          name: true,
          _count: { select: { users: true, campaigns: true, posts: true } },
        },
        orderBy: { users: { _count: 'desc' } },
        take: 5,
      }),
      this.prisma.user.findMany({
        where: { createdAt: { gte: this.windowStart() } },
        select: { createdAt: true },
      }),
    ]);

    const usersByRole = { SUPER_ADMIN: 0, SCHOOL_ADMIN: 0, VOTER: 0 };
    for (const row of usersByRoleRows) usersByRole[row.role] = row._count._all;

    const campaignsByStatus = { DRAFT: 0, ACTIVE: 0, CLOSED: 0 };
    for (const row of campaignsByStatusRows) {
      campaignsByStatus[row.status] = row._count._all;
    }

    const blogPosts = {
      published:
        blogPostsByPublishedRows.find((r) => r.published)?._count._all ?? 0,
      draft:
        blogPostsByPublishedRows.find((r) => !r.published)?._count._all ?? 0,
    };

    return {
      totalSchools,
      totalUsers:
        usersByRole.SUPER_ADMIN + usersByRole.SCHOOL_ADMIN + usersByRole.VOTER,
      usersByRole,
      totalCampaigns:
        campaignsByStatus.DRAFT +
        campaignsByStatus.ACTIVE +
        campaignsByStatus.CLOSED,
      campaignsByStatus,
      totalPolls,
      totalVotes,
      blogPosts,
      signupsByDay: this.bucketByDay(recentUsers.map((u) => u.createdAt)),
      topSchools: topSchools.map((s) => ({
        id: s.id,
        name: s.name,
        users: s._count.users,
        campaigns: s._count.campaigns,
        posts: s._count.posts,
      })),
    };
  }

  private windowStart(): Date {
    const start = new Date();
    start.setDate(start.getDate() - (SIGNUP_WINDOW_DAYS - 1));
    start.setHours(0, 0, 0, 0);
    return start;
  }

  private bucketByDay(dates: Date[]): { date: string; count: number }[] {
    const buckets = new Map<string, number>();
    const start = this.windowStart();
    for (let i = 0; i < SIGNUP_WINDOW_DAYS; i++) {
      const d = new Date(start);
      d.setDate(d.getDate() + i);
      buckets.set(d.toISOString().slice(0, 10), 0);
    }
    for (const date of dates) {
      const key = date.toISOString().slice(0, 10);
      if (buckets.has(key)) buckets.set(key, (buckets.get(key) ?? 0) + 1);
    }
    return Array.from(buckets.entries()).map(([date, count]) => ({
      date,
      count,
    }));
  }
}
