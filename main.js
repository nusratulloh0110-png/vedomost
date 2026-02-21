// Reveal on scroll with Stagger
const observer = new IntersectionObserver((entries) => {
  entries.forEach((entry) => {
    if (entry.isIntersecting) {
      entry.target.classList.add("show");
      // Optional: Stop observing once shown for better performance
      // observer.unobserve(entry.target); 
    }
  });
}, { threshold: 0.1, rootMargin: "0px 0px -50px 0px" });

document.querySelectorAll(".reveal").forEach(el => observer.observe(el));

// Parallax Effect for Background Elements
window.addEventListener("scroll", () => {
  const scrolled = window.scrollY;
  const parallaxEls = document.querySelectorAll(".parallax");
  parallaxEls.forEach(el => {
    const speed = el.dataset.speed || 0.5;
    el.style.transform = `translateY(${scrolled * speed}px)`;
  });

  // Subtle parallax for blobs
  const blobs = document.querySelectorAll(".blob");
  blobs.forEach(blob => {
    blob.style.transform = `translateY(${scrolled * 0.2}px)`;
  });
});

// Magnetic Buttons
document.querySelectorAll(".magnet").forEach((el) => {
  el.addEventListener("mousemove", (ev) => {
    const r = el.getBoundingClientRect();
    const x = ev.clientX - (r.left + r.width / 2);
    const y = ev.clientY - (r.top + r.height / 2);
    // Stronger magnetic pull for "premium" feel
    el.style.transform = `translate(${x * 0.25}px, ${y * 0.35}px)`;
  });
  el.addEventListener("mouseleave", () => { el.style.transform = ""; });
});

// 3D Tilt Effect - Enhanced
const tilt = document.getElementById("tiltCard");
if (tilt) {
  const strength = 15; // Increased strength
  tilt.addEventListener("mousemove", (e) => {
    const r = tilt.getBoundingClientRect();
    const px = (e.clientX - r.left) / r.width;
    const py = (e.clientY - r.top) / r.height;
    const rx = (py - 0.5) * -strength;
    const ry = (px - 0.5) * strength;

    tilt.style.transform = `rotateX(${rx}deg) rotateY(${ry}deg) scale(1.02)`;
    tilt.style.setProperty("--mx", `${px * 100}%`);
    tilt.style.setProperty("--my", `${py * 100}%`);
  });
  tilt.addEventListener("mouseleave", () => {
    tilt.style.transform = "";
  });
}

