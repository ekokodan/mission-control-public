import { useEffect, useRef, useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, useInView } from 'framer-motion';
import * as THREE from 'three';

const PROJECT_CARDS = [
  { id: 0, label: 'CORE TOOLS', title: 'BrainDump', from: [69, 137, 196], to: [160, 194, 220], route: '/brain-dump' },
  { id: 1, label: 'CORE TOOLS', title: 'Classroom', from: [232, 68, 10], to: [255, 180, 140], route: '/classroom' },
  { id: 2, label: 'CORE TOOLS', title: 'Investing', from: [69, 176, 137], to: [160, 220, 194], route: '/investing' },
  { id: 3, label: 'CORE TOOLS', title: 'Canvas', from: [69, 176, 196], to: [160, 220, 230], route: '/canvas' },
  { id: 4, label: 'VENTURES', title: 'YourBrand', from: [30, 58, 95], to: [120, 160, 200], external: 'https://yourapp.example.com' },
  { id: 5, label: 'VENTURES', title: 'ThinkFirst', from: [59, 130, 246], to: [140, 180, 240], external: 'https://thinkfirst.ai' },
  { id: 6, label: 'VENTURES', title: 'Echoes', from: [99, 102, 241], to: [180, 170, 240], route: null },
  { id: 7, label: 'VENTURES', title: 'Content\nStudio', from: [236, 72, 153], to: [255, 180, 200], route: null },
  { id: 8, label: 'FUTURE', title: 'Bridgecraft', from: [249, 115, 22], to: [255, 200, 140], route: null },
  { id: 9, label: 'FUTURE', title: 'Granula', from: [139, 92, 246], to: [200, 170, 255], route: null },
  { id: 10, label: 'FUTURE', title: 'GridCo', from: [6, 182, 212], to: [140, 220, 230], external: 'https://greco.ng' },
];

interface CardData {
  id: number;
  label: string;
  title: string;
  from: number[];
  to: number[];
  route?: string | null;
  external?: string;
}

const CATEGORIES = ['Education', 'Intelligence', 'Creative', 'Operations'];
const CW = 400, CH = 520, CR = 16;

function createTexture(card: CardData): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = CW * 2;
  canvas.height = CH * 2;
  const ctx = canvas.getContext('2d')!;
  ctx.scale(2, 2);
  ctx.beginPath();
  ctx.roundRect(0, 0, CW, CH, CR);
  ctx.clip();
  const grad = ctx.createLinearGradient(0, 0, 0, CH);
  grad.addColorStop(0, `rgb(${card.from.join(',')})`);
  grad.addColorStop(1, `rgb(${card.to.join(',')})`);
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, CW, CH);
  ctx.globalAlpha = 0.04;
  for (let x = 0; x < CW; x += 3) {
    for (let y = 0; y < CH; y += 3) {
      const v = Math.random() * 255;
      ctx.fillStyle = `rgb(${v},${v},${v})`;
      ctx.fillRect(x, y, 2, 2);
    }
  }
  ctx.globalAlpha = 1;
  const vig = ctx.createRadialGradient(CW / 2, CH / 2, CW * 0.3, CW / 2, CH / 2, CW * 0.75);
  vig.addColorStop(0, 'rgba(0,0,0,0)');
  vig.addColorStop(1, 'rgba(0,0,0,0.12)');
  ctx.fillStyle = vig;
  ctx.fillRect(0, 0, CW, CH);
  ctx.strokeStyle = 'rgba(255,255,255,0.2)';
  ctx.lineWidth = 1;
  ctx.beginPath();
  ctx.roundRect(1, 1, CW - 2, CH - 2, CR - 1);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.55)';
  ctx.font = '500 10px "Courier New", monospace';
  ctx.textBaseline = 'top';
  ctx.fillText(card.label, 28, 28);
  ctx.strokeStyle = 'rgba(255,255,255,0.15)';
  ctx.lineWidth = 0.5;
  ctx.beginPath();
  ctx.moveTo(28, 52);
  ctx.lineTo(120, 52);
  ctx.stroke();
  ctx.fillStyle = 'rgba(255,255,255,0.95)';
  ctx.font = '300 30px "Space Grotesk", sans-serif';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'middle';
  const lines = card.title.split('\n');
  const lh = 38;
  const startY = CH / 2 - ((lines.length - 1) * lh) / 2;
  lines.forEach((line, i) => ctx.fillText(line, 28, startY + i * lh));
  ctx.fillStyle = 'rgba(255,255,255,0.08)';
  ctx.font = 'bold 140px "Space Grotesk", sans-serif';
  ctx.textAlign = 'right';
  ctx.textBaseline = 'bottom';
  ctx.fillText(String(card.id + 1).padStart(2, '0'), CW - 16, CH - 8);
  ctx.fillStyle = 'rgba(255,255,255,0.35)';
  ctx.font = '400 9px "Courier New", monospace';
  ctx.textAlign = 'left';
  ctx.textBaseline = 'bottom';
  ctx.fillText('MISSION CONTROL', 28, CH - 24);
  const texture = new THREE.CanvasTexture(canvas);
  texture.minFilter = THREE.LinearFilter;
  texture.magFilter = THREE.LinearFilter;
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}

