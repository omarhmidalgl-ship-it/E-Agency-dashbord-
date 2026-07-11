import React, { useState, useEffect, useRef } from 'react';
import { Send, Search, MessageSquare, Circle } from 'lucide-react';
import { supabase } from '../lib/supabase';
import type { User, CreatorProfile } from '../db/mockData';

interface Message {
  id: string;
  sender_id: string;
  receiver_id: string;
  text: string;
  read: boolean;
  created_at: string;
}

interface MessagingViewProps {
  currentUser: User;
  users: User[];
  creators: CreatorProfile[];
}

export const MessagingView: React.FC<MessagingViewProps> = ({ currentUser, users, creators }) => {
  const [selectedUser, setSelectedUser] = useState<User | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [search, setSearch] = useState('');
  const [unreadCounts, setUnreadCounts] = useState<Record<string, number>>({});
  const [loading, setLoading] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  // Convert creators to User shape so we can show them in contacts
  const creatorUsers: User[] = creators.map((c) => ({
    id: c.userId,
    username: c.username,
    name: c.name,
    email: c.email,
    role: 'creator' as const,
    avatar: c.avatarUrl || `https://ui-avatars.com/api/?name=${encodeURIComponent(c.name)}&background=f43f5e&color=fff&size=150`,
  }));

  // All contacts = staff + creators, excluding current user
  const allContacts: User[] = [...users, ...creatorUsers].filter(
    (u) => u.id !== currentUser.id
  );
  const filteredContacts = allContacts.filter((u) =>
    u.name.toLowerCase().includes(search.toLowerCase()) ||
    u.username.toLowerCase().includes(search.toLowerCase())
  );

  // Fetch unread counts for all contacts
  useEffect(() => {
    const fetchUnread = async () => {
      const { data } = await supabase
        .from('messages')
        .select('sender_id')
        .eq('receiver_id', currentUser.id)
        .eq('read', false);
      if (data) {
        const counts: Record<string, number> = {};
        data.forEach((m) => {
          counts[m.sender_id] = (counts[m.sender_id] || 0) + 1;
        });
        setUnreadCounts(counts);
      }
    };
    fetchUnread();
  }, [currentUser.id, messages]);

  // Fetch messages for selected conversation
  useEffect(() => {
    if (!selectedUser) return;
    setLoading(true);

    const fetchMessages = async () => {
      const { data } = await supabase
        .from('messages')
        .select('*')
        .or(
          `and(sender_id.eq.${currentUser.id},receiver_id.eq.${selectedUser.id}),` +
          `and(sender_id.eq.${selectedUser.id},receiver_id.eq.${currentUser.id})`
        )
        .order('created_at', { ascending: true });
      if (data) setMessages(data);
      setLoading(false);

      // Mark received messages as read
      await supabase
        .from('messages')
        .update({ read: true })
        .eq('sender_id', selectedUser.id)
        .eq('receiver_id', currentUser.id)
        .eq('read', false);
    };

    fetchMessages();

    // Real-time subscription
    const channel = supabase
      .channel(`messages-${currentUser.id}-${selectedUser.id}`)
      .on('postgres_changes', {
        event: 'INSERT',
        schema: 'public',
        table: 'messages',
      }, (payload) => {
        const msg = payload.new as Message;
        const isRelevant =
          (msg.sender_id === currentUser.id && msg.receiver_id === selectedUser.id) ||
          (msg.sender_id === selectedUser.id && msg.receiver_id === currentUser.id);
        if (isRelevant) {
          setMessages((prev) => [...prev, msg]);
          // Mark as read immediately if received
          if (msg.receiver_id === currentUser.id) {
            supabase
              .from('messages')
              .update({ read: true })
              .eq('id', msg.id);
          }
        }
      })
      .subscribe();

    return () => { supabase.removeChannel(channel); };
  }, [selectedUser, currentUser.id]);

  // Auto-scroll to bottom
  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim() || !selectedUser) return;

    const text = newMessage.trim();
    setNewMessage('');

    await supabase.from('messages').insert({
      sender_id: currentUser.id,
      receiver_id: selectedUser.id,
      text,
      read: false,
    });
  };

  const getRoleBadgeColor = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'bg-violet-500/20 text-violet-300 border-violet-500/30';
      case 'operator': return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
      case 'marketing': return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
      case 'creator': return 'bg-rose-500/20 text-rose-300 border-rose-500/30';
      default: return 'bg-slate-500/20 text-slate-300 border-slate-500/30';
    }
  };

  const getRoleLabel = (role: User['role']) => {
    switch (role) {
      case 'admin': return 'Admin';
      case 'operator': return 'Operator';
      case 'marketing': return 'Recruiter';
      case 'creator': return 'Creator';
      default: return role;
    }
  };

  const formatTime = (iso: string) => {
    const d = new Date(iso);
    return d.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (iso: string) => {
    const d = new Date(iso);
    const today = new Date();
    if (d.toDateString() === today.toDateString()) return 'Today';
    const yesterday = new Date(today);
    yesterday.setDate(yesterday.getDate() - 1);
    if (d.toDateString() === yesterday.toDateString()) return 'Yesterday';
    return d.toLocaleDateString();
  };

  // Group messages by date
  const groupedMessages: { date: string; msgs: Message[] }[] = [];
  messages.forEach((msg) => {
    const date = formatDate(msg.created_at);
    const last = groupedMessages[groupedMessages.length - 1];
    if (last && last.date === date) {
      last.msgs.push(msg);
    } else {
      groupedMessages.push({ date, msgs: [msg] });
    }
  });

  return (
    <div className="flex h-[calc(100vh-140px)] glass-panel rounded-2xl overflow-hidden border border-slate-800 animate-fade-in">

      {/* ── Left: Contacts List ── */}
      <div className="w-72 flex-shrink-0 border-r border-slate-800 flex flex-col">
        <div className="p-4 border-b border-slate-800">
          <h2 className="text-sm font-bold text-white mb-3 flex items-center space-x-2">
            <MessageSquare className="w-4 h-4 text-violet-400" />
            <span>Messages</span>
          </h2>
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-slate-500" />
            <input
              type="text"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search people..."
              className="w-full bg-slate-950 border border-slate-800 rounded-lg py-2 pl-9 pr-3 text-xs text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500"
            />
          </div>
        </div>

        <div className="flex-1 overflow-y-auto divide-y divide-slate-800/40">
          {filteredContacts.length === 0 && (
            <div className="p-6 text-center text-xs text-slate-500">No contacts found</div>
          )}
          {filteredContacts.map((user) => {
            const unread = unreadCounts[user.id] || 0;
            const isSelected = selectedUser?.id === user.id;
            return (
              <button
                key={user.id}
                onClick={() => setSelectedUser(user)}
                className={`w-full flex items-center space-x-3 px-4 py-3.5 hover:bg-slate-900/40 transition-all text-left cursor-pointer ${
                  isSelected ? 'bg-violet-950/20 border-r-2 border-violet-500' : ''
                }`}
              >
                <div className="relative flex-shrink-0">
                  <img src={user.avatar} alt={user.name} className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                  <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0b0f19]" />
                </div>
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between">
                    <p className="text-sm font-semibold text-slate-200 truncate">{user.name}</p>
                    {unread > 0 && (
                      <span className="w-5 h-5 bg-violet-600 text-white text-[9px] font-bold rounded-full flex items-center justify-center flex-shrink-0">
                        {unread}
                      </span>
                    )}
                  </div>
                  <span className={`text-[9px] px-1.5 py-0.5 rounded border font-bold ${getRoleBadgeColor(user.role)}`}>
                    {getRoleLabel(user.role)}
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </div>

      {/* ── Right: Chat Window ── */}
      <div className="flex-1 flex flex-col min-w-0">
        {selectedUser ? (
          <>
            {/* Chat Header */}
            <div className="px-6 py-4 border-b border-slate-800 flex items-center space-x-3 flex-shrink-0">
              <div className="relative">
                <img src={selectedUser.avatar} alt={selectedUser.name} className="w-9 h-9 rounded-full object-cover border border-slate-700" />
                <span className="absolute bottom-0 right-0 w-2.5 h-2.5 bg-emerald-400 rounded-full border-2 border-[#0b0f19]" />
              </div>
              <div>
                <p className="text-sm font-bold text-white">{selectedUser.name}</p>
                <p className="text-xs text-slate-400">@{selectedUser.username} · {getRoleLabel(selectedUser.role)}</p>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto px-6 py-4 space-y-6">
              {loading && (
                <div className="text-center text-xs text-slate-500 py-8">Loading messages...</div>
              )}
              {!loading && messages.length === 0 && (
                <div className="flex flex-col items-center justify-center h-full space-y-3 text-center">
                  <MessageSquare className="w-10 h-10 text-slate-700" />
                  <p className="text-sm text-white font-semibold">Start a conversation</p>
                  <p className="text-xs text-slate-500">Send a message to {selectedUser.name}</p>
                </div>
              )}
              {groupedMessages.map(({ date, msgs }) => (
                <div key={date} className="space-y-3">
                  <div className="flex items-center space-x-3">
                    <div className="flex-1 h-px bg-slate-800" />
                    <span className="text-[10px] text-slate-500 font-semibold">{date}</span>
                    <div className="flex-1 h-px bg-slate-800" />
                  </div>
                  {msgs.map((msg) => {
                    const isMine = msg.sender_id === currentUser.id;
                    return (
                      <div key={msg.id} className={`flex items-end space-x-2 ${isMine ? 'justify-end' : 'justify-start'}`}>
                        {!isMine && (
                          <img src={selectedUser.avatar} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0 mb-1" />
                        )}
                        <div className={`max-w-xs lg:max-w-md space-y-1 ${isMine ? 'items-end' : 'items-start'} flex flex-col`}>
                          <div className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                            isMine
                              ? 'bg-violet-600 text-white rounded-br-sm'
                              : 'bg-slate-800 text-slate-200 rounded-bl-sm'
                          }`}>
                            {msg.text}
                          </div>
                          <div className="flex items-center space-x-1">
                            <span className="text-[10px] text-slate-500">{formatTime(msg.created_at)}</span>
                            {isMine && (
                              <Circle className={`w-2.5 h-2.5 ${msg.read ? 'text-violet-400 fill-violet-400' : 'text-slate-600'}`} />
                            )}
                          </div>
                        </div>
                        {isMine && (
                          <img src={currentUser.avatar} alt="" className="w-6 h-6 rounded-full object-cover flex-shrink-0 mb-1" />
                        )}
                      </div>
                    );
                  })}
                </div>
              ))}
              <div ref={bottomRef} />
            </div>

            {/* Message Input */}
            <div className="px-6 py-4 border-t border-slate-800 flex-shrink-0">
              <form onSubmit={handleSend} className="flex items-center space-x-3">
                <input
                  type="text"
                  value={newMessage}
                  onChange={(e) => setNewMessage(e.target.value)}
                  placeholder={`Message ${selectedUser.name}...`}
                  className="flex-1 bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-sm text-slate-200 placeholder-slate-500 focus:outline-none focus:border-violet-500 focus:ring-1 focus:ring-violet-500/30 transition-all"
                />
                <button
                  type="submit"
                  disabled={!newMessage.trim()}
                  className="p-2.5 bg-violet-600 hover:bg-violet-700 disabled:opacity-40 disabled:cursor-not-allowed text-white rounded-xl transition-all cursor-pointer flex-shrink-0"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center space-y-4 text-center p-8">
            <div className="w-16 h-16 rounded-2xl bg-violet-500/10 border border-violet-500/20 flex items-center justify-center">
              <MessageSquare className="w-8 h-8 text-violet-400" />
            </div>
            <div>
              <h3 className="text-white font-bold text-base">Your Messages</h3>
              <p className="text-slate-400 text-xs mt-1 max-w-xs">
                Select a person from the left to start a conversation. All messages are end-to-end stored securely.
              </p>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
