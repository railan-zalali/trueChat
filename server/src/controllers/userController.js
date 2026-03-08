import User from '../models/User.js';

// @desc    Search users
// @route   GET /api/users?search=john
// @access  Private
const getUsers = async (req, res, next) => {
  try {
    const keyword = req.query.search
      ? {
          $or: [
            { username: { $regex: req.query.search, $options: 'i' } },
            { email: { $regex: req.query.search, $options: 'i' } },
          ],
        }
      : {};

    // Exclude current user from search results
    const users = await User.find({ ...keyword, _id: { $ne: req.user._id } })
      .select('-password -refreshTokens')
      .limit(10);

    res.json({ success: true, data: users });
  } catch (error) {
    next(error);
  }
};

// @desc    Get user by ID
// @route   GET /api/users/:id
// @access  Private
const getUserById = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id).select('-password -refreshTokens');
    if (user) {
      res.json({ success: true, data: user });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Update user profile
// @route   PATCH /api/users/profile
// @access  Private
const updateProfile = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);

    if (user) {
      user.username = req.body.username || user.username;
      user.email = req.body.email || user.email;
      user.avatar = req.body.avatar || user.avatar;
      user.bio = req.body.bio || user.bio;
      
      if (req.body.password) {
        user.password = req.body.password;
      }

      const updatedUser = await user.save();

      res.json({
        success: true,
        data: {
          _id: updatedUser._id,
          username: updatedUser.username,
          email: updatedUser.email,
          avatar: updatedUser.avatar,
          bio: updatedUser.bio,
          isOnline: updatedUser.isOnline,
        },
      });
    } else {
      res.status(404);
      throw new Error('User not found');
    }
  } catch (error) {
    next(error);
  }
};

// @desc    Add a contact
// @route   POST /api/users/contacts
// @access  Private
const addContact = async (req, res, next) => {
  try {
    const { contactId } = req.body;
    const user = await User.findById(req.user._id);
    const contact = await User.findById(contactId);

    if (!contact) {
      res.status(404);
      throw new Error('User not found');
    }

    if (user.contacts.includes(contactId)) {
      res.status(400);
      throw new Error('User already in contacts');
    }

    user.contacts.push(contactId);
    await user.save();

    const populatedUser = await User.findById(req.user._id).populate('contacts', 'username avatar email isOnline lastSeen');

    res.json({ success: true, data: populatedUser.contacts });
  } catch (error) {
    next(error);
  }
};

// @desc    Get contacts
// @route   GET /api/users/contacts
// @access  Private
const getContacts = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id).populate('contacts', 'username avatar email isOnline lastSeen');
    res.json({ success: true, data: user.contacts });
  } catch (error) {
    next(error);
  }
};

// @desc    Remove contact
// @route   DELETE /api/users/contacts/:id
// @access  Private
const removeContact = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    user.contacts = user.contacts.filter(contact => contact.toString() !== req.params.id);
    await user.save();
    
    const populatedUser = await User.findById(req.user._id).populate('contacts', 'username avatar email isOnline lastSeen');

    res.json({ success: true, data: populatedUser.contacts });
  } catch (error) {
    next(error);
  }
};

export { getUsers, getUserById, updateProfile, addContact, getContacts, removeContact };
