import React, { useEffect, useRef, useCallback } from 'react';

export default function Boat3DViewer({ hullModel = 'flat-bottom', viewMode = 'solid', autoRotate = true }) {
  const canvasRef = useRef(null);
  const stateRef = useRef({
    rotY: -0.65,
    rotX: 0.34,
    velY: 0,
    velX: 0,
    isDragging: false,
    lastX: 0,
    lastY: 0,
    propAngle: 0,
    time: 0,
  });

  const buildGeometry = useCallback((type) => {
    const faces = [];
    const internals = [
      { center: [-0.78, -0.04, 0], size: [0.75, 0.22, 0.42], color: '#f59e0b' },
      { center: [-0.05, -0.06, 0], size: [0.45, 0.24, 0.24], color: '#38bdf8' },
      { center: [-1.45, -0.06, 0.25], size: [0.36, 0.16, 0.26], color: '#2dd4bf' },
    ];

    if (type === 'catamaran') {
      const makePontoon = (zOff) => {
        const w = 0.28;
        const h = 0.36;
        const pts = [
          [-2.0, -h, zOff - w], [-2.0, -h, zOff + w], [-2.0, h * 0.4, zOff - w], [-2.0, h * 0.4, zOff + w],
          [1.2, -h, zOff - w], [1.2, -h, zOff + w], [1.2, h * 0.4, zOff - w], [1.2, h * 0.4, zOff + w],
          [2.25, -h * 0.1, zOff], [2.1, h * 0.45, zOff],
        ];
        faces.push({ pts: [pts[0], pts[1], pts[5], pts[4]], color: '#0e4a5c' });
        faces.push({ pts: [pts[2], pts[3], pts[7], pts[6]], color: '#1f6e7a' });
        faces.push({ pts: [pts[0], pts[2], pts[6], pts[4]], color: '#14586c' });
        faces.push({ pts: [pts[1], pts[5], pts[7], pts[3]], color: '#14586c' });
        faces.push({ pts: [pts[0], pts[1], pts[3], pts[2]], color: '#0c3b4a' });
        faces.push({ pts: [pts[4], pts[6], pts[9], pts[8]], color: '#24828f' });
        faces.push({ pts: [pts[5], pts[8], pts[9], pts[7]], color: '#24828f' });
        faces.push({ pts: [pts[6], pts[7], pts[9]], color: '#2dd4bf' });
      };
      makePontoon(-0.68);
      makePontoon(0.68);
      const b = [
        [-1.6, 0.15, -0.55], [-1.6, 0.15, 0.55], [1.1, 0.15, 0.55], [1.1, 0.15, -0.55],
        [-1.4, 0.36, -0.45], [-1.4, 0.36, 0.45], [0.9, 0.36, 0.45], [0.9, 0.36, -0.45],
      ];
      faces.push({ pts: [b[4], b[5], b[6], b[7]], color: '#1b6d63' });
      faces.push({ pts: [b[0], b[1], b[5], b[4]], color: '#124e47' });
      faces.push({ pts: [b[1], b[2], b[6], b[5]], color: '#175e56' });
      faces.push({ pts: [b[2], b[3], b[7], b[6]], color: '#175e56' });
      faces.push({ pts: [b[3], b[0], b[4], b[7]], color: '#175e56' });
    } else if (type === 'v-hull') {
      const v = [
        [-2.1, -0.15, -0.78], [-2.1, -0.15, 0.78], [-2.1, -0.52, 0], [-2.1, 0.32, -0.78], [-2.1, 0.32, 0.78],
        [0.5, -0.15, -0.78], [0.5, -0.15, 0.78], [0.5, -0.52, 0], [0.5, 0.32, -0.78], [0.5, 0.32, 0.78],
        [2.35, 0.05, 0], [2.25, 0.36, 0],
      ];
      faces.push({ pts: [v[0], v[2], v[7], v[5]], color: '#0d4759' });
      faces.push({ pts: [v[2], v[1], v[6], v[7]], color: '#0b3c4d' });
      faces.push({ pts: [v[5], v[7], v[10]], color: '#125a70' });
      faces.push({ pts: [v[7], v[6], v[10]], color: '#0f4f63' });
      faces.push({ pts: [v[0], v[5], v[8], v[3]], color: '#1b6e7d' });
      faces.push({ pts: [v[1], v[4], v[9], v[6]], color: '#1b6e7d' });
      faces.push({ pts: [v[5], v[10], v[11], v[8]], color: '#24828f' });
      faces.push({ pts: [v[6], v[9], v[11], v[10]], color: '#24828f' });
      faces.push({ pts: [v[0], v[1], v[4], v[3]], color: '#0c3547' });
      faces.push({ pts: [v[3], v[4], v[9], v[8]], color: '#1e6b5e' });
      faces.push({ pts: [v[8], v[9], v[11]], color: '#2e8b77' });
    } else {
      const p = [
        [-2.25, -0.3, -0.75], [-2.25, -0.3, 0.75], [0.75, -0.3, -0.75], [0.75, -0.3, 0.75],
        [2.25, -0.22, -0.1], [2.25, -0.22, 0.1], [-2.25, 0.3, -0.75], [-2.25, 0.3, 0.75],
        [0.75, 0.3, -0.75], [0.75, 0.3, 0.75], [2.25, 0.22, -0.1], [2.25, 0.22, 0.1],
      ];
      faces.push({ pts: [p[0], p[1], p[3], p[2]], color: '#0c3f52' });
      faces.push({ pts: [p[2], p[3], p[5], p[4]], color: '#0f4d63' });
      faces.push({ pts: [p[0], p[2], p[8], p[6]], color: '#166578' });
      faces.push({ pts: [p[1], p[7], p[9], p[3]], color: '#166578' });
      faces.push({ pts: [p[2], p[4], p[10], p[8]], color: '#1f7c8a' });
      faces.push({ pts: [p[3], p[9], p[11], p[5]], color: '#1f7c8a' });
      faces.push({ pts: [p[0], p[1], p[7], p[6]], color: '#0d3b4d' });
      faces.push({ pts: [p[4], p[5], p[11], p[10]], color: '#2dd4bf' });
      faces.push({ pts: [p[6], p[7], p[9], p[8]], color: '#1c6b5f' });
      faces.push({ pts: [p[8], p[9], p[11], p[10]], color: '#268574' });
      const h = [
        [-1.35, 0.32, -0.48], [-1.35, 0.32, 0.48], [0.85, 0.32, 0.48], [0.85, 0.32, -0.48],
        [-1.25, 0.42, -0.4], [-1.25, 0.42, 0.4], [0.72, 0.42, 0.4], [0.72, 0.42, -0.4],
      ];
      faces.push({ pts: [h[4], h[5], h[6], h[7]], color: '#38bdf8' });
      faces.push({ pts: [h[0], h[1], h[5], h[4]], color: '#0284c7' });
      faces.push({ pts: [h[1], h[2], h[6], h[5]], color: '#0369a1' });
      faces.push({ pts: [h[2], h[3], h[7], h[6]], color: '#0369a1' });
      faces.push({ pts: [h[3], h[0], h[4], h[7]], color: '#0369a1' });
    }

    return { faces, internals };
  }, []);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    let animId;
    const { faces, internals } = buildGeometry(hullModel);

    const resize = () => {
      const parent = canvas.parentElement;
      if (!parent) return;
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const rect = parent.getBoundingClientRect();
      canvas.width = rect.width * dpr;
      canvas.height = rect.height * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const project = (pt, rotX, rotY, cx, cy, scale) => {
      const [x, y, z] = pt;
      const cosY = Math.cos(rotY);
      const sinY = Math.sin(rotY);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      const cosX = Math.cos(rotX);
      const sinX = Math.sin(rotX);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;
      const fov = 7.2;
      const depth = fov / (fov + z2 + 3.2);
      return { x: cx + x1 * scale * depth, y: cy - y2 * scale * depth, z: z2, rx: x1, ry: y2 };
    };

    const hexToRgb = (hex) => {
      const n = parseInt(hex.replace('#', ''), 16);
      return [(n >> 16) & 255, (n >> 8) & 255, n & 255];
    };

    const drawBox = (center, size, color, rotX, rotY, cx, cy, scale) => {
      const [bx, by, bz] = center;
      const [sx, sy, sz] = size.map((v) => v / 2);
      const pts = [
        [bx - sx, by - sy, bz - sz], [bx + sx, by - sy, bz - sz],
        [bx + sx, by + sy, bz - sz], [bx - sx, by + sy, bz - sz],
        [bx - sx, by - sy, bz + sz], [bx + sx, by - sy, bz + sz],
        [bx + sx, by + sy, bz + sz], [bx - sx, by + sy, bz + sz],
      ].map((p) => project(p, rotX, rotY, cx, cy, scale));
      const boxFaces = [[0, 1, 2, 3], [4, 5, 6, 7], [0, 1, 5, 4], [2, 3, 7, 6], [0, 3, 7, 4], [1, 2, 6, 5]];
      ctx.fillStyle = color + '99';
      ctx.strokeStyle = color;
      ctx.lineWidth = 1.2;
      boxFaces.forEach((bf) => {
        ctx.beginPath();
        bf.forEach((idx, i) => (i === 0 ? ctx.moveTo(pts[idx].x, pts[idx].y) : ctx.lineTo(pts[idx].x, pts[idx].y)));
        ctx.closePath();
        ctx.fill();
        ctx.stroke();
      });
    };

    const render = () => {
      const st = stateRef.current;
      st.time += 0.025;
      st.propAngle += 0.28;

      if (!st.isDragging) {
        if (autoRotate) st.rotY += 0.0065;
        st.rotY += st.velY;
        st.rotX += st.velX;
        st.velY *= 0.92;
        st.velX *= 0.92;
        st.rotX = Math.max(-0.55, Math.min(1.0, st.rotX));
      }

      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      const width = canvas.width / dpr;
      const height = canvas.height / dpr;
      const cx = width / 2;
      const cy = height / 2 + 8;
      const scale = Math.min(width, height) * 0.255;

      ctx.clearRect(0, 0, width, height);
      const bobY = Math.sin(st.time * 1.4) * 0.05;
      const rollX = st.rotX + Math.sin(st.time * 1.1) * 0.02;

      for (let r = 0; r < 3; r++) {
        const phase = (st.time * 0.4 + r * 0.33) % 1;
        const radius = 1.2 + phase * 1.8;
        ctx.beginPath();
        for (let a = 0; a <= 44; a++) {
          const ang = (a / 44) * Math.PI * 2;
          const pt = project([Math.cos(ang) * radius * 1.25, -0.58, Math.sin(ang) * radius * 0.85], rollX, st.rotY, cx, cy, scale);
          if (a === 0) ctx.moveTo(pt.x, pt.y);
          else ctx.lineTo(pt.x, pt.y);
        }
        ctx.closePath();
        ctx.strokeStyle = `rgba(94, 234, 212, ${(1 - phase) * 0.32})`;
        ctx.lineWidth = 1.5;
        ctx.stroke();
      }

      const rudderPts = [
        [-2.32, 0.05 + bobY, 0], [-2.58, 0.05 + bobY, 0],
        [-2.58, -0.68 + bobY, 0], [-2.32, -0.68 + bobY, 0],
      ].map((pt) => project(pt, rollX, st.rotY, cx, cy, scale));
      ctx.beginPath();
      rudderPts.forEach((p, i) => (i === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
      ctx.closePath();
      ctx.fillStyle = viewMode === 'wireframe' ? 'rgba(45,212,191,0.18)' : 'rgba(16,185,129,0.85)';
      ctx.strokeStyle = '#34d399';
      ctx.lineWidth = 1.5;
      ctx.fill();
      ctx.stroke();

      const shaftStart = project([-0.15, -0.05 + bobY, 0], rollX, st.rotY, cx, cy, scale);
      const shaftEnd = project([-2.02, -0.55 + bobY, 0], rollX, st.rotY, cx, cy, scale);
      ctx.beginPath();
      ctx.moveTo(shaftStart.x, shaftStart.y);
      ctx.lineTo(shaftEnd.x, shaftEnd.y);
      ctx.strokeStyle = '#fbbf24';
      ctx.lineWidth = 3;
      ctx.stroke();

      for (let b = 0; b < 3; b++) {
        const ang = st.propAngle + (b * Math.PI * 2) / 3;
        const tip = project([-2.05, -0.55 + bobY + Math.sin(ang) * 0.22, Math.cos(ang) * 0.22], rollX, st.rotY, cx, cy, scale);
        ctx.beginPath();
        ctx.moveTo(shaftEnd.x, shaftEnd.y);
        ctx.lineTo(tip.x, tip.y);
        ctx.strokeStyle = '#38bdf8';
        ctx.lineWidth = 3;
        ctx.lineCap = 'round';
        ctx.stroke();
      }

      const projectedFaces = faces.map((f) => {
        const projPts = f.pts.map((pt) => project([pt[0], pt[1] + bobY, pt[2]], rollX, st.rotY, cx, cy, scale));
        const avgZ = projPts.reduce((sum, p) => sum + p.z, 0) / projPts.length;
        const p0 = projPts[0];
        const p1 = projPts[1];
        const p2 = projPts[2];
        const nz = (p1.rx - p0.rx) * (p2.ry - p0.ry) - (p1.ry - p0.ry) * (p2.rx - p0.rx);
        return { projPts, avgZ, color: f.color, light: Math.min(1.25, Math.max(0.65, 0.9 + nz * 0.12)) };
      });
      projectedFaces.sort((a, b) => b.avgZ - a.avgZ);

      projectedFaces.forEach(({ projPts, color, light }) => {
        ctx.beginPath();
        projPts.forEach((p, idx) => (idx === 0 ? ctx.moveTo(p.x, p.y) : ctx.lineTo(p.x, p.y)));
        ctx.closePath();
        if (viewMode === 'solid') {
          const [r, g, b] = hexToRgb(color);
          ctx.fillStyle = `rgba(${Math.min(255, Math.round(r * light))}, ${Math.min(255, Math.round(g * light))}, ${Math.min(255, Math.round(b * light))}, 0.95)`;
          ctx.fill();
          ctx.strokeStyle = 'rgba(186, 230, 253, 0.35)';
          ctx.lineWidth = 1;
          ctx.stroke();
        } else if (viewMode === 'wireframe') {
          ctx.fillStyle = 'rgba(12, 53, 71, 0.14)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(56, 189, 248, 0.88)';
          ctx.lineWidth = 1.3;
          ctx.stroke();
        } else {
          ctx.fillStyle = 'rgba(15, 76, 92, 0.14)';
          ctx.fill();
          ctx.strokeStyle = 'rgba(45, 212, 191, 0.45)';
          ctx.lineWidth = 1;
          ctx.stroke();
        }
      });

      if (viewMode === 'xray') {
        internals.forEach((c) => drawBox([c.center[0], c.center[1] + bobY, c.center[2]], c.size, c.color, rollX, st.rotY, cx, cy, scale));
        const cgPt = project([-0.78, 0.05 + bobY, 0], rollX, st.rotY, cx, cy, scale);
        const pulse = 8 + Math.sin(st.time * 4) * 3;
        ctx.beginPath();
        ctx.arc(cgPt.x, cgPt.y, pulse + 5, 0, Math.PI * 2);
        ctx.fillStyle = 'rgba(245, 158, 11, 0.25)';
        ctx.fill();
        ctx.beginPath();
        ctx.arc(cgPt.x, cgPt.y, 5, 0, Math.PI * 2);
        ctx.fillStyle = '#fbbf24';
        ctx.fill();
        ctx.font = 'bold 12px "Noto Sans Thai", sans-serif';
        ctx.fillStyle = '#fef3c7';
        ctx.fillText('จุด CG (30–35%)', cgPt.x + 12, cgPt.y - 6);
      }

      animId = requestAnimationFrame(render);
    };

    animId = requestAnimationFrame(render);
    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('resize', resize);
    };
  }, [hullModel, viewMode, autoRotate, buildGeometry]);

  const onDown = (e) => {
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    stateRef.current.isDragging = true;
    stateRef.current.lastX = x;
    stateRef.current.lastY = y;
    stateRef.current.velX = 0;
    stateRef.current.velY = 0;
  };
  const onMove = (e) => {
    if (!stateRef.current.isDragging) return;
    const x = e.touches ? e.touches[0].clientX : e.clientX;
    const y = e.touches ? e.touches[0].clientY : e.clientY;
    const dx = x - stateRef.current.lastX;
    const dy = y - stateRef.current.lastY;
    stateRef.current.rotY += dx * 0.009;
    stateRef.current.rotX = Math.max(-0.55, Math.min(1.0, stateRef.current.rotX + dy * 0.007));
    stateRef.current.velY = dx * 0.0025;
    stateRef.current.velX = dy * 0.0018;
    stateRef.current.lastX = x;
    stateRef.current.lastY = y;
  };
  const onUp = () => {
    stateRef.current.isDragging = false;
  };

  return (
    <canvas
      ref={canvasRef}
      onMouseDown={onDown}
      onMouseMove={onMove}
      onMouseUp={onUp}
      onMouseLeave={onUp}
      onTouchStart={onDown}
      onTouchMove={onMove}
      onTouchEnd={onUp}
      className="w-full h-full cursor-grab active:cursor-grabbing touch-none"
    />
  );
}
