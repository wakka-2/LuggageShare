import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { createTransport } from 'nodemailer';

interface TicketMail {
  id: string;
  name: string;
  email: string;
  subject: string;
  category: string;
  description: string;
}

/**
 * Emails new tickets to the support inbox through Gmail. The inbox writes to
 * itself; Reply-To is the customer, so support can simply press Reply.
 */
@Injectable()
export class SupportMailer {
  private readonly logger = new Logger(SupportMailer.name);

  constructor(private readonly config: ConfigService) {}

  /** Never throws: the ticket is already saved, so a mail failure must not fail the form. */
  async notify(ticket: TicketMail): Promise<boolean> {
    const user = this.config.get<string>('SUPPORT_EMAIL');
    // Google shows app passwords in groups separated by spaces
    const pass = this.config.get<string>('SUPPORT_EMAIL_APP_PASSWORD')?.replace(/\s/g, '');
    if (!user || !pass) {
      this.logger.warn(`Support email is not configured; ticket ${ticket.id} was only saved`);
      return false;
    }

    try {
      await createTransport({
        service: 'gmail',
        auth: { user, pass },
        connectionTimeout: 8000,
        greetingTimeout: 8000,
        socketTimeout: 10000,
      }).sendMail({
        from: { name: 'LuggageShare Support', address: user },
        to: user,
        replyTo: { name: ticket.name, address: ticket.email },
        subject: `[${ticket.category}] ${ticket.subject}`,
        text: `${ticket.description}\n\n--\n${ticket.name} <${ticket.email}>\nTicket ${ticket.id}`,
      });
      return true;
    } catch (error) {
      this.logger.error(
        `Support email failed for ticket ${ticket.id}: ${error instanceof Error ? error.message : error}`
      );
      return false;
    }
  }
}
