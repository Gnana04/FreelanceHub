import React, { useState, useEffect, useRef } from 'react';
import { useSearchParams } from 'react-router-dom';
import { MessageSquare, Send, User, Search } from 'lucide-react';
import api from '../services/api';
import Spinner from '../components/common/Spinner';
import { useAuth } from '../context/AuthContext';

const MessagesPage = () => {
  const { user } = useAuth();
  const [searchParams] = useSearchParams();
  const initialUserId = searchParams.get('userId');

  const [conversations, setConversations] = useState([]);
  const [activeUser, setActiveUser] = useState(null);
  const [messages, setMessages] = useState([]);
  const [newMessage, setNewMessage] = useState('');
  const [loadingConversations, setLoadingConversations] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);

  const messagesEndRef = useRef(null);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const fetchConversations = async () => {
    try {
      const res = await api.get('/messages/conversations');
      if (res.data.success) {
        setConversations(res.data.conversations);

        // If target userId in query param, find or load that user
        if (initialUserId) {
          const existing = res.data.conversations.find(
            (c) => c.user?._id === initialUserId || c.user === initialUserId
          );
          if (existing) {
            setActiveUser(existing.user);
          } else {
            // Fetch target user info (freelancer or client)
            const freelancerRes = await api.get(`/freelancers/${initialUserId}`).catch(() => null);
            if (freelancerRes?.data?.freelancer?.user) {
              setActiveUser(freelancerRes.data.freelancer.user);
            } else {
              const clientRes = await api.get(`/clients/${initialUserId}`).catch(() => null);
              if (clientRes?.data?.client?.user) {
                setActiveUser(clientRes.data.client.user);
              }
            }
          }
        } else if (res.data.conversations.length > 0 && !activeUser) {
          setActiveUser(res.data.conversations[0].user);
        }
      }
    } catch (err) {
      console.error('Error fetching conversations:', err);
    } finally {
      setLoadingConversations(false);
    }
  };

  const fetchMessagesWithUser = async (targetId) => {
    if (!targetId) return;
    setLoadingMessages(true);
    try {
      const res = await api.get(`/messages/${targetId}`);
      if (res.data.success) {
        setMessages(res.data.messages);
      }
    } catch (err) {
      console.error('Error fetching messages:', err);
    } finally {
      setLoadingMessages(false);
      setTimeout(scrollToBottom, 100);
    }
  };

  useEffect(() => {
    fetchConversations();
  }, [initialUserId]);

  useEffect(() => {
    if (activeUser?._id) {
      fetchMessagesWithUser(activeUser._id);
      const interval = setInterval(() => fetchMessagesWithUser(activeUser._id), 6000);
      return () => clearInterval(interval);
    }
  }, [activeUser]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const handleSendMessage = async (e) => {
    e.preventDefault();
    if (!newMessage.trim() || !activeUser?._id) return;

    setSending(true);
    try {
      const res = await api.post('/messages', {
        recipientId: activeUser._id,
        content: newMessage.trim(),
      });

      if (res.data.success) {
        setMessages((prev) => [...prev, res.data.message]);
        setNewMessage('');
        fetchConversations();
      }
    } catch (err) {
      console.error('Failed to send message:', err);
    } finally {
      setSending(false);
    }
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <div className="bg-white rounded-3xl border border-slate-200 overflow-hidden shadow-xl grid grid-cols-1 md:grid-cols-3 h-[750px]">
        {/* Left Pane: Conversations List */}
        <div className="border-r border-slate-200 flex flex-col h-full bg-slate-50/50">
          <div className="p-4 border-b border-slate-200">
            <h2 className="text-base font-bold text-slate-900 flex items-center gap-2">
              <MessageSquare className="w-5 h-5 text-primary-600" /> Messages
            </h2>
          </div>

          <div className="flex-1 overflow-y-auto divide-y divide-slate-100">
            {loadingConversations ? (
              <Spinner size="md" />
            ) : conversations.length === 0 && !activeUser ? (
              <div className="p-8 text-center text-xs text-slate-400">
                No active conversations yet.
              </div>
            ) : (
              conversations.map((conv) => {
                const isSelected = activeUser?._id === conv.user?._id;
                return (
                  <button
                    key={conv.user?._id}
                    onClick={() => setActiveUser(conv.user)}
                    className={`w-full p-4 flex items-start gap-3 text-left transition ${
                      isSelected ? 'bg-indigo-50/70 border-r-4 border-primary-600' : 'hover:bg-slate-100'
                    }`}
                  >
                    <img
                      src={conv.user?.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=80&q=80'}
                      alt={conv.user?.name}
                      className="w-10 h-10 rounded-full object-cover shrink-0"
                    />
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between">
                        <p className="text-xs font-bold text-slate-900 truncate">{conv.user?.name}</p>
                        <span className="text-[10px] text-slate-400">
                          {conv.lastMessage?.createdAt &&
                            new Date(conv.lastMessage.createdAt).toLocaleTimeString([], {
                              hour: '2-digit',
                              minute: '2-digit',
                            })}
                        </span>
                      </div>
                      <p className="text-xs text-slate-500 truncate mt-0.5">
                        {conv.lastMessage?.content || 'Started conversation'}
                      </p>
                    </div>

                    {conv.unreadCount > 0 && (
                      <span className="w-5 h-5 rounded-full bg-primary-600 text-white text-[10px] font-bold flex items-center justify-center shrink-0">
                        {conv.unreadCount}
                      </span>
                    )}
                  </button>
                );
              })
            )}
          </div>
        </div>

        {/* Right Pane: Active Chat Window */}
        <div className="md:col-span-2 flex flex-col h-full bg-white">
          {activeUser ? (
            <>
              {/* Header */}
              <div className="p-4 border-b border-slate-200 flex items-center gap-3">
                <img
                  src={activeUser.avatar || 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?auto=format&fit=crop&w=100&q=80'}
                  alt={activeUser.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
                <div>
                  <h3 className="text-sm font-bold text-slate-900">{activeUser.name}</h3>
                  <p className="text-[11px] text-slate-400 capitalize">{activeUser.role}</p>
                </div>
              </div>

              {/* Messages Body */}
              <div className="flex-1 p-6 overflow-y-auto space-y-4 bg-slate-50/40">
                {loadingMessages ? (
                  <Spinner size="md" />
                ) : messages.length === 0 ? (
                  <div className="py-20 text-center text-xs text-slate-400">
                    No messages yet. Say hello to {activeUser.name}!
                  </div>
                ) : (
                  messages.map((msg) => {
                    const isMe = msg.sender?._id === user?._id || msg.sender === user?._id;
                    return (
                      <div
                        key={msg._id}
                        className={`flex flex-col ${isMe ? 'items-end' : 'items-start'}`}
                      >
                        <div
                          className={`max-w-md p-3.5 rounded-2xl text-xs leading-relaxed shadow-xs ${
                            isMe
                              ? 'bg-primary-600 text-white rounded-br-none'
                              : 'bg-white text-slate-800 border border-slate-200 rounded-bl-none'
                          }`}
                        >
                          {msg.content}
                        </div>
                        <span className="text-[10px] text-slate-400 mt-1 px-1">
                          {new Date(msg.createdAt).toLocaleTimeString([], {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      </div>
                    );
                  })
                )}
                <div ref={messagesEndRef} />
              </div>

              {/* Chat Input */}
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-200 flex items-center gap-2">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Message ${activeUser.name}...`}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
                />
                <button
                  type="submit"
                  disabled={sending || !newMessage.trim()}
                  className="p-2.5 rounded-xl bg-primary-600 text-white hover:bg-primary-700 disabled:opacity-50 transition"
                >
                  <Send className="w-5 h-5" />
                </button>
              </form>
            </>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center text-slate-400">
              <MessageSquare className="w-12 h-12 text-slate-300 mb-2" />
              <p className="text-sm font-semibold">Select a conversation</p>
              <p className="text-xs mt-1">Choose a user from the left pane to begin chatting.</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};

export default MessagesPage;
