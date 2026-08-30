import { Request, Response } from 'express';
import { prisma } from '../prisma/client';
import { Driver } from '../../frontend/src/types';

export const getDrivers = async (req: Request, res: Response) => {
  try {
    const drivers = await prisma.driver.findMany();
    res.json(drivers);
  } catch (error) {
    res.status(500).json({ error: 'Failed to retrieve drivers' });
  }
};

export const createDriver = async (req: Request, res: Response) => {
  try {
    const all = await prisma.driver.findMany();
    const count = all.length + 1;
    const newDriver: Driver = {
      id: `drv-${Date.now()}`,
      driverId: `DRV-00${count}`,
      name: req.body.name || 'Express Dispatcher',
      phone: req.body.phone || '+250 788 000 000',
      email: req.body.email || `driver${count}@sanifashion.rw`,
      vehicleType: req.body.vehicleType || 'Motorcycle Express',
      vehiclePlate: req.body.vehiclePlate || 'RAD 100 A',
      status: 'Active',
      activeDeliveries: 0,
      totalDeliveries: 0,
      rating: 5.0,
      createdAt: new Date().toISOString().split('T')[0]
    };

    const saved = await prisma.driver.create({ data: newDriver });
    res.status(201).json(saved);
  } catch (error) {
    res.status(500).json({ error: 'Failed to add driver' });
  }
};

export const updateDriver = async (req: Request, res: Response) => {
  try {
    const updated = await prisma.driver.update({
      where: { id: req.params.id },
      data: req.body
    });
    res.json(updated);
  } catch (error) {
    res.status(404).json({ error: 'Driver not found' });
  }
};

export const deleteDriver = async (req: Request, res: Response) => {
  try {
    const removed = await prisma.driver.delete({ where: { id: req.params.id } });
    res.json({ success: true, removed });
  } catch (error) {
    res.status(404).json({ error: 'Driver not found' });
  }
};
