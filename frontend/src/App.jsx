import React, { useState, useEffect, useRef } from "react";
import FileUpload from "./components/FileUpload.jsx";
import ChatBox from "./components/ChatBox.jsx";
import { getUploadInfo } from "./services/api";
import azureLogo from "./assets/azure-logo.webp";

// ── Live network background ──────────────────────────────────
function NetworkCanvas() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    const ctx = canvas.getContext("2d");
    let animId;
    const NODES = 90;

    function resize() {
      canvas.width  = window.innerWidth;
      canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener("resize", resize);

    // Create nodes
    const nodes = Array.from({ length: NODES }, () => ({
      x:  Math.random() * 2000,
      y:  Math.random() * 1400,
      vx: (Math.random() - 0.5) * 0.45,
      vy: (Math.random() - 0.5) * 0.45,
      r:  Math.random() * 2 + 1,
      isGold: Math.random() > 0.72,
    }));

    function draw() {
      const W = canvas.width;
      const H = canvas.height;
      const sx = W / 2000;
      const sy = H / 1400;

      ctx.clearRect(0, 0, W, H);

      // Move nodes
      for (const n of nodes) {
        n.x += n.vx; n.y += n.vy;
        if (n.x < 0 || n.x > 2000) n.vx *= -1;
        if (n.y < 0 || n.y > 1400) n.vy *= -1;
      }

      // Draw connections
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const a = nodes[i], b = nodes[j];
          const dx = (a.x - b.x) * sx;
          const dy = (a.y - b.y) * sy;
          const dist = Math.sqrt(dx * dx + dy * dy);
          if (dist < 160) {
            const alpha = (1 - dist / 160) * 0.32;
            const grad = ctx.createLinearGradient(
              a.x * sx, a.y * sy, b.x * sx, b.y * sy
            );
            grad.addColorStop(0, a.isGold
              ? `rgba(245,166,35,${alpha})`
              : `rgba(0,120,200,${alpha})`
            );
            grad.addColorStop(1, b.isGold
              ? `rgba(245,166,35,${alpha})`
              : `rgba(0,120,200,${alpha})`
            );
            ctx.beginPath();
            ctx.strokeStyle = grad;
            ctx.lineWidth = 0.6;
            ctx.moveTo(a.x * sx, a.y * sy);
            ctx.lineTo(b.x * sx, b.y * sy);
            ctx.stroke();
          }
        }
      }

      // Draw nodes
      for (const n of nodes) {
        const nx = n.x * sx, ny = n.y * sy;
        const color = n.isGold ? "245,166,35" : "0,180,255";
        // Glow
        const grd = ctx.createRadialGradient(nx, ny, 0, nx, ny, n.r * 3.5);
        grd.addColorStop(0, `rgba(${color},0.85)`);
        grd.addColorStop(1, "transparent");
        ctx.beginPath();
        ctx.fillStyle = grd;
        ctx.arc(nx, ny, n.r * 3.5, 0, Math.PI * 2);
        ctx.fill();
        // Core dot
        ctx.beginPath();
        ctx.fillStyle = `rgb(${color})`;
        ctx.arc(nx, ny, n.r, 0, Math.PI * 2);
        ctx.fill();
      }

      animId = requestAnimationFrame(draw);
    }

    draw();

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener("resize", resize);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      id="network-canvas"
    />
  );
}

// ── Main App ─────────────────────────────────────────────────
function App() {
  const [sheetInfo, setSheetInfo] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    getUploadInfo()
      .then((res) => setSheetInfo(res.data ?? null))
      .catch(() => setSheetInfo(null))
      .finally(() => setChecking(false));
  }, []);

  if (checking) {
    return (
      <>
        <NetworkCanvas />
        <div className="app-loading">
          <img src={azureLogo} alt="Azure Power" className="app-loading-logo" />
          <p className="app-loading-text">Loading Plant Intelligence...</p>
        </div>
      </>
    );
  }

  return (
    <>
      <NetworkCanvas />

      <div className="app-page">

        {/* ── Navbar ─────────────────────────────────── */}
        <nav className="navbar">
          <div className="navbar-left">
            <img src={azureLogo} alt="Azure Power" className="navbar-logo" />
            <div className="navbar-divider" />
            <span className="navbar-title">Plant Intelligence Portal</span>
          </div>
          <div className="navbar-right">
            <span className="navbar-tag">☀️ Solar Division</span>
            <span className="navbar-dot" />
          </div>
        </nav>

        {/* ── Hero ───────────────────────────────────── */}
        <div className="hero-banner">
          <div className="hero-content">
            <div className="hero-eyebrow">
              <span className="eyebrow-dot" />
              AI-Powered Data Assistant
            </div>
            <h1 className="hero-title">
              Azure Power<br />Plant Data Chatbot
            </h1>
            <p className="hero-subtitle">
              Upload your plant Excel data and instantly query any value,
              compare units, find averages, and get real-time insights —
              all through a simple conversation.
            </p>
            <div className="hero-stats">
              {sheetInfo ? (
                <>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val blue">{sheetInfo.totalRows}</div>
                    <div className="hero-stat-lbl">Total Rows</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val gold">{sheetInfo.columns?.length}</div>
                    <div className="hero-stat-lbl">Columns</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val green">Live</div>
                    <div className="hero-stat-lbl">Data Status</div>
                  </div>
                </>
              ) : (
                <>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val blue">Ready</div>
                    <div className="hero-stat-lbl">AI Assistant</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val gold">Smart</div>
                    <div className="hero-stat-lbl">Query Engine</div>
                  </div>
                  <div className="hero-stat-card">
                    <div className="hero-stat-val green">Instant</div>
                    <div className="hero-stat-lbl">Insights</div>
                  </div>
                </>
              )}
            </div>
          </div>
        </div>

        {/* ── Body ───────────────────────────────────── */}
        <div className="app-body">
          <FileUpload onUploadSuccess={(data) => setSheetInfo(data)} />

          {sheetInfo && (
            <div className="app-info-banner">
              <span style={{ color: "rgba(255,255,255,0.5)", fontSize: "14px" }}>📄</span>
              <span className="banner-filename">{sheetInfo.fileName}</span>
              <span className="banner-chip">📊 {sheetInfo.totalRows} rows</span>
              <span className="banner-chip">🗂 {sheetInfo.columns?.length} columns</span>
              <span className="banner-chip ready">✅ Ready</span>
            </div>
          )}

          <ChatBox sheetInfo={sheetInfo ?? null} />
        </div>

        {/* ── Footer ─────────────────────────────────── */}
        <footer className="app-footer">
          © 2025 <span>Azure Power</span> · Plant Intelligence Portal · All rights reserved
        </footer>

      </div>
    </>
  );
}

export default App;
