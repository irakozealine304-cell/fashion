import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export const getSettings = async (req: Request, res: Response) => {
  try {
    const settings = await prisma.settings.get();
    res.json(settings);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve settings' });
  }
};

export const updateSettings = async (req: Request, res: Response) => {
  try {
    const settings = await prisma.settings.update(req.body);
    res.json({
      success: true,
      message: 'Store settings updated successfully',
      settings
    });
  } catch (error) {
    res.status(500).json({ error: 'Failed to update settings' });
  }
};
