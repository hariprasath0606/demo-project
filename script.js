const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

function renderSetupScreen() {
  ctx.clearRect(0, 0, canvas.width, canvas.height);

  // Background
  ctx.fillStyle = "#1e293b";
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Title
  ctx.fillStyle = "#f8fafc";
  ctx.font = "bold 40px system-ui, sans-serif";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.fillText("NUMBER BRIDGE", canvas.width / 2, canvas.height / 2 - 20);

  // Subtitle
  ctx.fillStyle = "#94a3b8";
  ctx.font = "18px system-ui, sans-serif";
  ctx.fillText("Phase 1: Project Setup Ready", canvas.width / 2, canvas.height / 2 + 28);
}

renderSetupScreen();
