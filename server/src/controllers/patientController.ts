import { Request, Response, NextFunction } from 'express';
import prisma from '../config/db';
import AppError from '../utils/appError';

export const getAllPatients = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const [patients, total] = await Promise.all([
      prisma.patient.findMany({
        skip,
        take: limit,
        orderBy: { createdAt: 'desc' },
      }),
      prisma.patient.count(),
    ]);

    res.status(200).json({
      status: 'success',
      results: patients.length,
      total,
      data: { patients },
    });
  } catch (error) {
    next(error);
  }
};

export const createPatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const newPatient = await prisma.patient.create({
      data: req.body,
    });
    res.status(201).json({ status: 'success', data: { patient: newPatient } });
  } catch (error) {
    next(error);
  }
};

export const getPatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const patient = await prisma.patient.findUnique({
      where: { id: req.params.id as string }, // <--- FIX HERE
      include: { chats: true },
    });

    if (!patient) return next(new AppError('No patient found with that ID', 404));

    res.status(200).json({ status: 'success', data: { patient } });
  } catch (error) {
    next(error);
  }
};

export const updatePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const patient = await prisma.patient.update({
      where: { id: req.params.id as string }, // <--- FIX HERE
      data: req.body,
    });
    res.status(200).json({ status: 'success', data: { patient } });
  } catch (error) {
    next(error);
  }
};

export const deletePatient = async (req: Request, res: Response, next: NextFunction) => {
  try {
    await prisma.patient.delete({ where: { id: req.params.id as string } }); // <--- FIX HERE
    res.status(204).json({ status: 'success', data: null });
  } catch (error) {
    next(error);
  }
};