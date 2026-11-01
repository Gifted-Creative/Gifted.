import React, { useState } from 'react';
import { useAdmin } from '../../context/AdminContext';
import { MessageCircle, X, Send, Sparkles } from 'lucide-react';
import { getWhatsAppUrl } from '../../lib/whatsapp';

export const FloatingWhatsApp: React.FC = () => {
  const { settings } = useAdmin();
  const [isOpen, setIsOpen] = useState(false);
  const [userQuery, setUserQuery] = useState('');

  const quickPrompts = [
    'I need help with UNILORIN Post-UTME screening',
    'I want to purchase solved Past Questions PDF',
    'Help me verify my O\'Level upload on JAMB CAPS',
    'I need admission advisory for my JAMB score',
  ];

  const handleSendWhatsApp = (textToSend?: string) => {
    const message = textToSend || userQuery || 'Hello Gifted Educational Consultants, I would like to inquire about admission screening and educational services.';
    const url = getWhatsAppUrl(settings.whatsappNumber || '08134625695', message);
    window.open(url, '_blank');
    setIsOpen(false);
    setUserQuery('');
  };

  return (
    <div 
      id="floating-whatsapp-widget" 
      className="fixed bottom-[calc(4.75rem+env(safe-area-inset-bottom,0px))] md:bottom-6 right-3 sm:right-6 z-40 flex flex-col items-end select-none pointer-events-auto"
    >
      {/* Popover Card */}
      {isOpen && (
        <div 
          id="whatsapp-chat-popup"
          className="mb-3 w-80 sm:w-96 max-w-[calc(100vw-1.5rem)] max-h-[calc(100dvh-7rem)] overflow-y-auto bg-white rounded-2xl shadow-2xl border border-slate-200 overflow-hidden animate-in fade-in slide-in-from-bottom-4 duration-200"
        >
          {/* Header */}
          <div className="bg-gradient-to-r from-emerald-600 to-teal-700 p-4 text-white sticky top-0 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-white/20 flex items-center justify-center text-white relative shrink-0">
                  <MessageCircle className="w-6 h-6" />
                  <span className="w-3 h-3 bg-emerald-400 border-2 border-emerald-700 rounded-full absolute bottom-0 right-0"></span>
                </div>
                <div>
                  <h4 className="font-bold text-sm leading-tight">Gifted Admission Desk</h4>
                  <p className="text-[11px] text-emerald-100 flex items-center gap-1 mt-0.5 font-medium">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-300 animate-ping"></span>
                    Hotline: {settings.whatsappNumber || '08134625695'}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setIsOpen(false)}
                className="text-white/80 hover:text-white p-1 rounded-lg hover:bg-white/10 cursor-pointer touch-manipulation active:scale-95"
                aria-label="Close WhatsApp chat popup"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* WhatsApp Channel Quick Invite Bar */}
          <a
            href={settings.whatsappChannelUrl || 'https://whatsapp.com/channel/0029VbBf2SP5a246eDe8XZ27'}
            target="_blank"
            rel="noopener noreferrer"
            className="px-4 py-2.5 bg-emerald-800 hover:bg-emerald-900 text-white flex items-center justify-between text-xs font-bold transition-colors border-b border-emerald-700"
          >
            <div className="flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              <span>Join Official WhatsApp Channel</span>
            </div>
            <span className="text-[10px] bg-emerald-500 text-slate-950 font-black px-2 py-0.5 rounded-full">
              JOIN
            </span>
          </a>

          {/* Chat Body */}
          <div className="p-4 bg-slate-50 text-slate-800 text-xs sm:text-sm space-y-3">
            <div className="bg-white p-3.5 rounded-xl rounded-tl-none shadow-sm border border-slate-200 text-slate-700 leading-relaxed">
              <p className="font-medium text-slate-900 mb-1 flex items-center gap-1">
                <Sparkles className="w-3.5 h-3.5 text-amber-500" />
                Hello Future Graduate! 🎓
              </p>
              <p>
                Have questions regarding your <strong>JAMB score, Post-UTME screening, O&apos;Level upload</strong>, or past questions? Send us a quick direct WhatsApp message now.
              </p>
            </div>

            {/* Consultant Typing Indicator */}
            <div className="flex items-center gap-2 pt-0.5 px-0.5">
              <div className="flex items-center gap-1 bg-white border border-slate-200 px-2.5 py-1.5 rounded-full shadow-xs">
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                <span className="w-1.5 h-1.5 bg-emerald-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
              </div>
              <span className="text-[11px] text-slate-500 font-medium flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 inline-block animate-pulse"></span>
                Consultant is online &amp; ready to reply
              </span>
            </div>

            {/* Quick Suggestions */}
            <div className="space-y-1.5 pt-1">
              <p className="text-[11px] font-semibold uppercase text-slate-400 tracking-wider">Quick Inquiries:</p>
              {quickPrompts.map((prompt, idx) => (
                <button
                  key={idx}
                  onClick={() => handleSendWhatsApp(prompt)}
                  className="w-full text-left text-xs bg-emerald-50 hover:bg-emerald-100 text-emerald-900 p-2 rounded-lg border border-emerald-200 transition-colors flex items-center justify-between cursor-pointer touch-manipulation active:scale-[0.98]"
                >
                  <span className="truncate">{prompt}</span>
                  <Send className="w-3 h-3 text-emerald-600 shrink-0 ml-1" />
                </button>
              ))}
            </div>

            {/* Custom Input */}
            <div className="pt-2">
              <div className="flex items-center gap-2 bg-white rounded-xl border border-slate-300 p-1.5 focus-within:border-emerald-500 focus-within:ring-1 focus-within:ring-emerald-500">
                <input
                  type="text"
                  placeholder="Type your inquiry here..."
                  value={userQuery}
                  onChange={(e) => setUserQuery(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter') handleSendWhatsApp();
                  }}
                  className="flex-1 px-2 py-1 text-xs text-slate-900 bg-transparent focus:outline-none"
                />
                <button
                  onClick={() => handleSendWhatsApp()}
                  className="bg-emerald-600 hover:bg-emerald-700 text-white p-2 rounded-lg transition-colors flex items-center justify-center shrink-0 cursor-pointer active:scale-95"
                  aria-label="Send WhatsApp message"
                >
                  <Send className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Trigger Button: Round on mobile, pill on sm+ */}
      <button
        id="btn-open-floating-whatsapp"
        onClick={() => setIsOpen(!isOpen)}
        className="group relative flex items-center justify-center gap-2 bg-emerald-600 hover:bg-emerald-500 active:bg-emerald-700 text-white p-3.5 sm:px-4 sm:py-3 rounded-full shadow-lg shadow-emerald-600/30 transition-all duration-200 transform hover:scale-105 active:scale-95 cursor-pointer touch-manipulation"
        aria-label="Chat with educational consultants on WhatsApp"
        title="Chat with Gifted Admission Desk on WhatsApp"
      >
        <span className="relative flex h-2.5 w-2.5">
          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-300 opacity-75"></span>
          <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-white"></span>
        </span>
        <MessageCircle className="w-5 h-5 fill-current shrink-0" />
        <span className="font-bold text-xs sm:text-sm hidden sm:inline whitespace-nowrap">
          Chat Admission Desk
        </span>
      </button>
    </div>
  );
};
