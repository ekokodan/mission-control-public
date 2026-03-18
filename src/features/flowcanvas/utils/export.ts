import { toPng, toSvg } from 'html-to-image';

function getCanvasElement(): HTMLElement | null {
  return document.querySelector('.react-flow__viewport');
}

export async function exportToPNG(): Promise<void> {
  const el = getCanvasElement();
  if (!el) return;

  try {
    const dataUrl = await toPng(el, {
      backgroundColor: '#0a0a0f',
      pixelRatio: 2,
      filter: (node) => {
        // Skip minimap and controls
        if (node.classList?.contains('react-flow__minimap')) return false;
        if (node.classList?.contains('react-flow__controls')) return false;
        return true;
      },
    });

    const link = document.createElement('a');
    link.download = 'flowcanvas-diagram.png';
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error('Export to PNG failed:', err);
  }
}

export async function exportToSVG(): Promise<void> {
  const el = getCanvasElement();
  if (!el) return;

  try {
    const dataUrl = await toSvg(el, {
      backgroundColor: '#0a0a0f',
      filter: (node) => {
        if (node.classList?.contains('react-flow__minimap')) return false;
        if (node.classList?.contains('react-flow__controls')) return false;
        return true;
      },
    });

    const link = document.createElement('a');
    link.download = 'flowcanvas-diagram.svg';
    link.href = dataUrl;
    link.click();
  } catch (err) {
    console.error('Export to SVG failed:', err);
  }
}

export async function copyToClipboard(): Promise<void> {
  const el = getCanvasElement();
  if (!el) return;

  try {
    const dataUrl = await toPng(el, {
      backgroundColor: '#0a0a0f',
      pixelRatio: 2,
      filter: (node) => {
        if (node.classList?.contains('react-flow__minimap')) return false;
        if (node.classList?.contains('react-flow__controls')) return false;
        return true;
      },
    });

    const res = await fetch(dataUrl);
    const blob = await res.blob();
    await navigator.clipboard.write([
      new ClipboardItem({ 'image/png': blob }),
    ]);
  } catch (err) {
    console.error('Copy to clipboard failed:', err);
  }
}
