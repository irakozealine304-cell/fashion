import { Request, Response } from 'express';
import { sendSubscriptionConfirmationEmail } from '../services/emailService';
import { prisma } from '../prisma/client';

export interface SubscriberRecord {
  id: string;
  email: string;
  source: string;
  subscribedAt: string;
  couponSent: string;
  status: 'active' | 'unsubscribed';
}

// In-memory / persistent subscribers store in prisma client
export async function subscribeNewsletter(req: Request, res: Response): Promise<void> {
  try {
    const { email, source = 'VIP Newsletter' } = req.body;

    if (!email || typeof email !== 'string' || !email.includes('@')) {
      res.status(400).json({ error: 'A valid email address is required.' });
      return;
    }

    const cleanEmail = email.trim().toLowerCase();

    // Check if already subscribed
    const existing = await (prisma as any).subscriber?.findUnique({
      where: { email: cleanEmail }
    });

    const isNew = !existing;
    const subscriberData: SubscriberRecord = existing || {
      id: `sub-${Date.now()}-${Math.random().toString(36).substring(2, 6)}`,
      email: cleanEmail,
      source: source || 'VIP Newsletter',
      subscribedAt: new Date().toISOString(),
      couponSent: 'SANI-VIP-15',
      status: 'active'
    };

    if (isNew && (prisma as any).subscriber?.create) {
      await (prisma as any).subscriber.create({ data: subscriberData });
    }

    // Dispatch real email via Nodemailer
    const mailResult = await sendSubscriptionConfirmationEmail({
      email: cleanEmail,
      source
    });

    res.status(200).json({
      success: true,
      message: isNew
        ? 'Welcome to SANI VIP! A confirmation email with your exclusive 15% discount code (SANI-VIP-15) has been sent.'
        : 'Welcome back! Your VIP status has been confirmed and we re-sent your exclusive privileges.',
      isNewSubscriber: isNew,
      subscriber: subscriberData,
      couponCode: 'SANI-VIP-15',
      emailDispatched: mailResult.success,
      previewUrl: mailResult.previewUrl
    });
  } catch (error: any) {
    console.error('Error in subscribeNewsletter controller:', error);
    res.status(500).json({
      error: 'Failed to process subscription',
      details: error.message
    });
  }
}

export async function getSubscribers(req: Request, res: Response): Promise<void> {
  try {
    const subscribers = await (prisma as any).subscriber?.findMany();
    res.json({
      subscribers: subscribers || [],
      count: subscribers ? subscribers.length : 0
    });
  } catch (error: any) {
    res.status(500).json({ error: error.message });
  }
}
