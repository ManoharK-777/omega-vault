class NeuralGrid {
  constructor(canvasId) {
    this.canvas = document.getElementById(canvasId);
    this.ctx = this.canvas.getContext('2d');
    this.particles = [];
    this.connectionDistance = 120;
    this.maxParticles = 65;
    this.mouse = { x: null, y: null, radius: 150 };

    this.init();
    this.animate();

    window.addEventListener('resize', () => this.resize());
    window.addEventListener('mousemove', (e) => this.setMouse(e));
    window.addEventListener('mouseleave', () => this.clearMouse());
  }

  init() {
    this.resize();
    this.particles = [];
    for (let i = 0; i < this.maxParticles; i++) {
      this.particles.push(this.createParticle());
    }
  }

  resize() {
    this.canvas.width = window.innerWidth;
    this.canvas.height = window.innerHeight;
    
    // Scale particles based on screen width
    if (window.innerWidth < 768) {
      this.maxParticles = 30;
      this.connectionDistance = 80;
    } else {
      this.maxParticles = 75;
      this.connectionDistance = 130;
    }
  }

  setMouse(e) {
    this.mouse.x = e.clientX;
    this.mouse.y = e.clientY;
  }

  clearMouse() {
    this.mouse.x = null;
    this.mouse.y = null;
  }

  createParticle() {
    return {
      x: Math.random() * this.canvas.width,
      y: Math.random() * this.canvas.height,
      vx: (Math.random() - 0.5) * 0.6,
      vy: (Math.random() - 0.5) * 0.6,
      radius: Math.random() * 2 + 1,
      // Randomly assign primary cyber-accent colors
      color: Math.random() > 0.35 ? '#00F0FF' : '#FF2E9A',
      pulse: Math.random() * Math.PI
    };
  }

  animate() {
    this.ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);

    // Subtle dark grid overlay for high-tech aesthetic
    this.drawRadarGrid();

    // Update and draw particles
    this.particles.forEach((p) => {
      p.x += p.vx;
      p.y += p.vy;

      // Wrap around edges
      if (p.x < 0 || p.x > this.canvas.width) p.vx = -p.vx;
      if (p.y < 0 || p.y > this.canvas.height) p.vy = -p.vy;

      // Pulse particle glow
      p.pulse += 0.02;
      const pulseRadius = p.radius + Math.sin(p.pulse) * 0.5;

      this.ctx.beginPath();
      this.ctx.arc(p.x, p.y, pulseRadius, 0, Math.PI * 2);
      this.ctx.fillStyle = p.color;
      this.ctx.shadowBlur = p.color === '#00F0FF' ? 8 : 12;
      this.ctx.shadowColor = p.color;
      this.ctx.fill();
      this.ctx.shadowBlur = 0; // reset
    });

    // Draw connections
    this.drawConnections();

    requestAnimationFrame(() => this.animate());
  }

  drawRadarGrid() {
    const spacing = 60;
    this.ctx.strokeStyle = 'rgba(232, 241, 255, 0.015)';
    this.ctx.lineWidth = 1;

    // Vertical lines
    for (let x = 0; x < this.canvas.width; x += spacing) {
      this.ctx.beginPath();
      this.ctx.moveTo(x, 0);
      this.ctx.lineTo(x, this.canvas.height);
      this.ctx.stroke();
    }

    // Horizontal lines
    for (let y = 0; y < this.canvas.height; y += spacing) {
      this.ctx.beginPath();
      this.ctx.moveTo(0, y);
      this.ctx.lineTo(this.canvas.width, y);
      this.ctx.stroke();
    }
  }

  drawConnections() {
    for (let i = 0; i < this.particles.length; i++) {
      const p1 = this.particles[i];

      // Connection to mouse
      if (this.mouse.x !== null) {
        const dx = p1.x - this.mouse.x;
        const dy = p1.y - this.mouse.y;
        const dist = Math.sqrt(dx * dx + dy * dy);
        
        if (dist < this.mouse.radius) {
          const alpha = (1 - dist / this.mouse.radius) * 0.25;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(this.mouse.x, this.mouse.y);
          this.ctx.strokeStyle = `rgba(0, 240, 255, ${alpha})`;
          this.ctx.lineWidth = 1.2;
          this.ctx.stroke();
        }
      }

      // Connection to other particles
      for (let j = i + 1; j < this.particles.length; j++) {
        const p2 = this.particles[j];
        const dx = p1.x - p2.x;
        const dy = p1.y - p2.y;
        const dist = Math.sqrt(dx * dx + dy * dy);

        if (dist < this.connectionDistance) {
          const alpha = (1 - dist / this.connectionDistance) * 0.12;
          this.ctx.beginPath();
          this.ctx.moveTo(p1.x, p1.y);
          this.ctx.lineTo(p2.x, p2.y);
          // Blended color mapping
          const strokeStyle = p1.color === '#FF2E9A' || p2.color === '#FF2E9A' 
            ? `rgba(255, 46, 154, ${alpha})`
            : `rgba(0, 240, 255, ${alpha})`;
          
          this.ctx.strokeStyle = strokeStyle;
          this.ctx.lineWidth = 0.8;
          this.ctx.stroke();
        }
      }
    }
  }
}

// Initialise matrix connection grid background on boot
document.addEventListener('DOMContentLoaded', () => {
  new NeuralGrid('neural-grid-canvas');
});
