import React, { useState, useEffect, useRef, useCallback } from 'react';
import { useAuth } from '../context/AuthContext';
import { messageAPI, connectionAPI } from '../services/api';
import {
  MessageCircle,
  Send,
  Loader2,
  Search,
  Clock,
  User,
  Inbox,
  ChevronLeft,
  Circle
} from 'lucide-react';

// ── Helpers ───────────────────────────────────────────────────────────────────
function timeAgo(iso) {
  if (!iso) return '';
  const diff = Date.now() - new Date(iso).getTime();
  const mins = Math.floor(diff / 60000);
  if (mins < 1) return 'Vừa xong';
  if (mins < 60) return `${mins} phút trước`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs} giờ trước`;
  return new Date(iso).toLocaleDateString('vi-VN', { day: '2-digit', month: '2-digit' });
}

function formatTime(iso) {
  if (!iso) return '';
  return new Date(iso).toLocaleTimeString('vi-VN', { hour: '2-digit', minute: '2-digit' });
}

// ── Message Bubble ─────────────────────────────────────────────────────────────
function MessageBubble({ msg, isMine }) {
  return (
    <div className={`flex items-end gap-2 ${isMine ? 'flex-row-reverse' : 'flex-row'} mb-3`}>
      {/* Avatar */}
      <div
        className={`w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm ${
          isMine
            ? 'bg-gradient-to-tr from-indigo-500 to-indigo-700'
            : 'bg-gradient-to-tr from-slate-400 to-slate-600'
        }`}
      >
        {(msg.sender?.email || 'U').charAt(0).toUpperCase()}
      </div>

      {/* Bubble */}
      <div className={`max-w-[72%] group relative`}>
        <div
          className={`px-4 py-2.5 rounded-2xl text-sm leading-relaxed shadow-sm ${
            isMine
              ? 'bg-indigo-600 text-white rounded-br-sm'
              : 'bg-white text-slate-800 border border-slate-100 rounded-bl-sm'
          }`}
        >
          {msg.content}
        </div>
        <p className={`text-[10px] text-slate-400 mt-1 ${isMine ? 'text-right pr-1' : 'pl-1'}`}>
          {formatTime(msg.created_at)}
        </p>
      </div>
    </div>
  );
}

// ── Contact Item (left sidebar) ────────────────────────────────────────────────
function ContactItem({ contact, isActive, lastMsg, onClick }) {
  const label = contact.email?.split('@')[0] || 'User';
  const role = contact.role;

  return (
    <button
      onClick={onClick}
      className={`w-full flex items-center gap-3 px-4 py-3.5 text-left transition-all cursor-pointer border-b border-slate-50 ${
        isActive
          ? 'bg-indigo-50 border-l-2 border-l-indigo-500'
          : 'hover:bg-slate-50 border-l-2 border-l-transparent'
      }`}
    >
      {/* Avatar */}
      <div className={`w-10 h-10 rounded-full flex items-center justify-center text-sm font-bold text-white shrink-0 shadow-sm ${
        role === 'MENTOR'
          ? 'bg-gradient-to-tr from-amber-500 to-orange-500'
          : 'bg-gradient-to-tr from-emerald-500 to-teal-500'
      }`}>
        {label.charAt(0).toUpperCase()}
      </div>

      <div className="flex-1 min-w-0">
        <div className="flex items-center justify-between gap-2">
          <p className={`text-sm font-semibold truncate ${isActive ? 'text-indigo-700' : 'text-slate-800'}`}>
            {label}
          </p>
          {lastMsg?.created_at && (
            <p className="text-[10px] text-slate-400 shrink-0">{timeAgo(lastMsg.created_at)}</p>
          )}
        </div>
        <div className="flex items-center gap-1.5 mt-0.5">
          <span className={`text-[10px] px-1.5 py-0.5 rounded-full font-semibold ${
            role === 'MENTOR'
              ? 'bg-amber-50 text-amber-600'
              : 'bg-emerald-50 text-emerald-600'
          }`}>
            {role === 'MENTOR' ? 'Mentor' : 'Mentee'}
          </span>
          {lastMsg?.content ? (
            <p className="text-xs text-slate-400 truncate">{lastMsg.content}</p>
          ) : (
            <p className="text-xs text-slate-300 italic">Chưa có tin nhắn</p>
          )}
        </div>
      </div>
    </button>
  );
}

// ── Main Chat Page ─────────────────────────────────────────────────────────────
export default function ChatPage() {
  const { user } = useAuth();
  const [contacts, setContacts] = useState([]);
  const [selectedContact, setSelectedContact] = useState(null);
  const [messages, setMessages] = useState([]);
  const [lastMessages, setLastMessages] = useState({});
  const [input, setInput] = useState('');
  const [loadingContacts, setLoadingContacts] = useState(true);
  const [loadingMessages, setLoadingMessages] = useState(false);
  const [sending, setSending] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [mobileShowChat, setMobileShowChat] = useState(false);

  const messagesEndRef = useRef(null);
  const inputRef = useRef(null);
  const pollRef = useRef(null);

  // ── Load contacts from accepted connections ────────────────────────────────
  const fetchContacts = useCallback(async () => {
    try {
      const res = await connectionAPI.getMyRequests();
      const accepted = (res.data || []).filter(c => c.status === 'ACCEPTED');

      // Extract the "other" person from each connection
      const contactList = accepted.map(conn => {
        // If current user is MENTEE, the contact is mentor; if MENTOR, contact is mentee
        const person = user.role === 'MENTOR' ? conn.mentee : conn.mentor;
        return {
          id: person.id,
          email: person.email,
          role: user.role === 'MENTOR' ? 'MENTEE' : 'MENTOR',
          connectionId: conn.id
        };
      }).filter(c => c.id !== user.id);

      // De-duplicate by contact id
      const seen = new Set();
      const unique = contactList.filter(c => {
        if (seen.has(c.id)) return false;
        seen.add(c.id);
        return true;
      });

      setContacts(unique);
      setLoadingContacts(false);
    } catch {
      setContacts([]);
      setLoadingContacts(false);
    }
  }, [user.id, user.role]);

  useEffect(() => { fetchContacts(); }, [fetchContacts]);

  // ── Load messages for selected contact ────────────────────────────────────
  const fetchMessages = useCallback(async (contactId, silent = false) => {
    if (!contactId) return;
    if (!silent) setLoadingMessages(true);
    try {
      const res = await messageAPI.getHistory(contactId);
      const msgs = res.data || [];
      setMessages(msgs);

      // Update last message cache
      if (msgs.length > 0) {
        setLastMessages(prev => ({ ...prev, [contactId]: msgs[msgs.length - 1] }));
      }
    } catch {
      if (!silent) setMessages([]);
    } finally {
      if (!silent) setLoadingMessages(false);
    }
  }, []);

  useEffect(() => {
    if (selectedContact) {
      fetchMessages(selectedContact.id);
      inputRef.current?.focus();

      // Polling every 3 seconds
      clearInterval(pollRef.current);
      pollRef.current = setInterval(() => {
        fetchMessages(selectedContact.id, true);
      }, 3000);
    }
    return () => clearInterval(pollRef.current);
  }, [selectedContact, fetchMessages]);

  // ── Auto-scroll ────────────────────────────────────────────────────────────
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  // ── Send message ──────────────────────────────────────────────────────────
  async function handleSend(e) {
    e?.preventDefault();
    if (!input.trim() || !selectedContact || sending) return;

    const content = input.trim();
    setInput('');
    setSending(true);

    // Optimistic update
    const optimisticMsg = {
      id: `opt_${Date.now()}`,
      sender_id: user.id,
      receiver_id: selectedContact.id,
      content,
      created_at: new Date().toISOString(),
      sender: { id: user.id, email: user.email, role: user.role },
      receiver: selectedContact
    };
    setMessages(prev => [...prev, optimisticMsg]);

    try {
      await messageAPI.send({ receiver_id: selectedContact.id, content });
      // Fetch real data to replace optimistic message
      await fetchMessages(selectedContact.id, true);
    } catch {
      // Remove optimistic message on failure
      setMessages(prev => prev.filter(m => m.id !== optimisticMsg.id));
    } finally {
      setSending(false);
    }
  }

  function handleKeyDown(e) {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  }

  function selectContact(contact) {
    setSelectedContact(contact);
    setMessages([]);
    setMobileShowChat(true);
  }

  const filteredContacts = contacts.filter(c =>
    c.email?.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Page Title — visible on larger screens */}
      <div className="mb-5 flex items-center gap-2">
        <MessageCircle className="w-6 h-6 text-indigo-600" />
        <h1 className="text-xl font-extrabold text-slate-900">Tin nhắn</h1>
        {contacts.length > 0 && (
          <span className="ml-1.5 text-xs px-2 py-0.5 rounded-full bg-indigo-100 text-indigo-700 font-bold">
            {contacts.length}
          </span>
        )}
      </div>

      {/* 2-column chat layout */}
      <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden flex"
           style={{ height: 'calc(100vh - 240px)', minHeight: '480px' }}>

        {/* ── Left: Contact List ──────────────────────────────────────────── */}
        <div className={`${mobileShowChat ? 'hidden' : 'flex'} md:flex w-full md:w-80 lg:w-96 flex-col border-r border-slate-100 shrink-0`}>
          {/* Search */}
          <div className="p-3 border-b border-slate-100">
            <div className="relative">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-300" />
              <input
                type="text"
                value={searchQuery}
                onChange={e => setSearchQuery(e.target.value)}
                placeholder="Tìm cuộc trò chuyện..."
                className="w-full pl-9 pr-3 py-2 text-sm bg-slate-50 border border-slate-100 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-200 focus:bg-white transition-all placeholder-slate-300 text-slate-700"
              />
            </div>
          </div>

          {/* Contact list */}
          <div className="flex-1 overflow-y-auto">
            {loadingContacts ? (
              <div className="flex items-center justify-center h-32">
                <Loader2 className="w-5 h-5 animate-spin text-indigo-400" />
              </div>
            ) : filteredContacts.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full py-10 text-slate-400 px-4 text-center">
                <Inbox className="w-12 h-12 mb-3 text-slate-200" />
                {contacts.length === 0 ? (
                  <>
                    <p className="font-semibold text-slate-500 text-sm">Chưa có cuộc trò chuyện</p>
                    <p className="text-xs mt-1">Kết nối với Mentor/Mentee để bắt đầu nhắn tin.</p>
                  </>
                ) : (
                  <p className="text-sm text-slate-500">Không tìm thấy kết quả.</p>
                )}
              </div>
            ) : (
              filteredContacts.map(contact => (
                <ContactItem
                  key={contact.id}
                  contact={contact}
                  isActive={selectedContact?.id === contact.id}
                  lastMsg={lastMessages[contact.id]}
                  onClick={() => selectContact(contact)}
                />
              ))
            )}
          </div>
        </div>

        {/* ── Right: Chat Window ───────────────────────────────────────────── */}
        <div className={`${!mobileShowChat ? 'hidden' : 'flex'} md:flex flex-1 flex-col min-w-0`}>
          {selectedContact ? (
            <>
              {/* Chat header */}
              <div className="px-5 py-3.5 border-b border-slate-100 bg-slate-50/60 flex items-center gap-3">
                {/* Back button on mobile */}
                <button
                  onClick={() => setMobileShowChat(false)}
                  className="md:hidden p-1.5 rounded-lg hover:bg-slate-100 cursor-pointer text-slate-500 transition-colors"
                >
                  <ChevronLeft className="w-5 h-5" />
                </button>

                <div className={`w-9 h-9 rounded-full flex items-center justify-center text-xs font-bold text-white shrink-0 shadow-sm ${
                  selectedContact.role === 'MENTOR'
                    ? 'bg-gradient-to-tr from-amber-500 to-orange-500'
                    : 'bg-gradient-to-tr from-emerald-500 to-teal-500'
                }`}>
                  {(selectedContact.email || 'U').charAt(0).toUpperCase()}
                </div>

                <div>
                  <p className="font-bold text-sm text-slate-800">
                    {selectedContact.email?.split('@')[0]}
                  </p>
                  <div className="flex items-center gap-1.5">
                    <Circle className="w-2 h-2 fill-emerald-400 text-emerald-400" />
                    <p className="text-xs text-slate-500">
                      {selectedContact.role === 'MENTOR' ? 'Mentor (Cố vấn)' : 'Mentee (Sinh viên)'}
                    </p>
                  </div>
                </div>
              </div>

              {/* Messages area */}
              <div className="flex-1 overflow-y-auto px-5 py-4 space-y-1 bg-slate-50/30">
                {loadingMessages ? (
                  <div className="flex items-center justify-center h-full">
                    <Loader2 className="w-6 h-6 animate-spin text-indigo-400" />
                  </div>
                ) : messages.length === 0 ? (
                  <div className="flex flex-col items-center justify-center h-full text-slate-400 pb-10">
                    <MessageCircle className="w-12 h-12 mb-3 text-slate-200" />
                    <p className="font-semibold text-slate-500 text-sm">Bắt đầu cuộc trò chuyện</p>
                    <p className="text-xs mt-1 text-slate-400">Gửi tin nhắn đầu tiên cho {selectedContact.email?.split('@')[0]}!</p>
                  </div>
                ) : (
                  <>
                    {messages.map((msg, i) => {
                      const isMine = msg.sender_id === user.id || msg.sender?.id === user.id;
                      const prevMsg = messages[i - 1];
                      const showDateDivider = !prevMsg ||
                        new Date(msg.created_at).toDateString() !== new Date(prevMsg?.created_at).toDateString();

                      return (
                        <React.Fragment key={msg.id}>
                          {showDateDivider && (
                            <div className="flex items-center gap-3 my-4">
                              <div className="flex-1 h-px bg-slate-200" />
                              <span className="text-[11px] text-slate-400 font-medium px-2">
                                {new Date(msg.created_at).toLocaleDateString('vi-VN', {
                                  weekday: 'short', day: '2-digit', month: '2-digit'
                                })}
                              </span>
                              <div className="flex-1 h-px bg-slate-200" />
                            </div>
                          )}
                          <MessageBubble msg={msg} isMine={isMine} />
                        </React.Fragment>
                      );
                    })}
                    <div ref={messagesEndRef} />
                  </>
                )}
              </div>

              {/* Input area */}
              <div className="px-4 py-3 border-t border-slate-100 bg-white">
                <form onSubmit={handleSend} className="flex items-end gap-2">
                  <textarea
                    ref={inputRef}
                    value={input}
                    onChange={e => setInput(e.target.value)}
                    onKeyDown={handleKeyDown}
                    placeholder="Nhập tin nhắn... (Enter để gửi)"
                    rows={1}
                    className="flex-1 resize-none text-sm border border-slate-200 rounded-xl px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-indigo-300 focus:border-indigo-400 placeholder-slate-300 text-slate-800 max-h-28 overflow-y-auto bg-slate-50 focus:bg-white transition-all"
                    style={{ lineHeight: '1.5' }}
                  />
                  <button
                    type="submit"
                    disabled={!input.trim() || sending}
                    className="w-10 h-10 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white flex items-center justify-center transition-all shadow-md shadow-indigo-200 cursor-pointer disabled:opacity-50 shrink-0"
                    aria-label="Gửi tin nhắn"
                  >
                    {sending ? (
                      <Loader2 className="w-4 h-4 animate-spin" />
                    ) : (
                      <Send className="w-4 h-4" />
                    )}
                  </button>
                </form>
              </div>
            </>
          ) : (
            /* No conversation selected */
            <div className="flex-1 flex flex-col items-center justify-center text-slate-400 bg-slate-50/30">
              <div className="w-20 h-20 rounded-2xl bg-indigo-50 flex items-center justify-center mb-4 shadow-sm">
                <MessageCircle className="w-10 h-10 text-indigo-300" />
              </div>
              <p className="font-bold text-slate-600 text-base">Chọn một cuộc trò chuyện</p>
              <p className="text-sm mt-1 text-slate-400">
                {contacts.length > 0
                  ? 'Chọn người từ danh sách bên trái để bắt đầu nhắn tin'
                  : 'Kết nối với Mentor/Mentee để bắt đầu'}
              </p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
