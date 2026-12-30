import React, { useState, useRef } from "react";
import JsodiqTerminal from "./JsodiqTerminal";

// Ganti PIN sesuai keinginanmu sebelum deploy ke Vercel
const ADMIN_PIN = "8888";
const INVESTOR_PIN = "1234";

export default function App() {
  const [role, setRole] = useState(
    () => localStorage.getItem("jsodiq_role") || "",
  );
  const [pin, setPin] = useState("");
  const [error, setError] = useState("");
  const [isHovered, setIsHovered] = useState(false);
  const [isFocused, setIsFocused] = useState(false);
  const [tilt, setTilt] = useState({ rx: 0, ry: 0 });
  const cardRef = useRef(null);

  const handleMove = (clientX, clientY) => {
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const x = clientX - rect.left;
    const y = clientY - rect.top;
    const midX = rect.width / 2;
    const midY = rect.height / 2;
    const ry = ((x - midX) / midX) * 7;
    const rx = -((y - midY) / midY) * 7;
    setTilt({ rx, ry });
  };

  const handleResetTilt = () => {
    setIsHovered(false);
    setTilt({ rx: 0, ry: 0 });
  };

  const handleLogin = (e) => {
    e.preventDefault();
    if (pin === ADMIN_PIN) {
      localStorage.setItem("jsodiq_role", "ADMIN");
      setRole("ADMIN");
      setError("");
    } else if (pin === INVESTOR_PIN) {
      localStorage.setItem("jsodiq_role", "USER");
      setRole("USER");
      setError("");
    } else {
      setError("PIN tidak valid. Periksa kembali.");
    }
  };

  const handleLogout = () => {
    localStorage.removeItem("jsodiq_role");
    setRole("");
    setPin("");
    setError("");
  };

  if (role) {
    return <JsodiqTerminal role={role} onLogout={handleLogout} />;
  }

  return (
    <div style={styles.container}>
      <style>{`
        @keyframes spinGlow {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
        @keyframes pulseGlow {
          0%, 100% { opacity: 0.5; }
          50% { opacity: 1; }
        }
        .login-btn:hover {
          transform: translateY(-2px) scale(1.015);
          box-shadow: 0 0 28px rgba(16, 185, 129, 0.55), 0 0 12px rgba(6, 182, 212, 0.4) !important;
        }
        .login-btn:active {
          transform: translateY(0) scale(0.99);
        }
        .pin-input:focus {
          border-color: #22d3ee !important;
          box-shadow: 0 0 18px rgba(34, 211, 238, 0.45), inset 0 0 10px rgba(16, 185, 129, 0.15) !important;
        }
      `}</style>

      {/* Ambient glow background */}
      <div style={styles.bgGlowLeft} />
      <div style={styles.bgGlowRight} />

      {/* Outer perspective & animated neon border wrapper */}
      <div
        ref={cardRef}
        onMouseEnter={() => setIsHovered(true)}
        onMouseMove={(e) => handleMove(e.clientX, e.clientY)}
        onMouseLeave={handleResetTilt}
        onTouchStart={() => setIsHovered(true)}
        onTouchMove={(e) => {
          if (e.touches && e.touches[0]) {
            handleMove(e.touches[0].clientX, e.touches[0].clientY);
          }
        }}
        onTouchEnd={handleResetTilt}
        style={{
          ...styles.borderWrap,
          transform: `perspective(900px) rotateX(${tilt.rx}deg) rotateY(${tilt.ry}deg) scale(${
            isHovered || isFocused ? 1.02 : 1
          })`,
          boxShadow:
            isHovered || isFocused
              ? "0 0 40px rgba(16, 185, 129, 0.35), 0 0 70px rgba(6, 182, 212, 0.22)"
              : "0 20px 50px rgba(0, 0, 0, 0.6)",
        }}
      >
        <div
          style={{
            ...styles.rotatingBorder,
            animationDuration: isHovered || isFocused ? "3s" : "6.5s",
            opacity: isHovered || isFocused ? 1 : 0.72,
          }}
        />

        <div style={styles.card}>
          <div style={styles.badge}>SECURE ACCESS</div>
          <h1 style={styles.title}>JSODIQ888 TERMINAL</h1>
          <p style={styles.subtitle}>
            Masukkan PIN akses untuk memantau atau mengontrol EA MT5 real-time
          </p>

          <form onSubmit={handleLogin} style={styles.form}>
            <input
              type="password"
              inputMode="numeric"
              placeholder="Masukkan PIN..."
              value={pin}
              onChange={(e) => {
                setPin(e.target.value);
                if (error) setError("");
              }}
              onFocus={() => setIsFocused(true)}
              onBlur={() => setIsFocused(false)}
              className="pin-input"
              style={styles.input}
              autoFocus
            />

            {error && <div style={styles.error}>{error}</div>}

            <button type="submit" className="login-btn" style={styles.button}>
              MASUK TERMINAL
            </button>
          </form>

          <div style={styles.footer}>
            <span>• ADMIN: Kontrol penuh (ON/OFF/CLOSE ALL)</span>
            <span>• USER: Monitor read-only (Investor)</span>
          </div>
        </div>
      </div>
    </div>
  );
}

