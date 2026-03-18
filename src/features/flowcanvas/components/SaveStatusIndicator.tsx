import { Cloud, CloudOff, Loader2, Check } from 'lucide-react';
import type { SaveStatus } from '../hooks/useCloudPersistence';

interface SaveStatusIndicatorProps {
  status: SaveStatus;
  lastSavedAt: number | null;
  onSave: () => void;
}

export default function SaveStatusIndicator({
  status,
  lastSavedAt,
  onSave,
}: SaveStatusIndicatorProps) {
  const formatTime = (timestamp: number) => {
    const date = new Date(timestamp);
    return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
  };

  const getStatusConfig = () => {
    switch (status) {
      case 'saving':
        return {
          icon: <Loader2 size={12} className="animate-spin" />,
          text: 'Saving...',
          className: 'text-blue-400',
          dotColor: 'bg-blue-400',
        };
      case 'saved':
        return {
          icon: <Check size={12} />,
          text: lastSavedAt ? `Saved ${formatTime(lastSavedAt)}` : 'Saved',
          className: 'text-green-400',
          dotColor: 'bg-green-400',
        };
      case 'unsaved':
        return {
          icon: <CloudOff size={12} />,
          text: 'Unsaved changes',
          className: 'text-amber-400',
          dotColor: 'bg-amber-400 animate-pulse',
        };
      default:
        return {
          icon: <Cloud size={12} />,
          text: 'Not saved',
          className: 'text-white/40',
          dotColor: 'bg-white/40',
        };
    }
  };

  const config = getStatusConfig();

  return (
    <button
      onClick={status === 'unsaved' ? onSave : undefined}
      disabled={status !== 'unsaved'}
      className={`flex items-center gap-1.5 px-2 py-1 rounded-md text-[10px] transition-colors ${config.className} ${
        status === 'unsaved' ? 'hover:bg-white/10 cursor-pointer' : 'cursor-default'
      }`}
      title={status === 'unsaved' ? 'Click to save' : undefined}
    >
      <span className={`w-1.5 h-1.5 rounded-full ${config.dotColor}`} />
      <span>{config.text}</span>
    </button>
  );
}
