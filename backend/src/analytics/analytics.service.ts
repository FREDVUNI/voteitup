import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';

const SIGNUP_WINDOW_DAYS = 14;
const EXPIRY_LOOKAHEAD_MS = 30 * 24 * 60 * 60 * 1000; // 30 days
const GROWTH_REPORT_MAX_DAYS = 180;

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

  async getRevenueReport() {
    const schools = await this.prisma.school.findMany({
      select: {
        subscriptionStatus: true,
        plan: {
          select: { id: true, name: true, priceCents: true, interval: true },
        },
      },
    });

    let mrrCents = 0;
    const schoolsByStatus: Record<string, number> = {
      ACTIVE: 0,
      TRIALING: 0,
      COMPLIMENTARY: 0,
      CANCELED: 0,
    };
    const planTotals = new Map<
      number,
      { planId: number; planName: string; count: number }
    >();

    for (const school of schools) {
      schoolsByStatus[school.subscriptionStatus] =
        (schoolsByStatus[school.subscriptionStatus] ?? 0) + 1;

      const entry = planTotals.get(school.plan.id) ?? {
        planId: school.plan.id,
        planName: school.plan.name,
        count: 0,
      };
      entry.count += 1;
      planTotals.set(school.plan.id, entry);

      if (school.subscriptionStatus === 'ACTIVE') {
        mrrCents +=
          school.plan.interval === 'year'
            ? Math.round(school.plan.priceCents / 12)
            : school.plan.priceCents;
      }
    }

    const expiringSchools = await this.prisma.school.findMany({
      where: {
        subscriptionStatus: { in: ['TRIALING', 'COMPLIMENTARY'] },
        expiresAt: {
          not: null,
          lte: new Date(Date.now() + EXPIRY_LOOKAHEAD_MS),
        },
      },
      select: {
        id: true,
        name: true,
        subscriptionStatus: true,
        expiresAt: true,
        plan: { select: { name: true } },
      },
      orderBy: { expiresAt: 'asc' },
      take: 50,
    });

    return {
      mrrCents,
      arrCents: mrrCents * 12,
      schoolsByStatus,
      schoolsByPlan: Array.from(planTotals.values()),
      upcomingExpirations: expiringSchools.map((s) => ({
        id: s.id,
        name: s.name,
        subscriptionStatus: s.subscriptionStatus,
        planName: s.plan.name,
        expiresAt: s.expiresAt,
        isExpired: s.expiresAt !== null && s.expiresAt.getTime() < Date.now(),
      })),
    };
  }

  async getGrowthReport(days: number) {
    const clamped = Math.min(
      Math.max(Math.trunc(days) || 14, 1),
      GROWTH_REPORT_MAX_DAYS,
    );
    const start = this.windowStart(clamped);

    const [signups, votes] = await Promise.all([
      this.prisma.user.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
      this.prisma.vote.findMany({
        where: { createdAt: { gte: start } },
        select: { createdAt: true },
      }),
    ]);

    return {
      days: clamped,
      signupsByDay: this.bucketByDay(
        signups.map((u) => u.createdAt),
        start,
        clamped,
      ),
      votesByDay: this.bucketByDay(
        votes.map((v) => v.createdAt),
        start,
        clamped,
      ),
    };
  }

  async listAllCampaigns() {
    const campaigns = await this.prisma.campaign.findMany({
      orderBy: { createdAt: 'desc' },
      select: {
        id: true,
        title: true,
        status: true,
        createdAt: true,
        school: { select: { name: true } },
        polls: { select: { _count: { select: { votes: true } } } },
        _count: { select: { polls: true } },
      },
    });

    return campaigns.map((c) => ({
      id: c.id,
      title: c.title,
      status: c.status,
      schoolName: c.school.name,
      pollCount: c._count.polls,
      voteCount: c.polls.reduce((sum, p) => sum + p._count.votes, 0),
      createdAt: c.createdAt,
    }));
  }

  private windowStart(days: number = SIGNUP_WINDOW_DAYS): Date {
    const start = new Date();
    start.setDate(start.getDate() - (days - 1));
    start.setHours(0, 0, 0, 0);
    return start;
  }

  private bucketByDay(
    dates: Date[],
    start: Date = this.windowStart(),
    days: number = SIGNUP_WINDOW_DAYS,
  ): { date: string; count: number }[] {
    const buckets = new Map<string, number>();
    for (let i = 0; i < days; i++) {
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
