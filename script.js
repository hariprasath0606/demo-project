const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function renderInitialScreen() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  const gradient = ctx.createLinearGradient(0, 0, 0, canvas.height);
  gradient.addColorStop(0, "#1e293b");
  gradient.addColorStop(1, "#0f172a");
  ctx.fillStyle = gradient;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title text
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 48px system-ui, -apple-system, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NUMBER BRIDGE", canvas.width / 2, canvas.height / 2 - 24);

  // Subtitle
  ctx.fillStyle = "#94a3b8";
  ctx.font = "20px system-ui, -apple-system, sans-serif";
  ctx.fillText("Phase 1: Project Setup Ready", canvas.width / 2, canvas.height / 2 + 28);
}

renderInitialScreen();
