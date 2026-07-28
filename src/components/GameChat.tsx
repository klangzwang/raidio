import { useState, useEffect, useRef, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { listen } from '@tauri-apps/api/event';
import { OWAudioUtils } from '../lib/utils';
import { getCurrentWindow } from '@tauri-apps/api/window';
import { invoke } from '@tauri-apps/api/core';
import { useResolutionScale } from '../hooks/useResolutionScale';

import {
  type RaidioChatMessage,
  type RaidioUser,
  fetchChatMessages,
  subscribeToChatMessages,
  sendChatMessage,
  getCurrentSession,
  onAuthStateChange,
} from '../lib/supabase';

// Cooldown für nicht eingeloggte Gäste in Millisekunden (3 Minuten)
const GUEST_COOLDOWN_MS = 3 * 60 * 1000;
const GUEST_COOLDOWN_KEY = 'raidio_guest_chat_cooldown';

function getGuestCooldownRemaining(): number {
  const stored = localStorage.getItem(GUEST_COOLDOWN_KEY);
  if (!stored) return 0;
  const elapsed = Date.now() - parseInt(stored, 10);
  return Math.max(0, GUEST_COOLDOWN_MS - elapsed);
}

function setGuestCooldown() {
  localStorage.setItem(GUEST_COOLDOWN_KEY, String(Date.now()));
}

function formatCountdown(ms: number): string {
  const totalSeconds = Math.ceil(ms / 1000);
  const m = Math.floor(totalSeconds / 60);
  const s = totalSeconds % 60;
  return m > 0 ? `${m}:${s.toString().padStart(2, '0')}` : `${s}s`;
}

export interface GameChatProps {
  maxMessages?: number;
  inactivityTimeoutMs?: number;
  initialMessages?: RaidioChatMessage[];
  isInputVisible?: boolean;
  onClose?: any;
}

export function GameChat({ maxMessages = 5, inactivityTimeoutMs = 30000, isInputVisible = false, onClose }: GameChatProps) {

  const [messages, setMessages] = useState<RaidioChatMessage[]>([]);
  const [inputValue, setInputValue] = useState('');
  // const [isInputVisible, setIsInputVisible] = useState(false);
  const [areMessagesVisible, setAreMessagesVisible] = useState(true);
  const scale = useResolutionScale(1920);

  // Auth state
  const [user, setUser] = useState<RaidioUser | null>(null);

  // Guest cooldown countdown (ms remaining, 0 = ready)
  const [cooldownMs, setCooldownMs] = useState<number>(0);
  const cooldownIntervalRef = useRef<ReturnType<typeof setInterval> | null>(null);

  const inputRef = useRef<HTMLInputElement>(null);
  const visibilityTimeoutRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  // Ref um Stale Closures im Tauri-Listener zu verhindern
  const isInputVisibleRef = useRef(isInputVisible);
  useEffect(() => {
    isInputVisibleRef.current = isInputVisible;
  }, [isInputVisible]);

  // Auth: Session wiederherstellen + reaktiv halten
  useEffect(() => {
    getCurrentSession().then((s) => {
      if (s?.user) setUser({ id: s.user.id, email: s.user.email });
    });
    return onAuthStateChange((_event, u) => setUser(u));
  }, []);

  // Cooldown-Ticker: nur aktiv wenn kein User eingeloggt
  const startCooldownTicker = useCallback(() => {
    if (cooldownIntervalRef.current) clearInterval(cooldownIntervalRef.current);

    cooldownIntervalRef.current = setInterval(() => {
      const remaining = getGuestCooldownRemaining();
      setCooldownMs(remaining);
      if (remaining === 0 && cooldownIntervalRef.current) {
        clearInterval(cooldownIntervalRef.current);
        cooldownIntervalRef.current = null;
      }
    }, 500);
  }, []);

  useEffect(() => {
    const remaining = getGuestCooldownRemaining();
    setCooldownMs(remaining);
    if (remaining > 0) startCooldownTicker();

    return () => {
      if (cooldownIntervalRef.current) clearInterval(cooldownIntervalRef.current);
    };
  }, [startCooldownTicker]);

  useEffect(() => {
    fetchChatMessages(maxMessages)
      .then((data) => setMessages(data))
      .catch((err) => console.error('[GameChat] Fetch fehlgeschlagen:', err));

    const unsubscribe = subscribeToChatMessages((newMsg) => {
      setMessages((prev) => [...prev, newMsg].slice(-maxMessages));
    });

    return () => unsubscribe();
  }, [maxMessages]);

  const resetVisibilityTimer = useCallback(() => {
    setAreMessagesVisible(true);
    if (visibilityTimeoutRef.current) {
      clearTimeout(visibilityTimeoutRef.current);
    }
    visibilityTimeoutRef.current = setTimeout(() => {
      setAreMessagesVisible(false);
    }, inactivityTimeoutMs);
  }, [inactivityTimeoutMs]);

  useEffect(() => {
    resetVisibilityTimer();
    return () => {
      if (visibilityTimeoutRef.current) {
        clearTimeout(visibilityTimeoutRef.current);
      }
    };
  }, [resetVisibilityTimer]);

  // useEffect(() => {
  //   let unlisten: (() => void) | undefined;

  //   listen<string>('global-key-press', (e) => {
  //     const key = e.payload;
  //     const appWindow = getCurrentWindow();

  //     if (key === 'Enter') {
  //       resetVisibilityTimer();

  //       if (!isInputVisibleRef.current) {
  //         appWindow.show();
  //         appWindow.setFocus();
  //         appWindow.setIgnoreCursorEvents(false);
  //         setIsInputVisible(true);
  //       } else if (document.activeElement !== inputRef.current) {
  //         inputRef.current?.focus();
  //       }
  //     }
  //   }).then((unlistenFn) => {
  //     unlisten = unlistenFn;
  //   });

  //   return () => {
  //     if (unlisten) unlisten();
  //   };
  // }, [resetVisibilityTimer]);

  // // Focus Handling
  // useEffect(() => {
  //   if (isInputVisible && inputRef.current) {
  //     inputRef.current.focus();
  //   }
  // }, [isInputVisible]);

  async function focusGame() {
    try {
      await invoke('focus_game_window');
    } catch (error) {
    }
  }

  const isGuest = !user;
  const isSendBlocked = isGuest && cooldownMs > 0;

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();

    const appWindow = getCurrentWindow();
    appWindow.hide();
    appWindow.setIgnoreCursorEvents(true);

    if (!inputValue.trim()) {
      setTimeout(() => {
        onClose();
      }, 200);
      return;
    }

    if (isSendBlocked) return;

    const authorName = user?.email?.split('@')[0] ?? 'Guest';
    const textToSend = inputValue.trim();
    setInputValue('');
    setTimeout(() => {
      onClose();
    }, 200);
    focusGame();
    resetVisibilityTimer();

    // Cooldown für Gäste starten
    if (isGuest) {
      setGuestCooldown();
      setCooldownMs(GUEST_COOLDOWN_MS);
      startCooldownTicker();
    }

    // Optimistic Update: Sofort im UI anzeigen
    const tempMessage: RaidioChatMessage = {
      id: `temp-${Date.now()}`,
      author: authorName,
      text: textToSend,
    };
    setMessages((prev) => [...prev, tempMessage].slice(-maxMessages));

    // An Datenbank senden
    sendChatMessage(authorName, textToSend).catch((err) => {
      console.error('[GameChat] Senden fehlgeschlagen:', err);
      // Optimistic Update bei Fehler rückgängig machen
      setMessages((prev) => prev.filter((m) => m.id !== tempMessage.id));
    });
  };

  // Send-Button Label
  const sendLabel = isSendBlocked
    ? formatCountdown(cooldownMs)
    : 'Send';

  return (
    <div className={`fixed inset-0 pointer-events-none`}>

      <div
        className="absolute pointer-events-auto w-96"
        style={{
          bottom: `${307 * scale}px`,
          right: `${36 * scale}px`,
          transform: `scale(${scale})`,
          transformOrigin: 'bottom right'
        }}
      >
        <motion.div
          animate={{ opacity: areMessagesVisible ? 1 : 0 }}
          transition={{ duration: 0.5 }}
          className={`flex flex-col items-start gap-1 mb-2 min-h-[160px] justify-end ${!areMessagesVisible ? 'pointer-events-none' : ''}`}
        >
          <AnimatePresence initial={false}>
            {messages.map((msg) => (
              <motion.div
                key={msg.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, scale: 0.95 }}
                transition={{ duration: 0.2 }}
                className="bg-[#090c19]/60 px-3 py-0.5 flex items-center gap-1.5 backdrop-blur-sm shadow-md"
              >
                <span className="text-sky-400 text-[10px] drop-shadow">
                  {msg.author}
                </span>
                <span className="text-white text-[10px] drop-shadow">
                  {msg.text}
                </span>
              </motion.div>
            ))}
          </AnimatePresence>
        </motion.div>

        {/* Chat-Eingabe */}
        <AnimatePresence>
          {isInputVisible && (
            <motion.form
              initial={{ opacity: 0, x: -200 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, y: 10 }}
              transition={{ duration: 0.2 }}
              onSubmit={handleSendMessage}
              className="flex items-center gap-2 bg-[#090c19]/80 backdrop-blur-sm p-0.5 w-full shadow-lg border-l-2 border-sky-400/50 mt-1 pointer-events-auto"
            >
              <input
                ref={inputRef}
                type="text"
                value={inputValue}
                onChange={(e) => setInputValue(e.target.value)}
                // placeholder={isGuest ? 'Guest...' : `${user?.email?.split('@')[0]}...`}
                placeholder={inputValue === "" ? "Press Return again too close" : ""}
                className="bg-transparent text-white placeholder-gray-400 px-2 py-1 text-sm outline-none flex-1 font-medium"
              />
              <button
                type="submit"
                disabled={isSendBlocked}
                onClick={() => {
                  if (!isSendBlocked) OWAudioUtils.playSound('snd/ui/click2.mp3', 0.5);
                }}
                className={`min-w-[56px] px-3 py-1 transition-colors text-xs font-bold uppercase tracking-wider rounded-sm ${isSendBlocked
                  ? 'text-white/30 bg-white/5 cursor-not-allowed tabular-nums'
                  : 'text-white/60 hover:text-white bg-white/10 hover:bg-white/20'
                  }`}
              >
                {sendLabel}
              </button>
            </motion.form>
          )}
        </AnimatePresence>

      </div>

    </div>
  );
}