// Canvas FX - Subtle "Deep Space" Particles
const c = document.getElementById("fx");
if (c) {
  const ctx = c.getContext("2d", { alpha: true });
  let W = 0, H = 0, DPR = Math.min(2, window.devicePixelRatio || 1);

  function resize() {
    W = window.innerWidth; H = window.innerHeight;
    DPR = Math.min(2, window.devicePixelRatio || 1);
    c.width = Math.floor(W * DPR);
    c.height = Math.floor(H * DPR);
    c.style.width = W + "px";
    c.style.height = H + "px";
    ctx.setTransform(DPR, 0, 0, DPR, 0, 0);
  }
  window.addEventListener("resize", resize);
  resize();

  // Premium Palette
  const palette = [
    [109, 40, 217], // Purple
    [6, 182, 212],  // Cyan
    [244, 63, 94],  // Rose
    [16, 185, 129]  // Emerald
  ];

  const dots = Array.from({ length: 60 }, () => {
    const p = palette[(Math.random() * palette.length) | 0];
    return {
      x: Math.random() * W,
      y: Math.random() * H,
      vx: (Math.random() - 0.5) * 0.3,
      vy: (Math.random() - 0.5) * 0.3,
      r: Math.random() * 2,
      p,
      alpha: Math.random() * 0.5 + 0.1
    };
  });

  let mouse = { x: W * 0.5, y: H * 0.5, on: false };
  window.addEventListener("pointermove", (e) => { mouse.x = e.clientX; mouse.y = e.clientY; mouse.on = true; });
  window.addEventListener("pointerleave", () => { mouse.on = false; });

  function loop() {
    ctx.clearRect(0, 0, W, H);

    // Mouse Glow
    if (mouse.on) {
      const g = ctx.createRadialGradient(mouse.x, mouse.y, 0, mouse.x, mouse.y, 600);
      g.addColorStop(0, "rgba(255,255,255,0.03)");
      g.addColorStop(1, "rgba(255,255,255,0)");
      ctx.fillStyle = g;
      ctx.fillRect(0, 0, W, H);
    }

    for (constd of dots) {
      d.x += d.vx; d.y += d.vy;

      // Mouse Repel
      if (mouse.on) {
        const dx = d.x - mouse.x;
        const dy = d.y - mouse.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 200) {
          const force = (200 - dist) / 200;
          d.x += (dx / dist) * force * 1.5;
          d.y += (dy / dist) * force * 1.5;
        }
      }

      if (d.x < -50) d.x = W + 50;
      if (d.x > W + 50) d.x = -50;
      if (d.y < -50) d.y = H + 50;
      if (d.y > H + 50) d.y = -50;
    }

    // Draw Particles
    for (const d of dots) {
      ctx.beginPath();
      ctx.fillStyle = `rgba(${d.p[0]},${d.p[1]},${d.p[2]},${d.alpha})`;
      ctx.arc(d.x, d.y, d.r, 0, Math.PI * 2);
      ctx.fill();
    }

    // Connections
    ctx.lineWidth = 0.5;
    for (let i = 0; i < dots.length; i++) {
      for (let j = i + 1; j < dots.length; j++) {
        const a = dots[i], b = dots[j];
        const dx = a.x - b.x, dy = a.y - b.y;
        const dist = Math.hypot(dx, dy);
        if (dist < 120) {
          ctx.beginPath();
          ctx.strokeStyle = `rgba(255,255,255,${(1 - dist / 120) * 0.08})`; // Very subtle lines
          ctx.moveTo(a.x, a.y);
          ctx.lineTo(b.x, b.y);
          ctx.stroke();
        }
      }
    }

    requestAnimationFrame(loop);
  }
  loop();
}

// Lead Form Submit Logic
const form = document.getElementById("leadForm");
const statusEl = document.getElementById("status");
const btn = document.getElementById("submitBtn");

function setStatus(text, ok) {
  statusEl.textContent = text || "";
  statusEl.className = "status " + (ok ? "ok" : "bad");
}

if (form) {
  form.addEventListener("submit", async (e) => {
    e.preventDefault();

    const payload = {
      name: document.getElementById("name").value.trim(),
      contact: document.getElementById("contact").value.trim(),
      note: document.getElementById("note").value.trim(),
    };

    if (!payload.contact) return setStatus("Please enter your contact (Telegram/Instagram).", false);

    btn.disabled = true;
    // Animate button state
    const originalBtnText = btn.innerHTML;
    btn.innerHTML = "<span>Sending...</span>";
    setStatus("", true);

    try {
      const res = await fetch("/.netlify/functions/lead", {
        method: "POST",
        headers: { "Content-Type": "application/json; charset=utf-8" },
        body: JSON.stringify(payload),
      });
      const data = await res.json().catch(() => null);

      if (res.ok && data?.ok) {
        setStatus("Done! Request sent.", true);
        form.reset();
        btn.innerHTML = "<span>Sent!</span><i>✓</i>";
        setTimeout(() => { btn.innerHTML = originalBtnText; btn.disabled = false; }, 3000);
      } else {
        setStatus("Sending error.", false);
        console.log("Server:", data);
        btn.innerHTML = originalBtnText;
        btn.disabled = false;
      }
    } catch {
      setStatus("No connection to server.", false);
      btn.innerHTML = originalBtnText;
      btn.disabled = false;
    }
  });
}