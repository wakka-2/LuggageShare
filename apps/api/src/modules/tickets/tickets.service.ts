import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { PrismaService } from '../../prisma/prisma.service';
import { SupportMailer } from './support-mailer';
import { CreateTicketDto } from './dto/create-ticket.dto';

@Injectable()
export class TicketsService {
  constructor(
    private readonly prisma: PrismaService,
    private readonly mailer: SupportMailer
  ) {}

  async create(dto: CreateTicketDto, userId?: string) {
    const ticket = await this.prisma.ticket.create({
      data: {
        ...dto,
        userId: userId || null,
      },
    });
    // Awaited because serverless functions stop once the response is sent
    await this.mailer.notify(ticket);
    return ticket;
  }

  async findByUser(userId: string) {
    return this.prisma.ticket.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async findById(ticketId: string, userId: string) {
    const ticket = await this.prisma.ticket.findUnique({
      where: { id: ticketId },
    });

    if (!ticket) {
      throw new NotFoundException('Ticket not found');
    }

    if (ticket.userId !== userId) {
      throw new ForbiddenException('Not your ticket');
    }

    return ticket;
  }
}