const styles = {
  container: {
    minHeight: "100vh",
    backgroundColor: "#060b14",
    backgroundImage:
      "radial-gradient(circle at 50% 0%, rgba(16, 185, 129, 0.14), transparent 60%)",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    padding: "20px",
    fontFamily: "Inter, system-ui, -apple-system, sans-serif",
    position: "relative",
    overflow: "hidden",
    boxSizing: "border-box",
  },
  bgGlowLeft: {
    position: "absolute",
    top: "-120px",
    left: "-120px",
    width: "340px",
    height: "340px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(16,185,129,0.22), transparent 70%)",
    filter: "blur(40px)",
    animation: "pulseGlow 5s ease-in-out infinite",
    pointerEvents: "none",
  },
  bgGlowRight: {
    position: "absolute",
    bottom: "-120px",
    right: "-120px",
    width: "360px",
    height: "360px",
    borderRadius: "50%",
    background:
      "radial-gradient(circle, rgba(6,182,212,0.22), transparent 70%)",
    filter: "blur(40px)",
    animation: "pulseGlow 6s ease-in-out infinite",
    pointerEvents: "none",
  },
  borderWrap: {
    position: "relative",
    width: "100%",
    maxWidth: "384px",
    padding: "2px",
    borderRadius: "18px",
    overflow: "hidden",
    transition: "transform 0.18s ease-out, box-shadow 0.25s ease",
    zIndex: 2,
  },
  rotatingBorder: {
    position: "absolute",
    inset: "-80%",
    background:
      "conic-gradient(from 0deg, transparent 0deg, #10b981 70deg, #22d3ee 140deg, transparent 210deg, #10b981 290deg, transparent 360deg)",
    animation: "spinGlow 6s linear infinite",
    pointerEvents: "none",
  },
  card: {
    position: "relative",
    backgroundColor: "#0b1220",
    borderRadius: "16px",
    padding: "32px 28px",
    textAlign: "center",
    boxSizing: "border-box",
    zIndex: 1,
  },
  badge: {
    display: "inline-block",
    padding: "4px 12px",
    borderRadius: "999px",
    backgroundColor: "rgba(16, 185, 129, 0.12)",
    color: "#34d399",
    fontSize: "11px",
    fontWeight: "700",
    letterSpacing: "1.2px",
    marginBottom: "14px",
    border: "1px solid rgba(16, 185, 129, 0.3)",
  },
  title: {
    color: "#f8fafc",
    fontSize: "22px",
    fontWeight: "800",
    margin: "0 0 8px 0",
    letterSpacing: "0.5px",
  },
  subtitle: {
    color: "#94a3b8",
    fontSize: "13px",
    lineHeight: "1.5",
    margin: "0 0 24px 0",
  },
  form: {
    display: "flex",
    flexDirection: "column",
    gap: "12px",
  },
  input: {
    width: "100%",
    boxSizing: "border-box",
    padding: "12px 14px",
    borderRadius: "10px",
    backgroundColor: "#060b14",
    border: "1px solid #334155",
    color: "#f8fafc",
    fontSize: "16px",
    letterSpacing: "3px",
    textAlign: "center",
    outline: "none",
    transition: "all 0.2s ease",
  },
  error: {
    color: "#f87171",
    fontSize: "12px",
    fontWeight: "600",
  },
  button: {
    padding: "12px",
    borderRadius: "10px",
    background: "linear-gradient(90deg, #10b981 0%, #22d3ee 100%)",
    color: "#022c22",
    fontSize: "13px",
    fontWeight: "800",
    letterSpacing: "0.8px",
    border: "none",
    cursor: "pointer",
    marginTop: "4px",
    transition: "all 0.2s ease",
    boxShadow: "0 0 18px rgba(16, 185, 129, 0.3)",
  },
  footer: {
    marginTop: "22px",
    paddingTop: "16px",
    borderTop: "1px solid #1e293b",
    display: "flex",
    flexDirection: "column",
    gap: "4px",
    fontSize: "11px",
    color: "#64748b",
  },
};
