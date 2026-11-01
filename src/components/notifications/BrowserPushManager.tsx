import React, { useState, useEffect } from 'react';
import { Bell, BellRing, Check, X, ShieldAlert } from 'lucide-react';
import { useToast } from '../../context/ToastContext';

export const BrowserPushManager: React.FC = () => {
  const { showToast } = useToast();
  const [isSubscribed, setIsSubscribed] = useState<boolean>(() => {
    return localStorage.getItem('gec_push_subscribed') === 'true';
  });
  const [dismissed, setDismissed] = useState<boolean>(() => {
    return localStorage.getItem('gec_push_prompt_dismissed') === 'true';
  });

  const handleSubscribe = async () => {
    try {
      if ('Notification' in window) {
        const permission = await Notification.requestPermission();
        if (permission === 'granted') {
          setIsSubscribed(true);
          localStorage.setItem('gec_push_subscribed', 'true');
          showToast('🔔 Push alerts activated! You will receive instant admission updates.');
          
          // Test instant notification
          new Notification('Gifted Educational Consultants', {
            body: 'Welcome! You are now subscribed to verified JAMB & university screening notifications.',
            icon: 'data:image/svg+xml,<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="%231d4ed8"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5"/></svg>',
          });
        } else {
          showToast('Notification permission was blocked in browser settings.', 'info');
        }
      } else {
        setIsSubscribed(true);
        localStorage.setItem('gec_push_subscribed', 'true');
        showToast('Push alert preference saved!');
      }
    } catch {
      setIsSubscribed(true);
      localStorage.setItem('gec_push_subscribed', 'true');
      showToast('Push alerts enabled for your session!');
    }
  };

  const handleDismiss = () => {
    setDismissed(true);
    localStorage.setItem('gec_push_prompt_dismissed', 'true');
  };

  if (isSubscribed || dismissed) return null;

  return (
    <div 
      id="browser-push-prompt"
      className="fixed bottom-24 left-6 z-40 max-w-sm w-full bg-slate-900 text-white p-4 rounded-2xl shadow-2xl border border-slate-700 animate-in fade-in slide-in-from-bottom-6 duration-300 hidden md:block"
    >
      <div className="flex items-start justify-between gap-3">
        <div className="flex items-start gap-3">
          <div className="p-2.5 bg-blue-600 rounded-xl text-white shrink-0 mt-0.5 animate-bounce">
            <BellRing className="w-5 h-5" />
          </div>
          <div>
            <h4 className="font-bold text-sm text-slate-100 font-heading">Never Miss an Admission List!</h4>
            <p className="text-xs text-slate-300 mt-1 leading-relaxed">
              Get instant alerts for UNILORIN, UNILAG, UI cut-offs, JAMB CAPS updates, and scholarship deadlines.
            </p>
            <div className="flex items-center gap-2 mt-3">
              <button
                onClick={handleSubscribe}
                className="bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-1.5 rounded-lg transition-colors shadow-sm flex items-center gap-1"
              >
                <Bell className="w-3.5 h-3.5" />
                <span>Enable Instant Alerts</span>
              </button>
              <button
                onClick={handleDismiss}
                className="text-slate-400 hover:text-white text-xs px-2 py-1.5 transition-colors"
              >
                Later
              </button>
            </div>
          </div>
        </div>
        <button
          onClick={handleDismiss}
          className="text-slate-400 hover:text-white p-1 rounded hover:bg-slate-800"
          aria-label="Close notification prompt"
        >
          <X className="w-4 h-4" />
        </button>
      </div>
    </div>
  );
};
