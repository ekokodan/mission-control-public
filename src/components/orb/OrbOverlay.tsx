/**
 * OrbOverlay.tsx
 *
 * Full overlay panel for the Classroom Orb — themed to match Mission Control.
 * Colors: #0F0F0C bg, #1A1A1A surface, #E8440A accent, white/[0.06] borders.
 * Fonts: font-learn-display (Instrument Serif), font-learn-body (DM Sans),
 *        font-learn-mono (JetBrains Mono).
 */

import {
  lazy,
  Suspense,
  useCallback,
  useEffect,
  useRef,
  useState,
} from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { Mic, MicOff, Send, X, Sparkles, Unplug, Link2 } from 'lucide-react';

import type { OrbState } from './types';
import type { ChatMessage } from './use-classroom-orb';

const OrbVisualization = lazy(() => import('./OrbVisualization'));

// ---------------------------------------------------------------------------
// Subcomponents
// ---------------------------------------------------------------------------

function OrbLoadingFallback() {
  return (
    <div className="w-full h-full flex items-center justify-center bg-gradient-to-b from-[#0F0F0C] to-[#1A1A1A]">
      <div className="relative">
        <div className="w-28 h-28 rounded-full bg-[#E8440A]/10 animate-pulse" />
        <div
          className="absolute inset-0 rounded-full overflow-hidden"
          style={{ background: 'linear-gradient(105deg,transparent 40%,rgba(232,68,10,0.12) 50%,transparent 60%)' }}
        />
      </div>
    </div>
  );
}

function ChatBubble({ msg }: { msg: ChatMessage }) {
  const isUser = msg.role === 'user';
  return (
    <div className={`flex ${isUser ? 'justify-end' : 'justify-start'} mb-3`}>
      {!isUser && (
        <div className="flex-shrink-0 w-6 h-6 rounded-full bg-[#E8440A]/20 flex items-center justify-center mr-2 mt-1">
          <Sparkles className="w-3 h-3 text-[#E8440A]" />
        </div>
      )}
      <div
        className={[
          'max-w-[80%] px-4 py-2.5 rounded-2xl text-sm font-learn-body leading-relaxed',
          isUser
            ? 'bg-[#E8440A]/15 text-white/90 rounded-br-sm border border-[#E8440A]/20'
            : 'bg-white/[0.05] text-white/80 rounded-bl-sm border border-white/[0.06]',
        ].join(' ')}
      >
        {msg.content}
      </div>
    </div>
  );
}

