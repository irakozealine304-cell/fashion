import { Request, Response } from 'express';
import { prisma } from '../prisma/client';

export const getAuditLogs = async (req: Request, res: Response) => {
  try {
    const logs = await prisma.auditLog.findMany();
    res.json(logs);
  } catch (error) {
    res.status(500).json({ error: 'Failed to fetch audit logs' });
  }
};

export const createAuditLog = async (req: Request, res: Response) => {
  try {
    const { action, performedBy, userEmail, role, details } = req.body;
    const log = await prisma.auditLog.create({
      data: {
        action: action || 'System Action',
        performedBy: performedBy || 'System User',
        userEmail: userEmail || '',
        role: role || 'user',
        details: details || ''
      }
    });
    res.status(201).json(log);
  } catch (error) {
    res.status(500).json({ error: 'Failed to record audit log' });
  }
};
