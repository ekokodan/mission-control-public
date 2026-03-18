import type { Node as RFNode, Edge as RFEdge } from '@xyflow/react';

/**
 * Export the diagram as a self-contained interactive HTML file.
 * Uses a simple SVG renderer with pan/zoom via mouse.
 */
export function exportToHTML(
  nodes: RFNode[],
  edges: RFEdge[],
  title = 'FlowCanvas Diagram'
): void {
  // Calculate bounds
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const n of nodes) {
    const w = 200, h = 120;
    minX = Math.min(minX, n.position.x - 20);
    minY = Math.min(minY, n.position.y - 20);
    maxX = Math.max(maxX, n.position.x + w + 20);
    maxY = Math.max(maxY, n.position.y + h + 20);
  }

  const viewW = maxX - minX;
  const viewH = maxY - minY;

  // Build SVG elements for nodes
  const nodesSVG = nodes.map((n) => {
    const d = n.data as any;
    const x = n.position.x;
    const y = n.position.y;
    const w = 180;
    const h = 100;
    const color = d.color || '#6366f1';
    const label = d.label || n.id;
    const service = d.service || '';
    const desc = d.description || '';

    return `
      <g transform="translate(${x}, ${y})">
        <rect width="${w}" height="${h}" rx="12" fill="#12121a" stroke="${color}" stroke-width="1.5" opacity="0.9"/>
        <text x="14" y="28" fill="white" font-size="14" font-weight="600" font-family="system-ui">${esc(label)}</text>
        ${service ? `<text x="14" y="46" fill="${color}" font-size="11" font-family="system-ui">${esc(service)}</text>` : ''}
        ${desc ? `<text x="14" y="62" fill="#888" font-size="10" font-family="system-ui">${esc(desc.slice(0, 40))}</text>` : ''}
        ${d.badge ? `<rect x="10" y="${h - 28}" width="${d.badge.text.length * 7 + 16}" height="20" rx="4" fill="${color}33"/>
        <text x="18" y="${h - 14}" fill="${color}" font-size="10" font-weight="500" font-family="system-ui">${esc(d.badge.text)}</text>` : ''}
        ${d.cost ? `<text x="14" y="62" fill="${color}" font-size="16" font-weight="700" font-family="system-ui">${esc(d.cost)}</text>` : ''}
      </g>`;
  }).join('\n');

  // Build SVG elements for edges
  const nodePos = new Map(nodes.map((n) => [n.id, { x: n.position.x + 90, y: n.position.y + 50 }]));
  const edgesSVG = edges.map((e) => {
    const from = nodePos.get(e.source);
    const to = nodePos.get(e.target);
    if (!from || !to) return '';
    const d = e.data as any;
    const color = d?.color || '#555566';
    const variant = d?.variant || 'solid';
    const dashArray = variant === 'dashed' ? 'stroke-dasharray="6 4"' : '';
    const label = d?.label || e.label || '';

    const mx = (from.x + to.x) / 2;
    const my = (from.y + to.y) / 2;

    return `
      <line x1="${from.x}" y1="${from.y}" x2="${to.x}" y2="${to.y}" stroke="${color}" stroke-width="1.5" ${dashArray} marker-end="url(#arrow)"/>
      ${label ? `<text x="${mx}" y="${my - 6}" fill="#8888aa" font-size="10" text-anchor="middle" font-family="system-ui">${esc(label)}</text>` : ''}`;
  }).join('\n');

  const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width, initial-scale=1.0"/>
<title>${esc(title)}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { background: #0a0a0f; overflow: hidden; font-family: system-ui, sans-serif; }
  svg { width: 100vw; height: 100vh; cursor: grab; }
  svg:active { cursor: grabbing; }
  .title { position: fixed; top: 16px; left: 16px; color: rgba(255,255,255,0.5); font-size: 13px; pointer-events: none; }
  .hint { position: fixed; bottom: 16px; right: 16px; color: rgba(255,255,255,0.2); font-size: 11px; pointer-events: none; }
</style>
</head>
<body>
<div class="title">${esc(title)}</div>
<div class="hint">Scroll to zoom · Drag to pan</div>
<svg viewBox="${minX - 40} ${minY - 40} ${viewW + 80} ${viewH + 80}">
  <defs>
    <marker id="arrow" markerWidth="8" markerHeight="8" refX="8" refY="4" orient="auto">
      <path d="M0,0 L8,4 L0,8 Z" fill="#555566"/>
    </marker>
  </defs>
  ${edgesSVG}
  ${nodesSVG}
</svg>
<script>
// Pan & zoom
const svg = document.querySelector('svg');
let vb = svg.viewBox.baseVal;
let isPanning = false, startX, startY;
svg.addEventListener('mousedown', e => { isPanning = true; startX = e.clientX; startY = e.clientY; });
window.addEventListener('mousemove', e => {
  if (!isPanning) return;
  const dx = (e.clientX - startX) * (vb.width / window.innerWidth);
  const dy = (e.clientY - startY) * (vb.height / window.innerHeight);
  vb.x -= dx; vb.y -= dy;
  startX = e.clientX; startY = e.clientY;
});
window.addEventListener('mouseup', () => isPanning = false);
svg.addEventListener('wheel', e => {
  e.preventDefault();
  const scale = e.deltaY > 0 ? 1.1 : 0.9;
  const mx = vb.x + (e.clientX / window.innerWidth) * vb.width;
  const my = vb.y + (e.clientY / window.innerHeight) * vb.height;
  vb.width *= scale; vb.height *= scale;
  vb.x = mx - (e.clientX / window.innerWidth) * vb.width;
  vb.y = my - (e.clientY / window.innerHeight) * vb.height;
}, { passive: false });
</script>
</body>
</html>`;

  const blob = new Blob([html], { type: 'text/html' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.download = `${title.toLowerCase().replace(/\s+/g, '-')}.html`;
  link.href = url;
  link.click();
  URL.revokeObjectURL(url);
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}