function TypingIndicator() {
  return (
    <div className="flex items-center gap-1.5 px-4 py-2 w-fit ml-2 mb-3">
      {[0, 0.15, 0.3].map((delay, i) => (
        <motion.span
          key={i}
          className="w-2 h-2 rounded-full bg-[#E8440A]/60"
          animate={{ y: [0, -6, 0], opacity: [0.4, 1, 0.4] }}
          transition={{ duration: 0.8, delay, repeat: Infinity, ease: 'easeInOut' }}
        />
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// QuickActions
// ---------------------------------------------------------------------------

const QUICK_ACTIONS = [
  { label: 'Explain this',   prompt: 'Please explain the current content in simple terms.' },
  { label: 'Give me a hint', prompt: 'Give me a helpful hint without revealing the answer.' },
  { label: 'Simplify',       prompt: 'Explain this like I am a complete beginner.' },
  { label: 'Challenge me',   prompt: 'Ask me a challenging question to test my understanding.' },
] as const;

function QuickActions({
  onAction,
  disabled,
}: {
  onAction: (prompt: string) => void;
  disabled: boolean;
}) {
  return (
    <div className="flex flex-wrap gap-2 px-4 py-3 border-t border-white/[0.06]">
      {QUICK_ACTIONS.map(({ label, prompt }) => (
        <button
          key={label}
          disabled={disabled}
          onClick={() => onAction(prompt)}
          className={[
            'px-3 py-1.5 rounded-full text-xs font-learn-body',
            'border transition-all duration-200',
            disabled
              ? 'border-white/[0.04] text-white/20 cursor-not-allowed'
              : 'border-white/[0.08] text-white/50 hover:border-[#E8440A]/30 hover:text-[#E8440A]/90 hover:bg-[#E8440A]/[0.06] active:scale-95',
          ].join(' ')}
        >
          {label}
        </button>
      ))}
    </div>
  );
}

// ---------------------------------------------------------------------------
// TextInput bar
// ---------------------------------------------------------------------------

function TextInputBar({
  onSend,
  disabled,
  placeholder,
}: {
  onSend: (text: string) => void;
  disabled: boolean;
  placeholder: string;
}) {
  const [value, setValue] = useState('');

  const submit = useCallback(() => {
    const trimmed = value.trim();
    if (!trimmed || disabled) return;
    onSend(trimmed);
    setValue('');
  }, [value, disabled, onSend]);

  return (
    <div className="flex items-center gap-2 px-4 py-3 border-t border-white/[0.06] bg-[#0a0a0a]/60">
      <input
        type="text"
        value={value}
        onChange={e => setValue(e.target.value)}
        onKeyDown={e => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); submit(); } }}
        placeholder={placeholder}
        disabled={disabled}
        className={[
          'flex-1 bg-white/[0.04] border border-white/[0.08] rounded-xl px-4 py-2.5',
          'text-sm font-learn-body text-white/80 placeholder-white/25',
          'focus:outline-none focus:border-[#E8440A]/40 focus:bg-white/[0.06]',
          'transition-colors duration-200',
          disabled ? 'opacity-40 cursor-not-allowed' : '',
        ].join(' ')}
      />
      <button
        onClick={submit}
        disabled={disabled || !value.trim()}
        className={[
          'w-9 h-9 rounded-xl flex items-center justify-center flex-shrink-0',
          'transition-all duration-200',
          disabled || !value.trim()
            ? 'bg-white/[0.04] text-white/15 cursor-not-allowed'
            : 'bg-[#E8440A] text-white hover:bg-[#ff5515] active:scale-90',
        ].join(' ')}
      >
        <Send className="w-4 h-4" />
      </button>
    </div>
  );
}

// ---------------------------------------------------------------------------
// State labels & colors — themed
// ---------------------------------------------------------------------------

const STATE_LABEL: Record<string, string> = {
  idle:       '● Ready',
  connecting: '◌ Connecting…',
  listening:  '● Listening…',
  processing: '● Thinking…',
  speaking:   '● Speaking…',
  error:      '⚠ Error',
};

const STATE_COLOR: Record<string, string> = {
  idle:       'text-white/30',
  connecting: 'text-orange/80',
  listening:  'text-[#E8440A]',
  processing: 'text-orange/70',
  speaking:   'text-green',
  error:      'text-red',
};

// ---------------------------------------------------------------------------
// OrbOverlay — public component
// ---------------------------------------------------------------------------

export interface OrbOverlayProps {
  isOpen:            boolean;
  onClose:           () => void;
  state:             OrbState;
  startConversation: () => Promise<void>;
  stopConversation:  () => void;
  sendTextMessage:   (text: string) => void;
  chatHistory:       ChatMessage[];
  inputLevel:        number;
  outputLevel:       number;
  error:             string | null;
  clearError:        () => void;
  keepAlive:         boolean;
  onToggleKeepAlive: () => void;
}

function OrbOverlay({
  isOpen,
  onClose,
  state,
  startConversation,
  stopConversation,
  sendTextMessage,
  chatHistory,
  inputLevel,
  outputLevel,
  error,
  clearError,
  keepAlive,
  onToggleKeepAlive,
}: OrbOverlayProps) {
  const chatEndRef = useRef<HTMLDivElement>(null);
  const isActive = state !== 'idle' && state !== 'error';

  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [chatHistory]);

  useEffect(() => {
    if (!isOpen) return;
    const handler = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        if (isActive && !keepAlive) stopConversation();
        onClose();
      }
    };
    document.addEventListener('keydown', handler);
    return () => document.removeEventListener('keydown', handler);
  }, [isOpen, isActive, keepAlive, onClose, stopConversation]);

  const handleClose = useCallback(() => {
    if (isActive && !keepAlive) stopConversation();
    onClose();
  }, [isActive, keepAlive, stopConversation, onClose]);

  return (
    <AnimatePresence>
      {isOpen && (
        <motion.div
          key="orb-overlay-backdrop"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.25 }}
          className="fixed inset-0 z-[70] flex items-center justify-center"
          onClick={e => { if (e.target === e.currentTarget) handleClose(); }}
        >
          {/* Backdrop */}
          <div
            className="absolute inset-0 backdrop-blur-md"
            style={{ background: 'rgba(10, 10, 10, 0.80)' }}
          />

          {/* Panel */}
          <motion.div
            key="orb-overlay-panel"
            initial={{ scale: 0.94, y: 20, opacity: 0 }}
            animate={{ scale: 1, y: 0, opacity: 1 }}
            exit={{ scale: 0.94, y: 20, opacity: 0 }}
            transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
            onClick={e => e.stopPropagation()}
            className={[
              'relative flex flex-col overflow-hidden',
              'w-[90vw] max-w-lg',
              'max-h-[85vh]',
              'rounded-2xl shadow-2xl',
              'border border-white/[0.06]',
            ].join(' ')}
            style={{
              background: '#111111',
              boxShadow: '0 32px 100px -20px rgba(0,0,0,0.7), 0 0 1px rgba(255,255,255,0.05)',
            }}
          >
            {/* Header */}
            <div className="flex items-center justify-between px-5 py-4 border-b border-white/[0.06] bg-[#0a0a0a]/60 flex-shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-6 h-6 rounded-full bg-[#E8440A]/15 flex items-center justify-center">
                  <Sparkles className="w-3.5 h-3.5 text-[#E8440A]" />
                </div>
                <span className="text-sm font-learn-body font-medium text-white/80 tracking-wide">
                  AI Tutor
                </span>
                <span className={`text-[10px] font-learn-mono tracking-wide transition-colors duration-300 ${STATE_COLOR[state]}`}>
                  {STATE_LABEL[state]}
                </span>
              </div>

              <div className="flex items-center gap-2">
                {/* Keep Alive toggle */}
                {isActive && (
                  <button
                    onClick={onToggleKeepAlive}
                    className={[
                      'flex items-center gap-1.5 px-2.5 py-1.5 rounded-lg',
                      'text-[9px] font-learn-mono tracking-[0.1em] uppercase',
                      'border transition-all duration-200',
                      keepAlive
                        ? 'border-[#E8440A]/25 bg-[#E8440A]/[0.08] text-[#E8440A]/90'
                        : 'border-white/[0.06] bg-white/[0.03] text-white/30 hover:text-white/50 hover:border-white/[0.1]',
                    ].join(' ')}
                    title={keepAlive ? 'Connection persists when panel closes' : 'Connection ends when panel closes'}
                  >
                    {keepAlive ? <Link2 className="w-3 h-3" /> : <Unplug className="w-3 h-3" />}
                    {keepAlive ? 'KEEP ALIVE' : 'AUTO-CLOSE'}
                  </button>
                )}

                <button
                  onClick={handleClose}
                  className="p-1.5 rounded-lg text-white/30 hover:text-white/70 hover:bg-white/[0.06] transition-colors"
                  aria-label="Close AI Tutor"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Orb visualization */}
            <div className="flex-shrink-0 h-52 bg-gradient-to-b from-[#0a0a0a] to-[#111111]">
              <Suspense fallback={<OrbLoadingFallback />}>
                <OrbVisualization
                  state={state}
                  inputLevel={inputLevel}
                  outputLevel={outputLevel}
                />
              </Suspense>
            </div>

            {/* Mic toggle */}
            <div className="flex items-center justify-center py-3 flex-shrink-0 border-b border-white/[0.06]">
              <motion.button
                whileHover={{ scale: 1.06 }}
                whileTap={{ scale: 0.92 }}
                onClick={isActive ? stopConversation : startConversation}
                className={[
                  'w-12 h-12 rounded-full flex items-center justify-center shadow-lg',
                  'transition-all duration-200 border',
                  isActive
                    ? 'bg-red/90 border-red/40 text-white hover:bg-red'
                    : 'bg-[#E8440A] border-[#E8440A]/40 text-white hover:bg-[#ff5515]',
                  state === 'connecting' ? 'opacity-50 cursor-not-allowed' : '',
                ].join(' ')}
                style={{
                  boxShadow: isActive
                    ? '0 0 20px rgba(245,101,101,0.3)'
                    : '0 0 20px rgba(232,68,10,0.3)',
                }}
                disabled={state === 'connecting'}
                aria-label={isActive ? 'Stop conversation' : 'Start voice conversation'}
              >
                {isActive ? <MicOff className="w-5 h-5" /> : <Mic className="w-5 h-5" />}
              </motion.button>
            </div>

            {/* Error banner */}
            <AnimatePresence>
              {error && (
                <motion.div
                  initial={{ height: 0, opacity: 0 }}
                  animate={{ height: 'auto', opacity: 1 }}
                  exit={{ height: 0, opacity: 0 }}
                  className="flex-shrink-0 overflow-hidden"
                >
                  <div className="flex items-center justify-between px-4 py-2.5 bg-red/[0.08] border-b border-red/20">
                    <p className="text-xs font-learn-body text-red">{error}</p>
                    <button onClick={clearError} className="text-red/40 hover:text-red ml-3">
                      <X className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </motion.div>
              )}
            </AnimatePresence>

            {/* Chat history */}
            <div className="flex-1 overflow-y-auto min-h-0 py-4 px-2 space-y-0.5">
              {chatHistory.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center px-8 py-6">
                  <div className="w-12 h-12 rounded-full bg-[#E8440A]/[0.06] flex items-center justify-center mb-4">
                    <Sparkles className="w-6 h-6 text-[#E8440A]/40" />
                  </div>
                  <p className="text-sm font-learn-body text-white/30 leading-relaxed">
                    Tap the mic to start talking, or type a question below.
                  </p>
                </div>
              ) : (
                <>
                  {chatHistory.map(msg => (
                    <ChatBubble key={msg.id} msg={msg} />
                  ))}
                  {state === 'processing' && <TypingIndicator />}
                  <div ref={chatEndRef} />
                </>
              )}
            </div>

            {/* Quick actions */}
            <QuickActions
              onAction={sendTextMessage}
              disabled={state === 'connecting'}
            />

            {/* Text input */}
            <TextInputBar
              onSend={sendTextMessage}
              disabled={state === 'connecting'}
              placeholder={isActive ? 'Speak or type your question…' : 'Type a question…'}
            />
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

