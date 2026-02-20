import express from 'express';
import { createChat, getChatHistory } from '../controllers/chatController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.use(protect); // Ensure user is logged in

router.post('/', createChat);
router.get('/:patientId', getChatHistory);

export default router;