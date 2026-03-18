import FlowCanvas from '../features/flowcanvas/FlowCanvas';
import '../features/flowcanvas/flowcanvas.css';

export default function FlowCanvasPage() {
  return (
    <div className="fixed inset-0 bg-[#0a0a0f]">
      <FlowCanvas />
    </div>
  );
}
