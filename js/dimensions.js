/**
 * ETAPA 3 — Desenvolvedor 3 (JavaScript & Lógica)
 * Responsabilidades:
 * - Implementar o controle do botão #btn-toggle-dims ("Exibir/Ocultar Cotas").
 * - Desenhar/exibir as cotas reais (X, Y, Z em mm) ao redor da bounding box do modelo 3D no #viewer.
 */



const viewerEl = document.getElementById("viewer");
const toggleDimensionsBtn = document.getElementById("toggle-dimensions");

let dimensionsVisible = true;

/**
 * Cria os 3 hotspots de cota (X, Y, Z) dentro do <model-viewer> se ainda não existirem.
 */
function ensureDimensionHotspots() {
  if (!viewerEl) return;

  ["hotspot-dim-x", "hotspot-dim-y", "hotspot-dim-z"].forEach((slot) => {
    if (!viewerEl.querySelector(`[slot="${slot}"]`)) {
      const btn = document.createElement("button");
      btn.className = "hotspot-dim";
      btn.setAttribute("slot", slot);
      btn.setAttribute("data-position", "0 0 0");
      btn.setAttribute("data-normal", "0 1 0");
      btn.setAttribute("type", "button");
      btn.textContent = "-- mm";
      viewerEl.appendChild(btn);
    }
  });
}

/**
 * Lê as dimensões da bounding box do modelo atual (em metros),
 * converte para milímetros e posiciona as cotas X, Y e Z ao redor do modelo.
 */
function updateBoundingBoxDimensions() {
  if (!viewerEl || typeof viewerEl.getDimensions !== "function") return;

  ensureDimensionHotspots();

  const center = viewerEl.getBoundingBoxCenter();
  const size = viewerEl.getDimensions();

  const x2 = size.x / 2;
  const y2 = size.y / 2;
  const z2 = size.z / 2;

  // Conversão de metros (padrão glTF/model-viewer) para milímetros
  const lengthMm = Math.round(size.x * 1000);
  const heightMm = Math.round(size.y * 1000);
  const widthMm = Math.round(size.z * 1000);

  // Cota X (Comprimento)
  viewerEl.updateHotspot({
    name: "hotspot-dim-x",
    position: `${center.x} ${center.y - y2} ${center.z + z2}`
  });
  const dimX = viewerEl.querySelector('[slot="hotspot-dim-x"]');
  if (dimX) dimX.textContent = `C: ${lengthMm} mm`;

  // Cota Y (Altura)
  viewerEl.updateHotspot({
    name: "hotspot-dim-y",
    position: `${center.x + x2} ${center.y} ${center.z + z2}`
  });
  const dimY = viewerEl.querySelector('[slot="hotspot-dim-y"]');
  if (dimY) dimY.textContent = `A: ${heightMm} mm`;

  // Cota Z (Largura)
  viewerEl.updateHotspot({
    name: "hotspot-dim-z",
    position: `${center.x - x2} ${center.y - y2} ${center.z}`
  });
  const dimZ = viewerEl.querySelector('[slot="hotspot-dim-z"]');
  if (dimZ) dimZ.textContent = `L: ${widthMm} mm`;

  applyDimensionsVisibility();
}

/**
 * Exibe ou oculta as cotas 3D e atualiza o texto do botão.
 */
function applyDimensionsVisibility() {
  if (!viewerEl) return;

  viewerEl.querySelectorAll(".hotspot-dim").forEach((el) => {
    el.style.display = dimensionsVisible ? "block" : "none";
  });

  if (toggleDimensionsBtn) {
    toggleDimensionsBtn.textContent = dimensionsVisible
      ? "Ocultar Cotas 3D"
      : "Exibir Cotas 3D";
  }
}

// Dispara sempre que um modelo .glb termina de carregar
viewerEl?.addEventListener("load", updateBoundingBoxDimensions);

// Alterna visibilidade das cotas
toggleDimensionsBtn?.addEventListener("click", () => {
  dimensionsVisible = !dimensionsVisible;
  applyDimensionsVisibility();
});