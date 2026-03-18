import { useState, useEffect } from "react";
import { Zap } from "lucide-react";

interface PortEntry {
  port: number;
  project: string;
}

// Minimal subset - only Mission Control and key services
const PORTS: PortEntry[] = [
  { port: 5160, project: "Mission Control" },
  { port: 18789, project: "Moltbot Gateway" },
  { port: 5100, project: "ThinkBridge" },
  { port: 5120, project: "Echoes" },
];

export default function PortMonitor() {
  const [liveCount, setLiveCount] = useState(0);

  const checkPorts = async () => {
    let count = 0;
    await Promise.all(
      PORTS.map(async (entry) => {
        try {
          const controller = new AbortController();
          const timeout = setTimeout(() => controller.abort(), 1000);
          await fetch(`http://localhost:${entry.port}`, {
            mode: "no-cors",
            signal: controller.signal,
          });
          clearTimeout(timeout);
          count++;
        } catch {
          // Port is down
        }
      })
    );
    setLiveCount(count);
  };

  useEffect(() => {
    checkPorts();
    const interval = setInterval(checkPorts, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="bg-surface/80 backdrop-blur border border-border rounded-2xl p-4">
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2">
          <Zap className="w-3.5 h-3.5 text-green" />
          <span className="text-xs uppercase tracking-[0.15em] text-muted font-mono">
            Ports
          </span>
        </div>
        <span className="text-xs font-mono text-green">
          {liveCount}/{PORTS.length}
        </span>
      </div>
    </div>
  );
}
