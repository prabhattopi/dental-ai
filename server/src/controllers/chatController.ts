import { Request, Response, NextFunction } from 'express';
import axios from 'axios';
import prisma from '../config/db';
import AppError from '../utils/appError';
import dotenv from 'dotenv';

dotenv.config();
export const createChat = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { message, patientId } = req.body;

    if (!message || !patientId) {
      return next(new AppError('Message and Patient ID are required', 400));
    }

    // 1. Fetch patient context (optional, but good for AI)
    const patient = await prisma.patient.findUnique({
      where: { id: patientId },
    });

    if (!patient) {
      return next(new AppError('Patient not found', 404));
    }

    // 2. Call Python AI Service
    let aiResponseText = "AI Service Unavailable";
    try {
      const response = await axios.post(`${process.env.AI_SERVICE_URL}/generate`, {
        message,
        patient_context: `Patient Name: ${patient.name}, Medical Notes: ${patient.medicalNotes || 'None'}`
      });
      aiResponseText = response.data.reply;
    } catch (error) {
      console.error("AI Service Error:", error);
      // We don't crash the app if AI fails; we just log it and fallback
    }

    // 3. Save the conversation to DB
    const chat = await prisma.chat.create({
      data: {
        message,
        response: aiResponseText,
        patientId,
      },
    });

    res.status(201).json({
      status: 'success',
      data: { chat },
    });

  } catch (error) {
    next(error);
  }
};

export const getChatHistory = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const { patientId } = req.params;

    const chats = await prisma.chat.findMany({
      // We explicitly cast it to string here to satisfy TypeScript
      where: { patientId: patientId as string }, 
      orderBy: { createdAt: 'asc' },
    });

    res.status(200).json({
      status: 'success',
      results: chats.length,
      data: { chats },
    });
  } catch (error) {
    next(error);
  }
};