import { useStore } from '../store/useStore';
import { CheckCircle2 } from 'lucide-react';

export default function Toast() {
  const msg = useStore((s) => s.toastMessage);
  if (!msg) return null;

  return (
    <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 animate-toast">
      <div className="flex items-center gap-2 bg-surface/95 backdrop-blur border border-accent/30 text-white/80 text-xs font-medium px-4 py-2.5 rounded-xl shadow-xl shadow-black/30">
        <CheckCircle2 size={14} className="text-accent flex-shrink-0" />
        {msg}
      </div>
    </div>
  );
}
