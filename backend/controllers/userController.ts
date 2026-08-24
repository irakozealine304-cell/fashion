import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { User } from '../../src/types';

export const getUsers = async (req: Request, res: Response) => {
  try {
    const users = await prisma.user.findMany();
    const sanitized = users.map(({ password, ...rest }) => rest);
    res.json(sanitized);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve users' });
  }
};

export const login = async (req: Request, res: Response) => {
  try {
    const { email } = req.body;
    if (!email) {
      return res.status(400).json({ error: 'Email is required' });
    }
    const user = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (!user) {
      return res.status(401).json({ error: 'No account found with this email. Please register.' });
    }
    const { password, ...cleanUser } = user;
    res.json({
      success: true,
      message: `Welcome back, ${cleanUser.name}`,
      user: cleanUser
    });
  } catch (error) {
    res.status(500).json({ error: 'Login error' });
  }
};

export const register = async (req: Request, res: Response) => {
  try {
    const { name, email, phone, password, address, province, district, sector } = req.body;
    if (!email || !name || !phone) {
      return res.status(400).json({ error: 'Name, email, and phone are required' });
    }

    const existing = await prisma.user.findUnique({ where: { email: email.trim().toLowerCase() } });
    if (existing) {
      return res.status(409).json({ error: 'An account with this email already exists. Please sign in.' });
    }

    const newUser: User = {
      id: `user-${Date.now()}`,
      name,
      email: email.trim().toLowerCase(),
      phone,
      password: password || '123456',
      role: 'customer',
      avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=300&q=80',
      addresses: address
        ? [
            {
              fullName: name,
              phone,
              email: email.trim().toLowerCase(),
              province: province || 'Kigali City',
              district: district || 'Gasabo',
              sector: sector || 'Kimihurura',
              address: address,
              instructions: 'Default delivery address'
            }
          ]
        : [],
      createdAt: new Date().toISOString().split('T')[0]
    };

    const saved = await prisma.user.create({ data: newUser });
    const { password: _, ...cleanUser } = saved;
    res.status(201).json({
      success: true,
      message: 'Account created successfully',
      user: cleanUser
    });
  } catch (error) {
    res.status(500).json({ error: 'Registration error' });
  }
};

export const updateUser = async (req: Request, res: Response) => {
  try {
    const updated = await prisma.user.update({
      where: { id: req.params.id },
      data: req.body
    });
    const { password, ...cleanUser } = updated;
    res.json(cleanUser);
  } catch (error) {
    res.status(404).json({ error: 'User not found' });
  }
};
