import { UnauthorizedException } from '@nestjs/common';
import { StatsController } from './stats.controller';

describe('StatsController', () => {
  const count = jest.fn().mockResolvedValue(3);
  const findMany = jest.fn().mockResolvedValue([
    {
      createdAt: new Date('2026-11-15T10:00:00Z'),
      provider: 'google',
      email: 'someone@gmail.com',
      name: 'Sara Ahmed',
      isVerified: true,
      _count: { carrierListings: 1, flights: 0 },
    },
    {
      createdAt: new Date('2026-11-14T10:00:00Z'),
      provider: 'email',
      email: 'qa@luggageshare.test',
      name: 'Test',
      isVerified: false,
      _count: { carrierListings: 0, flights: 0 },
    },
  ]);
  const prisma = { user: { count, findMany }, listing: { count }, flight: { count } } as any;
  const controller = new StatsController(prisma);
  const original = process.env.STATS_TOKEN;
  afterEach(() => {
    if (original === undefined) delete process.env.STATS_TOKEN;
    else process.env.STATS_TOKEN = original;
  });

  it('rejects every request when STATS_TOKEN is unset', async () => {
    delete process.env.STATS_TOKEN;
    await expect(controller.stats('Bearer ')).rejects.toBeInstanceOf(UnauthorizedException);
    await expect(controller.stats(undefined)).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('rejects a wrong token', async () => {
    process.env.STATS_TOKEN = 'secret-token';
    await expect(controller.stats('Bearer wrong')).rejects.toBeInstanceOf(UnauthorizedException);
  });

  it('returns counts and masked recent signups for the right token', async () => {
    process.env.STATS_TOKEN = 'secret-token';
    const res = await controller.stats('Bearer secret-token');
    expect(res).toMatchObject({
      users: 3,
      users24h: 3,
      users7d: 3,
      listings: 3,
      flights: 3,
      testAccounts: 3,
    });
    expect(res.recent).toEqual([
      expect.objectContaining({
        emailDomain: 'gmail.com',
        nameInitial: 'S',
        listings: 1,
        test: false,
      }),
      expect.objectContaining({ emailDomain: 'luggageshare.test', nameInitial: 'T', test: true }),
    ]);
    expect(JSON.stringify(res)).not.toMatch(/someone@|Sara Ahmed|qa@/);
  });
});
