import express from 'express';
import { getRooms, createDirectRoom, createGroupRoom, getRoomMessages } from '../controllers/roomController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect); // Protect all routes

router.get('/', getRooms);
router.post('/', createGroupRoom);
router.post('/direct', createDirectRoom);
router.get('/:id/messages', getRoomMessages);

export default router;