// ---------------------------------------------------------------------------
// OrbPip — floating indicator when connected but overlay is closed
// ---------------------------------------------------------------------------

export interface OrbPipProps {
  state: OrbState;
  onClick: () => void;
}

export function OrbPip({ state, onClick }: OrbPipProps) {
  const isActive = state !== 'idle' && state !== 'error';
  if (!isActive) return null;

  const dotColor =
    state === 'listening'  ? '#E8440A' :
    state === 'processing' ? '#f6ad55' :
    state === 'speaking'   ? '#48bb78' :
    '#888888';

  return (
    <motion.button
      initial={{ scale: 0, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      exit={{ scale: 0, opacity: 0 }}
      whileHover={{ scale: 1.1 }}
      whileTap={{ scale: 0.9 }}
      onClick={onClick}
      className="fixed bottom-6 right-6 z-[65] w-14 h-14 rounded-full flex items-center justify-center border border-white/[0.08]"
      style={{
        background: '#111111',
        boxShadow: `0 0 24px rgba(232,68,10,0.2), 0 0 60px rgba(232,68,10,0.06), 0 8px 32px rgba(0,0,0,0.5)`,
      }}
      title="AI Tutor connected — tap to open"
    >
      {/* Breathing ring */}
      <motion.div
        className="absolute inset-0 rounded-full border-2"
        style={{ borderColor: 'rgba(232,68,10,0.25)' }}
        animate={{ scale: [1, 1.2, 1], opacity: [0.5, 0, 0.5] }}
        transition={{ duration: 2, repeat: Infinity, ease: 'easeInOut' }}
      />
      <Sparkles className="w-5 h-5 text-[#E8440A]/80" />
      {/* State dot */}
      <div
        className={[
          'absolute top-1 right-1 w-2.5 h-2.5 rounded-full border border-[#111111]',
          state === 'processing' ? 'animate-pulse' : '',
        ].join(' ')}
        style={{ background: dotColor }}
      />
    </motion.button>
  );
}

export default OrbOverlay;
