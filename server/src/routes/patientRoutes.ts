import express from 'express';
import {
  createPatient,
  deletePatient,
  getAllPatients,
  getPatient,
  updatePatient,
} from '../controllers/patientController';
import { protect } from '../middlewares/authMiddleware';

const router = express.Router();

router.use(protect); // Protect all routes below

router.route('/')
  .get(getAllPatients)
  .post(createPatient);

router.route('/:id')
  .get(getPatient)
  .patch(updatePatient)
  .delete(deletePatient);

export default router;