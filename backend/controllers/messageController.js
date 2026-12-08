const asyncHandler = require('express-async-handler');
const Message = require('../models/Message');
const User = require('../models/User');
const Notification = require('../models/Notification');

// @desc    Send a message to another user
// @route   POST /api/messages
// @access  Private
const sendMessage = asyncHandler(async (req, res) => {
  const { recipientId, content, projectId } = req.body;

  if (!recipientId || !content) {
    res.status(400);
    throw new Error('Please provide recipientId and message content');
  }

  const recipient = await User.findById(recipientId);
  if (!recipient) {
    res.status(404);
    throw new Error('Recipient user not found');
  }

  const message = await Message.create({
    sender: req.user._id,
    recipient: recipientId,
    project: projectId || null,
    content: content.trim(),
  });

  await message.populate('sender', 'name avatar');
  await message.populate('recipient', 'name avatar');

  // Create notification for recipient
  await Notification.create({
    user: recipientId,
    title: `New message from ${req.user.name}`,
    message: content.length > 60 ? `${content.substring(0, 57)}...` : content,
    type: 'message',
    link: `/messages?userId=${req.user._id}`,
  });

  res.status(201).json({
    success: true,
    message,
  });
});

// @desc    Get user conversations list
// @route   GET /api/messages/conversations
// @access  Private
const getConversations = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;

  // Find all messages involving current user
  const messages = await Message.find({
    $or: [{ sender: currentUserId }, { recipient: currentUserId }],
  })
    .sort({ createdAt: -1 })
    .populate('sender', 'name avatar role')
    .populate('recipient', 'name avatar role');

  const conversationMap = new Map();

  messages.forEach((msg) => {
    const isSender = msg.sender._id.toString() === currentUserId.toString();
    const otherUser = isSender ? msg.recipient : msg.sender;
    const otherUserId = otherUser._id.toString();

    if (!conversationMap.has(otherUserId)) {
      conversationMap.set(otherUserId, {
        user: otherUser,
        lastMessage: msg,
        unreadCount: !isSender && !msg.isRead ? 1 : 0,
      });
    } else {
      if (!isSender && !msg.isRead) {
        conversationMap.get(otherUserId).unreadCount += 1;
      }
    }
  });

  const conversations = Array.from(conversationMap.values());

  res.json({
    success: true,
    conversations,
  });
});

// @desc    Get full message history between current user and another user
// @route   GET /api/messages/:userId
// @access  Private
const getMessagesWithUser = asyncHandler(async (req, res) => {
  const currentUserId = req.user._id;
  const targetUserId = req.params.userId;

  const messages = await Message.find({
    $or: [
      { sender: currentUserId, recipient: targetUserId },
      { sender: targetUserId, recipient: currentUserId },
    ],
  })
    .populate('sender', 'name avatar')
    .populate('recipient', 'name avatar')
    .sort({ createdAt: 1 });

  // Mark all unread incoming messages as read
  await Message.updateMany(
    { sender: targetUserId, recipient: currentUserId, isRead: false },
    { isRead: true }
  );

  res.json({
    success: true,
    count: messages.length,
    messages,
  });
});

module.exports = {
  sendMessage,
  getConversations,
  getMessagesWithUser,
};
