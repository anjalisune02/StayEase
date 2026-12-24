import { prisma } from '../utils/prisma';
import { logger } from '../utils/logger';

export class NotificationService {
  async sendInApp(
    userId: string,
    title: string,
    message: string,
    type: string,
    link?: string
  ) {
    try {
      const notification = await prisma.notification.create({
        data: {
          userId,
          title,
          message,
          type,
          link,
        },
      });
      return notification;
    } catch (error) {
      logger.error('Failed to create in-app notification', { userId, title, error });
    }
  }

  async getUserNotifications(userId: string) {
    return prisma.notification.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
      take: 30,
    });
  }

  async markAsRead(notificationId: string, userId: string) {
    return prisma.notification.updateMany({
      where: { id: notificationId, userId },
      data: { isRead: true },
    });
  }

  async markAllAsRead(userId: string) {
    return prisma.notification.updateMany({
      where: { userId, isRead: false },
      data: { isRead: true },
    });
  }

  /**
   * Email service abstraction for sending transactional emails.
   * Can be plugged into SendGrid, Resend, or AWS SES in production.
   */
  async sendEmail(to: string, subject: string, htmlContent: string) {
    logger.info(`[EmailService] Sending email to ${to}: "${subject}"`);
    // Simulated async email delivery
    return { success: true, to, subject, timestamp: new Date().toISOString() };
  }
}

export const notificationService = new NotificationService();
