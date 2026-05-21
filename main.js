const canvas = document.getElementById("galaxy");
const ctx = canvas.getContext("2d");

canvas.width = window.innerWidth;
canvas.height = window.innerHeight;

const stars = Array.from({ length: 200 }, () => ({
  x: Math.random() * canvas.width,
  y: Math.random() * canvas.height,
  r: Math.random() * 1.5 + 0.3,
  offset: Math.random() * Math.PI * 2,
}));

let t = 0;

const createPlanet = (angle, dist, r, color) => ({
  angle,
  speed: 2 / dist,
  dist,
  r,
  color,
  trail: [],
});

const planets = [
  createPlanet(0, 60, 5, "#a78bfa"),
  createPlanet(2, 90, 7, "#4ecdc4"),
  createPlanet(4, 125, 10, "#feca57"),
  createPlanet(1, 165, 6, "#ff6b6b"),
  createPlanet(3, 205, 9, "#54a0ff"),
  createPlanet(5, 248, 7, "#ff9ff3"),
  createPlanet(2, 290, 11, "#ff9f43"),
];

const drawStars = () => {
  stars.forEach((star) => {
    const alpha = 0.5 + 0.5 * Math.sin(t + star.offset);
    ctx.beginPath();
    ctx.arc(star.x, star.y, star.r, 0, Math.PI * 2);
    ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
    ctx.fill();
  });
};

const animate = () => {
  ctx.fillStyle = "rgba(0, 0, 0, 1)";
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.save();
  ctx.translate(canvas.width / 2, canvas.height / 2);
  ctx.scale(zoom, zoom);
  ctx.translate(-canvas.width / 2, -canvas.height / 2);
  t += 0.02;
  drawStars();
  drawSun();
  drawPlanets();
  drawHint();
  requestAnimationFrame(animate);
};

const drawPlanets = () => {
  planets.forEach((planet) => {
    planet.angle += planet.speed;
    planet.trail.push({
      x: canvas.width / 2 + Math.cos(planet.angle) * planet.dist,
      y: canvas.height / 2 + Math.sin(planet.angle) * planet.dist,
    });
    if (planet.trail.length > 100) {
      planet.trail.shift();
    }
    planet.trail.forEach((point, i) => {
      const alpha = i / planet.trail.length;
      ctx.beginPath();
      ctx.arc(point.x, point.y, planet.r * 0.3, 0, Math.PI * 2);
      ctx.fillStyle =
        planet.color +
        Math.floor(alpha * 255)
          .toString(16)
          .padStart(2, "00");
      ctx.fill();
    });

    const x = canvas.width / 2 + Math.cos(planet.angle) * planet.dist;
    const y = canvas.height / 2 + Math.sin(planet.angle) * planet.dist;
    ctx.beginPath();
    ctx.arc(x, y, planet.r, 0, Math.PI * 2);
    ctx.fillStyle = planet.color;
    ctx.fill();

    if (planet.hasSaturnRing) {
      ctx.beginPath();
      ctx.ellipse(
        x,
        y,
        planet.r * 2.5,
        planet.r * 0.6,
        planet.angle,
        0,
        Math.PI * 2,
      );
      ctx.strokeStyle = "rgba(201, 168, 76, 0.7)";
      ctx.lineWidth = 3;
      ctx.stroke();
    }
  });
};

const drawSun = () => {
  const cx = canvas.width / 2;
  const cy = canvas.height / 2;

  const gradient = ctx.createRadialGradient(cx, cy, 0, cx, cy, 40);
  gradient.addColorStop(0, "#fff8e0");
  gradient.addColorStop(0.4, "#ffd700");
  gradient.addColorStop(1, "rgba(255, 180, 0, 0");

  ctx.beginPath();
  ctx.arc(cx, cy, 40, 0, Math.PI * 2);
  ctx.fillStyle = gradient;
  ctx.fill();

  ctx.beginPath();
  ctx.arc(cx, cy, 8, 0, Math.PI * 2);
  ctx.fillStyle = "white";
  ctx.fill();
};

const colors = [
  "#ff6b6b",
  "#4ecdc4",
  "#feca57",
  "#54a0ff",
  "#ff9ff3",
  "#a78bfa",
  "#ff9f43",
  "#48dbfb",
];

canvas.addEventListener("click", (e) => {
  const dx = e.clientX - canvas.width / 2;
  const dy = e.clientY - canvas.height / 2;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  const color = colors[Math.floor(Math.random() * colors.length)];
  const r = Math.random() * 8 + 4;
  planets.push(createPlanet(angle, dist, r, color));
  hasInteracted = true;
});

canvas.addEventListener("dblclick", (e) => {
  const dx = e.clientX - canvas.width / 2;
  const dy = e.clientY - canvas.height / 2;
  const dist = Math.sqrt(dx * dx + dy * dy);
  const angle = Math.atan2(dy, dx);
  planets.push({
    ...createPlanet(angle, dist, 18, "#c9a84c"),
    hasSaturnRing: true,
  });
  hasInteracted = true;
});

let hasInteracted = false;

const drawHint = () => {
  if (hasInteracted) return;
  const alpha = 0.5 + 0.5 * Math.sin(t * 2);
  ctx.fillStyle = `rgba(255, 255, 255, ${alpha})`;
  ctx.font = "16px Inter, sans-serif";
  ctx.textAlign = "center";
  ctx.fillText(
    "Click to add planets • Double click for Saturn ",
    canvas.width / 2,
    50,
  );
};

let zoom = 1;

window.addEventListener("wheel", (e) => {
  zoom += e.deltaY * -0.001;
  zoom = Math.min(Math.max(zoom, 0.3), 3);
});

ctx.restore();
animate();
