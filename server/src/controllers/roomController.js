import Room from '../models/Room.js';
import User from '../models/User.js';
import Message from '../models/Message.js';

// @desc    Get all rooms for user
// @route   GET /api/rooms
// @access  Private
const getRooms = async (req, res, next) => {
  try {
    const rooms = await Room.find({ 'members.user': req.user._id })
      .populate('members.user', 'username avatar email isOnline lastSeen')
      .populate('lastMessage')
      .sort({ updatedAt: -1 });

    res.json({ success: true, data: rooms });
  } catch (error) {
    next(error);
  }
};

// @desc    Create or get direct room
// @route   POST /api/rooms/direct
// @access  Private
const createDirectRoom = async (req, res, next) => {
  try {
    const { userId } = req.body;

    if (!userId) {
      res.status(400);
      throw new Error('UserId is required');
    }

    // Check if direct room already exists
    const existingRoom = await Room.findOne({
      type: 'direct',
      'members.user': { $all: [req.user._id, userId] }
    }).populate('members.user', 'username avatar email isOnline lastSeen');

    if (existingRoom) {
      return res.json({ success: true, data: existingRoom });
    }

    const newRoom = await Room.create({
      type: 'direct',
      members: [
        { user: req.user._id, isAdmin: true },
        { user: userId, isAdmin: false }
      ]
    });

    const fullRoom = await Room.findById(newRoom._id)
      .populate('members.user', 'username avatar email isOnline lastSeen');

    res.status(201).json({ success: true, data: fullRoom });
  } catch (error) {
    next(error);
  }
};

// @desc    Create group room
// @route   POST /api/rooms
// @access  Private
const createGroupRoom = async (req, res, next) => {
  try {
    const { name, members } = req.body; // members is array of userIds

    if (!name || !members || members.length === 0) {
      res.status(400);
      throw new Error('Name and members are required');
    }

    const memberObjects = members.map(id => ({ user: id, isAdmin: false }));
    memberObjects.push({ user: req.user._id, isAdmin: true });

    const newRoom = await Room.create({
      name,
      type: 'group',
      members: memberObjects
    });

    const fullRoom = await Room.findById(newRoom._id)
      .populate('members.user', 'username avatar email isOnline lastSeen');

    res.status(201).json({ success: true, data: fullRoom });
  } catch (error) {
    next(error);
  }
};

// @desc    Get room messages
// @route   GET /api/rooms/:id/messages
// @access  Private
const getRoomMessages = async (req, res, next) => {
  try {
    const pageSize = 20;
    const page = Number(req.query.page) || 1;

    // Check if user is member of room
    const room = await Room.findOne({
      _id: req.params.id,
      'members.user': req.user._id
    });

    if (!room) {
      res.status(404);
      throw new Error('Room not found or not authorized');
    }

    const count = await Message.countDocuments({ room: req.params.id });
    const messages = await Message.find({ room: req.params.id })
      .populate('sender', 'username avatar email')
      .populate('readBy.user', 'username avatar')
      .sort({ createdAt: -1 })
      .limit(pageSize)
      .skip(pageSize * (page - 1));

    res.json({
      success: true,
      data: messages.reverse(), // Send in chronological order
      page,
      pages: Math.ceil(count / pageSize),
      hasMore: count > pageSize * page
    });
  } catch (error) {
    next(error);
  }
};

export { getRooms, createDirectRoom, createGroupRoom, getRoomMessages };