interface BentoCardProps {
  title: string;
  category: string;
  gradient: string;
  status: 'live' | 'dev' | 'coming';
  tags?: string[];
  route?: string | null;
  external?: string;
  index: number;
}

function BentoCard({ title, category, gradient, status, tags, route, external, index }: BentoCardProps) {
  const navigate = useNavigate();
  const ref = useRef<HTMLDivElement>(null);
  const isInView = useInView(ref, { once: true, margin: '-40px' });
  const statusColors = {
    live: { bg: 'bg-emerald-500/20', text: 'text-emerald-600', dot: 'bg-emerald-500' },
    dev: { bg: 'bg-amber-500/20', text: 'text-amber-600', dot: 'bg-amber-500' },
    coming: { bg: 'bg-violet-500/20', text: 'text-violet-600', dot: 'bg-violet-500' },
  };
  const statusLabels = { live: 'LIVE', dev: 'IN DEV', coming: 'SOON' };
  const handleClick = () => {
    if (external) window.open(external, '_blank');
    else if (route) navigate(route);
  };
  const isClickable = route || external;
  return (
    <motion.div
      ref={ref}
      initial={{ opacity: 0, y: 24 }}
      animate={isInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 }}
      transition={{ duration: 0.7, delay: index * 0.08, ease: [0.16, 1, 0.3, 1] }}
      onClick={isClickable ? handleClick : undefined}
      className={`relative rounded-[20px] p-6 backdrop-blur-sm overflow-hidden group transition-all duration-300 ${isClickable ? 'cursor-pointer hover:-translate-y-1 hover:shadow-lg' : ''}`}
      style={{ background: 'rgba(255, 255, 255, 0.6)', border: '1px solid rgba(30, 39, 45, 0.06)' }}
    >
      <div className="absolute top-0 left-0 right-0 h-[2px] opacity-0 group-hover:opacity-100 transition-opacity duration-300" style={{ background: gradient }} />
      <div className="flex items-center gap-3 mb-4">
        <div className="w-11 h-11 rounded-xl flex items-center justify-center text-xl" style={{ background: `${gradient.split(',')[0].replace('linear-gradient(135deg', '')}15)` }}>
          <span className="opacity-90">{getEmoji(title)}</span>
        </div>
        <span className="font-semibold text-[#1E272D] tracking-tight">{title}</span>
      </div>
      <p className="text-sm text-[rgba(30,39,45,0.6)] font-light leading-relaxed mb-4">{category}</p>
      <div className="flex flex-wrap gap-2">
        <span className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider ${statusColors[status].bg} ${statusColors[status].text}`}>
          <span className={`w-1.5 h-1.5 rounded-full ${statusColors[status].dot}`} />
          {statusLabels[status]}
        </span>
        {tags?.map((tag) => (
          <span key={tag} className="px-2.5 py-1 rounded-full text-[9px] font-mono uppercase tracking-wider bg-[rgba(30,39,45,0.04)] text-[rgba(30,39,45,0.5)]">{tag}</span>
        ))}
      </div>
      <div className="absolute bottom-3 right-4 text-7xl font-bold text-[rgba(30,39,45,0.03)] pointer-events-none">{String(index + 1).padStart(2, '0')}</div>
    </motion.div>
  );
}

function getEmoji(title: string): string {
  const map: Record<string, string> = { BrainDump: '🧠', Classroom: '📖', Investing: '📈', Canvas: '🎨', YourBrand: '📚', ThinkFirst: '🤖', Echoes: '🌊', 'Content Studio': '🎬', Bridgecraft: '🍽️', Granula: '✨', GridCo: '☀️' };
  return map[title] || '📦';
}

const BENTO_PROJECTS = [
  { title: 'BrainDump', category: 'AI-powered thought capture and organization', gradient: 'linear-gradient(135deg, #4589C4 0%, #A0C2DC 100%)', status: 'live' as const, tags: ['React', 'AI'], route: '/brain-dump', index: 0 },
  { title: 'Classroom', category: 'Personal learning environment with AI fundamentals', gradient: 'linear-gradient(135deg, #E8440A 0%, #FFB48C 100%)', status: 'live' as const, tags: ['5 Tracks'], route: '/classroom', index: 1 },
  { title: 'Investing', category: 'Track companies with proprietary data advantages', gradient: 'linear-gradient(135deg, #45B089 0%, #A0DCC2 100%)', status: 'live' as const, tags: ['Investment Intel'], route: '/investing', index: 2 },
  { title: 'Canvas', category: 'Visual diagrams and knowledge mapping', gradient: 'linear-gradient(135deg, #45B0C4 0%, #A0DCE6 100%)', status: 'live' as const, tags: ['React Flow'], route: '/canvas', index: 3 },
];

const VENTURES_PROJECTS = [
  { title: 'YourBrand', category: 'AI-powered adaptive learning platform for 25+ students', gradient: 'linear-gradient(135deg, #1E3A5F 0%, #78A0C8 100%)', status: 'dev' as const, tags: ['Flask', 'PostgreSQL'], external: 'https://yourapp.example.com', index: 4 },
  { title: 'ThinkFirst', category: 'AI literacy for ages 6-15. CLEAR prompting framework', gradient: 'linear-gradient(135deg, #3B82F6 0%, #8CB4F0 100%)', status: 'dev' as const, tags: ['Next.js'], external: 'https://thinkfirst.ai', index: 5 },
  { title: 'Echoes', category: 'Emotional alchemist. Voice entries become generative art', gradient: 'linear-gradient(135deg, #6366F1 0%, #B4AAF0 100%)', status: 'dev' as const, tags: ['Gemini'], route: null, index: 6 },
  { title: 'Content Studio', category: 'French learning, AI education, multi-platform content', gradient: 'linear-gradient(135deg, #EC4899 0%, #FFB4C8 100%)', status: 'live' as const, tags: ['Multi-Platform'], route: null, index: 7 },
];

const FUTURE_PROJECTS = [
  { title: 'Bridgecraft', category: 'Restaurant website development agency', gradient: 'linear-gradient(135deg, #F97316 0%, #FFC88C 100%)', status: 'coming' as const, tags: ['Webflow'], route: null, index: 8 },
  { title: 'Granula', category: 'Mobile-first productivity for the African market', gradient: 'linear-gradient(135deg, #8B5CF6 0%, #C8AAFF 100%)', status: 'coming' as const, tags: ['Firebase'], route: null, index: 9 },
  { title: 'GridCo', category: 'Solar energy solutions for Nigeria', gradient: 'linear-gradient(135deg, #06B6D4 0%, #8CDCE6 100%)', status: 'dev' as const, tags: ['greco.ng'], external: 'https://greco.ng', index: 10 },
];

export default function Gateway() {
  const navigate = useNavigate();
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const [scrollProgress, setScrollProgress] = useState(0);
  const scrollProgressRef = useRef(0);
  const [currentCategory, setCurrentCategory] = useState(0);
  const animationIdRef = useRef<number>(0);
  const targetsRef = useRef<{ x: number; y: number; z: number; ry: number; rz: number; s: number }[]>([]);

  const lerp = (a: number, b: number, t: number) => a + (b - a) * t;

  const handleCardClick = useCallback((cardIndex: number) => {
    const card = PROJECT_CARDS[cardIndex];
    if (card.external) window.open(card.external, '_blank');
    else if (card.route) navigate(card.route);
  }, [navigate]);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(45, window.innerWidth / window.innerHeight, 0.1, 100);
    camera.position.set(0, 0, 25);
    const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;

    scene.add(new THREE.AmbientLight(0xffffff, 0.8));
    const dirLight = new THREE.DirectionalLight(0xffffff, 0.3);
    dirLight.position.set(5, 5, 10);
    scene.add(dirLight);

    const CARD_DEPTH = 0.45;
    const cardMeshes: THREE.Mesh[] = PROJECT_CARDS.map((card) => {
      const geo = new THREE.BoxGeometry(1.8, 2.4, CARD_DEPTH);
      const frontMat = new THREE.MeshStandardMaterial({ map: createTexture(card), roughness: 0.35, metalness: 0.05 });
      const midR = Math.round((card.from[0] + card.to[0]) / 2);
      const midG = Math.round((card.from[1] + card.to[1]) / 2);
      const midB = Math.round((card.from[2] + card.to[2]) / 2);
      const edgeColor = new THREE.Color(`rgb(${midR},${midG},${midB})`);
      const edgeMat = new THREE.MeshStandardMaterial({ color: edgeColor, roughness: 0.5, metalness: 0.08 });
      const backMat = new THREE.MeshStandardMaterial({ color: edgeColor.clone().multiplyScalar(0.7), roughness: 0.6, metalness: 0.05 });
      const materials = [edgeMat, edgeMat, edgeMat, edgeMat, frontMat, backMat];
      const mesh = new THREE.Mesh(geo, materials);
      scene.add(mesh);
      return mesh;
    });

    targetsRef.current = cardMeshes.map(() => ({ x: 0, y: 0, z: 0, ry: 0, rz: 0, s: 1 }));
    const raycaster = new THREE.Raycaster();
    const mouse = new THREE.Vector2();

    const handleClick = (event: MouseEvent) => {
      if (scrollProgressRef.current < 0.18) return;
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cardMeshes);
      if (intersects.length > 0) {
        const cardIndex = cardMeshes.indexOf(intersects[0].object as THREE.Mesh);
        if (cardIndex >= 0) handleCardClick(cardIndex);
      }
    };

    const handleMouseMove = (event: MouseEvent) => {
      if (scrollProgressRef.current < 0.18) { canvas.style.cursor = 'default'; return; }
      const rect = canvas.getBoundingClientRect();
      mouse.x = ((event.clientX - rect.left) / rect.width) * 2 - 1;
      mouse.y = -((event.clientY - rect.top) / rect.height) * 2 + 1;
      raycaster.setFromCamera(mouse, camera);
      const intersects = raycaster.intersectObjects(cardMeshes);
      if (intersects.length > 0) {
        const cardIndex = cardMeshes.indexOf(intersects[0].object as THREE.Mesh);
        const card = PROJECT_CARDS[cardIndex];
        canvas.style.cursor = cardIndex >= 0 && (card.route || card.external) ? 'pointer' : 'default';
      } else { canvas.style.cursor = 'default'; }
    };

    const handleResize = () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    };

    canvas.addEventListener('click', handleClick);
    canvas.addEventListener('mousemove', handleMouseMove);
    window.addEventListener('resize', handleResize);

    const animate = () => {
      const count = cardMeshes.length;
      const dt = 0.08;
      const progress = scrollProgressRef.current;

      cardMeshes.forEach((mesh, i) => {
        const baseAngle = (i / count) * Math.PI * 2;
        const t = targetsRef.current[i];

        if (progress < 0.12) {
          const radius = 6, rotation = progress * Math.PI * 4, angle = baseAngle + rotation;
          t.x = Math.cos(angle) * radius; t.y = Math.sin(angle) * radius; t.z = 0;
          t.rz = angle - Math.PI / 2; t.ry = 0; t.s = 1;
        } else if (progress < 0.2) {
          const p = (progress - 0.12) / 0.08;
          const r = 6 + (14 - 6) * p;
          const angle = baseAngle + 0.12 * Math.PI * 4;
          t.x = Math.cos(angle) * r; t.y = Math.sin(angle) * r; t.z = 0;
          t.rz = angle - Math.PI / 2; t.ry = 0; t.s = 1 + p * 1.2;
        } else if (progress < 0.55) {
          const p = (progress - 0.2) / 0.35;
          const gap = 8.5, totalWidth = (count - 1) * gap;
          const offset = 0 + p * (-totalWidth - 0);
          t.x = i * gap + offset; t.y = 0; t.z = 0; t.rz = 0;
          t.ry = (-25 * Math.PI) / 180; t.s = 2.2;
        } else if (progress < 0.78) {
          const rawP = (progress - 0.55) / 0.23;
          const p = rawP < 0.4 ? (rawP / 0.4) * 0.3 : 0.3 + ((rawP - 0.4) / 0.6) * 0.7;
          const scatterAngle = (i / count) * Math.PI * 2 + i * 0.7;
          const scatterDist = 8 + (i % 3) * 3;
          const scatterX = Math.cos(scatterAngle) * scatterDist;
          const scatterY = Math.sin(scatterAngle) * scatterDist * 0.6;
          const scatterZ = Math.sin(i * 1.3) * 4;
          const scatterRY = (((i % 2 === 0 ? 1 : -1) * 60 + i * 15) * Math.PI) / 180;
          const scatterRZ = (((i % 3) - 1) * 45 + Math.sin(i * 2) * 30) * (Math.PI / 180);
          const stackSpacing = 0.44;
          const finalX = (i - count / 2) * stackSpacing, finalY = 0, finalZ = i * 0.15;
          const finalRY = (25 * Math.PI) / 180, finalRZ = 0;

          if (p < 0.3) {
            const sp = p / 0.3, eased = 1 - Math.pow(1 - sp, 2);
            const lineupX = i * 8.5 - (count - 1) * 8.5;
            t.x = lineupX * (1 - eased) + scatterX * eased;
            t.y = scatterY * eased; t.z = scatterZ * eased;
            t.ry = ((-25 * Math.PI) / 180) * (1 - eased) + scatterRY * eased;
            t.rz = scatterRZ * eased; t.s = 2.2 * (1 - eased) + 1.6 * eased;
          } else {
            const cp = (p - 0.3) / 0.7, stagger = i * 0.06;
            const cardP = Math.max(0, Math.min(1, (cp - stagger) / (1 - (stagger * count) / (count + 2))));
            const elastic = cardP < 1 ? 1 - Math.pow(2, -10 * cardP) * Math.cos(cardP * Math.PI * 2) * (cardP < 0.8 ? 1 : 0) : 1;
            const eased = Math.min(1, elastic);
            t.x = scatterX * (1 - eased) + finalX * eased;
            t.y = scatterY * (1 - eased) + finalY * eased;
            t.z = scatterZ * (1 - eased) + finalZ * eased;
            t.ry = scatterRY * (1 - eased) + finalRY * eased;
            t.rz = scatterRZ * (1 - eased) + finalRZ * eased;
            t.s = 1.6 * (1 - eased) + 1.4 * eased;
          }
        } else {
          const stackSpacing = 0.44;
          const turnP = Math.min(1, (progress - 0.78) / 0.12);
          const eased = turnP * turnP * (3 - 2 * turnP);
          const startRY = (25 * Math.PI) / 180, endRY = (90 * Math.PI) / 180;
          t.x = (i - count / 2) * stackSpacing; t.y = 0;
          t.z = i * 0.15 * (1 - eased);
          t.ry = startRY + (endRY - startRY) * eased; t.rz = 0; t.s = 1.4;
        }

        mesh.position.x = lerp(mesh.position.x, t.x, dt);
        mesh.position.y = lerp(mesh.position.y, t.y, dt);
        mesh.position.z = lerp(mesh.position.z, t.z, dt);
        mesh.rotation.y = lerp(mesh.rotation.y, t.ry, dt);
        mesh.rotation.z = lerp(mesh.rotation.z, t.rz, dt);
        const s = lerp(mesh.scale.x, t.s, dt);
        mesh.scale.set(s, s, 1);
      });

      renderer.render(scene, camera);
      animationIdRef.current = requestAnimationFrame(animate);
    };

    animationIdRef.current = requestAnimationFrame(animate);

    return () => {
      cancelAnimationFrame(animationIdRef.current);
      canvas.removeEventListener('click', handleClick);
      canvas.removeEventListener('mousemove', handleMouseMove);
      window.removeEventListener('resize', handleResize);
      renderer.dispose();
      cardMeshes.forEach((mesh) => {
        mesh.geometry.dispose();
        if (Array.isArray(mesh.material)) mesh.material.forEach((mat) => mat.dispose());
      });
    };
  }, [handleCardClick]);

  useEffect(() => {
    const handleScroll = () => {
      const heroScroll = document.getElementById('hero-scroll');
      if (!heroScroll) return;
      const rect = heroScroll.getBoundingClientRect();
      const scrolled = -rect.top;
      const maxScroll = heroScroll.offsetHeight - window.innerHeight;
      const progress = Math.max(0, Math.min(1, scrolled / maxScroll));
      scrollProgressRef.current = progress;
      setScrollProgress(progress);
      if (progress > 0.15 && progress < 0.45) {
        const p = (progress - 0.15) / 0.3;
        const idx = Math.min(Math.floor(p * CATEGORIES.length), CATEGORIES.length - 1);
        setCurrentCategory(idx);
      }
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const heroFade = Math.max(0, 1 - scrollProgress * 8);
  const heroScale = 1 - scrollProgress * 0.5;
  const heroY = -scrollProgress * 200;
  const categoryOpacity = scrollProgress > 0.15 && scrollProgress < 0.45
    ? (() => { const p = (scrollProgress - 0.15) / 0.3; return p < 0.1 ? p * 10 : p > 0.9 ? (1 - p) * 10 : 1; })()
    : 0;
  const mistOpacity = scrollProgress < 0.3 ? 1 : Math.max(0.2, 1 - (scrollProgress - 0.3) * 2);

  const scrollToProjects = () => {
    const el = document.getElementById('projects-section');
    if (el) el.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="relative" style={{ fontFamily: "'Space Grotesk', -apple-system, sans-serif", background: '#F6F8FA', color: '#1E272D' }}>
      {/* Grain overlay */}
      <div className="fixed inset-0 z-[9999] pointer-events-none opacity-[0.025]" style={{ background: `url("data:image/svg+xml,%3Csvg viewBox='0 0 256 256' xmlns='http://www.w3.org/2000/svg'%3E%3Cfilter id='n'%3E%3CfeTurbulence type='fractalNoise' baseFrequency='0.9' numOctaves='4' stitchTiles='stitch'/%3E%3C/filter%3E%3Crect width='100%25' height='100%25' filter='url(%23n)'/%3E%3C/svg%3E")` }} />

      {/* Hero scroll container */}
      <div id="hero-scroll" className="relative w-full" style={{ height: '2400px' }}>
        <div className="sticky top-0 h-screen w-full overflow-hidden">
          <canvas ref={canvasRef} className="absolute inset-0 z-0" />

          {/* Mist edges */}
          <div className="absolute inset-0 z-[5] pointer-events-none transition-opacity duration-300" style={{ opacity: mistOpacity }}>
            <div className="absolute top-0 left-0 right-0 h-[30%]" style={{ background: 'linear-gradient(to bottom, #F6F8FA 0%, transparent 100%)' }} />
            <div className="absolute bottom-0 left-0 right-0 h-[30%]" style={{ background: 'linear-gradient(to top, #F6F8FA 0%, transparent 100%)' }} />
            <div className="absolute top-0 bottom-0 left-0 w-[15%]" style={{ background: 'linear-gradient(to right, #F6F8FA 0%, transparent 100%)' }} />
            <div className="absolute top-0 bottom-0 right-0 w-[15%]" style={{ background: 'linear-gradient(to left, #F6F8FA 0%, transparent 100%)' }} />
          </div>

          {/* Hero text */}
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none text-center p-8" style={{ opacity: heroFade, transform: `scale(${heroScale}) translateY(${heroY}px)` }}>
            <h1 className="text-4xl sm:text-5xl md:text-6xl font-light tracking-tight leading-tight mb-4">
              Everything You're<br />
              <span className="font-medium" style={{ borderBottom: '2px solid #E8440A' }}>Building</span>, Connected.
            </h1>
            <p className="font-mono text-[10px] tracking-[0.15em] uppercase mb-10" style={{ color: 'rgba(30,39,45,0.35)' }}>
              Education · Intelligence · Creative · Operations
            </p>
            <div className="flex gap-3 pointer-events-auto">
              <button onClick={() => navigate('/dashboard')} className="px-6 py-2.5 rounded-full font-mono text-[10px] tracking-[0.15em] uppercase transition-all duration-300 hover:bg-white/70" style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                Enter Dashboard
              </button>
              <button onClick={scrollToProjects} className="px-6 py-2.5 rounded-full font-mono text-[10px] tracking-[0.15em] uppercase transition-all duration-300 hover:bg-white/70" style={{ background: 'rgba(255,255,255,0.5)', backdropFilter: 'blur(12px)', border: '1px solid rgba(255,255,255,0.2)' }}>
                Explore Projects
              </button>
            </div>
          </div>

          {/* Scroll indicator */}
          <div className="absolute bottom-12 left-1/2 -translate-x-1/2 z-10 flex flex-col items-center gap-2 pointer-events-none" style={{ opacity: heroFade }}>
            <span className="font-mono text-[9px] tracking-[0.2em] uppercase" style={{ color: 'rgba(30,39,45,0.35)' }}>Scroll to Explore</span>
            <svg className="w-4 h-4 animate-bounce" style={{ color: 'rgba(30,39,45,0.35)' }} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M6 9l6 6 6-6" /></svg>
          </div>

          {/* Category text */}
          <div className="absolute inset-0 z-10 flex flex-col items-center justify-center pointer-events-none text-center" style={{ opacity: categoryOpacity }}>
            <p className="text-lg font-light mb-4" style={{ color: 'rgba(30,39,45,0.6)' }}>Building across</p>
            <div className="text-4xl sm:text-5xl font-serif">{CATEGORIES[currentCategory]}</div>
          </div>
        </div>
      </div>

      {/* Projects Section */}
      <section id="projects-section" className="relative z-[1] py-24 px-4 sm:px-8 max-w-[1100px] mx-auto">
        <div className="font-mono text-[9px] tracking-[0.25em] uppercase mb-4" style={{ color: '#E8440A' }}>The Ecosystem</div>
        <h2 className="font-serif text-4xl sm:text-5xl font-normal leading-tight mb-3">Active Projects</h2>
        <p className="text-base font-light max-w-lg leading-relaxed mb-16" style={{ color: 'rgba(30,39,45,0.6)' }}>
          Education, AI products, creative tools, and businesses — all running from one unified system.
        </p>

        {/* Operations Hub */}
        <div className="mt-16 mb-8">
          <div className="font-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(30,39,45,0.35)' }}>Operations Hub</div>
          <h3 className="font-serif text-2xl font-normal">Control Centers</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
          {BENTO_PROJECTS.map((p) => <BentoCard key={p.title} {...p} />)}
        </div>

        {/* Ventures */}
        <div className="mt-16 mb-8">
          <div className="font-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(30,39,45,0.35)' }}>Ventures</div>
          <h3 className="font-serif text-2xl font-normal">Products & Businesses</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-2 gap-5">
          {VENTURES_PROJECTS.map((p) => <BentoCard key={p.title} {...p} />)}
        </div>

        {/* Future */}
        <div className="mt-16 mb-8">
          <div className="font-mono text-[9px] tracking-[0.2em] uppercase mb-2" style={{ color: 'rgba(30,39,45,0.35)' }}>Future</div>
          <h3 className="font-serif text-2xl font-normal">In Development</h3>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5">
          {FUTURE_PROJECTS.map((p) => <BentoCard key={p.title} {...p} />)}
        </div>

        {/* Footer */}
        <footer className="mt-16 pt-16 text-center border-t" style={{ borderColor: 'rgba(30,39,45,0.06)' }}>
          <p className="font-mono text-[11px]" style={{ color: 'rgba(30,39,45,0.35)' }}>Mission Control · Daniel Ekoko · 2025</p>
        </footer>
      </section>
    </div>
  );
}
