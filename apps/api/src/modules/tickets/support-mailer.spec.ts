import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';
import { SupportMailer } from './support-mailer';
import { TicketsService } from './tickets.service';

jest.mock('nodemailer', () => ({ createTransport: jest.fn() }));

const ticket = {
  id: 't1',
  name: 'Sara',
  email: 'sara@example.test',
  subject: 'Need help',
  category: 'bug',
  description: 'Something is broken',
};
const mailer = (env: Record<string, string>) =>
  new SupportMailer({ get: (key: string) => env[key] } as unknown as ConfigService);
const configured = {
  SUPPORT_EMAIL: 'support@example.test',
  SUPPORT_EMAIL_APP_PASSWORD: 'abcd efgh ijkl mnop',
};

describe('SupportMailer', () => {
  const sendMail = jest.fn();
  beforeEach(() => {
    jest.clearAllMocks();
    (createTransport as jest.Mock).mockReturnValue({ sendMail });
  });

  it('sends the ticket to the support inbox with the customer as reply-to', async () => {
    sendMail.mockResolvedValue({});
    await expect(mailer(configured).notify(ticket)).resolves.toBe(true);
    expect(createTransport).toHaveBeenCalledWith(
      expect.objectContaining({ auth: { user: 'support@example.test', pass: 'abcdefghijklmnop' } })
    );
    expect(sendMail).toHaveBeenCalledWith(
      expect.objectContaining({
        to: 'support@example.test',
        replyTo: { name: 'Sara', address: 'sara@example.test' },
      })
    );
  });

  it('skips sending when not configured', async () => {
    await expect(mailer({}).notify(ticket)).resolves.toBe(false);
    expect(createTransport).not.toHaveBeenCalled();
  });

  it('still returns the saved ticket when the email fails', async () => {
    sendMail.mockRejectedValue(new Error('smtp down'));
    const prisma = { ticket: { create: jest.fn().mockResolvedValue(ticket) } };
    const service = new TicketsService(prisma as never, mailer(configured));
    await expect(service.create(ticket as never)).resolves.toEqual(ticket);
    expect(sendMail).toHaveBeenCalled();
  });
});
