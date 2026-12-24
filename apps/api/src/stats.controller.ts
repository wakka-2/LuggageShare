import { Controller, Get, Headers, UnauthorizedException } from '@nestjs/common';
import { ApiExcludeController } from '@nestjs/swagger';
import { timingSafeEqual } from 'crypto';
import { PrismaService } from './prisma/prisma.service';
import { DELETED_PROVIDER } from './common/constants/user.constants';

/**
 * Aggregate counts for the founder's marketing tracker (scripts/marketplace-stats.sh).
 * Counts only, no PII. Requires `Authorization: Bearer <STATS_TOKEN>`; fails closed if unset.
 */
@ApiExcludeController()
@Controller('stats')
export class StatsController {
  constructor(private readonly prisma: PrismaService) {}

  @Get()
  async stats(@Headers('authorization') auth?: string) {
    const secret = process.env.STATS_TOKEN;
    const given = Buffer.from(auth ?? '');
    const expected = Buffer.from(`Bearer ${secret ?? ''}`);
    if (!secret || given.length !== expected.length || !timingSafeEqual(given, expected)) {
      throw new UnauthorizedException();
    }

    const day = new Date(Date.now() - 24 * 3600 * 1000);
    const week = new Date(Date.now() - 7 * 24 * 3600 * 1000);
    const realUser = { provider: { not: DELETED_PROVIDER } };
    const [users, users24h, users7d, listings, flights, testAccounts, recentRows] =
      await Promise.all([
        this.prisma.user.count({ where: realUser }),
        this.prisma.user.count({ where: { ...realUser, createdAt: { gte: day } } }),
        this.prisma.user.count({ where: { ...realUser, createdAt: { gte: week } } }),
        this.prisma.listing.count(),
        this.prisma.flight.count(),
        this.prisma.user.count({
          where: {
            ...realUser,
            OR: [
              ...TEST_DOMAINS.map((d) => ({ email: { endsWith: `@${d}` } })),
              { email: { endsWith: '.test' } },
            ],
          },
        }),
        this.prisma.user.findMany({
          where: { ...realUser, createdAt: { gte: week } },
          orderBy: { createdAt: 'desc' },
          take: 20,
          select: {
            createdAt: true,
            provider: true,
            email: true,
            name: true,
            isVerified: true,
            _count: { select: { carrierListings: true, flights: true } },
          },
        }),
      ]);
    // Masked on purpose: enough to tell a test signup from a real one, no full email or name.
    const recent = recentRows.map((u) => {
      const domain = u.email.split('@')[1] ?? '';
      return {
        createdAt: u.createdAt,
        provider: u.provider,
        emailDomain: domain,
        nameInitial: u.name.trim().charAt(0),
        isVerified: u.isVerified,
        listings: u._count.carrierListings,
        flights: u._count.flights,
        test: isTestDomain(domain),
      };
    });
    return {
      users,
      realUsers: users - testAccounts,
      users24h,
      users7d,
      listings,
      flights,
      testAccounts,
      recent,
    };
  }
}

/** Email domains used by prisma seed + test fixtures. */
const TEST_DOMAINS = ['example.com', 'luggageshare.com', 'test.com'];
/** `.test` is a reserved TLD (RFC 2606), so it can never be a real person's address. */
const isTestDomain = (domain: string) => TEST_DOMAINS.includes(domain) || domain.endsWith('.test');
