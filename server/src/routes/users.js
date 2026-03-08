import express from 'express';
import { getUsers, getUserById, updateProfile, addContact, getContacts, removeContact } from '../controllers/userController.js';
import { protect } from '../middlewares/auth.js';

const router = express.Router();

router.use(protect);

router.get('/', getUsers);
router.post('/contacts', addContact);
router.get('/contacts', getContacts);
router.delete('/contacts/:id', removeContact);
router.patch('/profile', updateProfile);
router.get('/:id', getUserById);

export default router;
