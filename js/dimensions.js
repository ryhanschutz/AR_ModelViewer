/**
 * ETAPA 3 — Desenvolvedor 3 (JavaScript & Lógica)
 * Responsabilidades:
 * - Controlar o botão #toggle-dimensions ("Exibir/Ocultar Cotas 3D").
 * - Calcular e posicionar as cotas reais (X, Y, Z em mm) na bounding box do modelo 3D no #viewer.
 */

const viewerEl = document.getElementById("viewer");
const toggleDimensionsBtn = document.getElementById("toggle-dimensions");

let dimensionsVisible = true;

/**
 * Garante que os 3 hotspots de cota (X, Y, Z) existam dentro do <model-viewer>.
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
 * Atualiza a posição e o texto de um hotspot de cota com segurança.
 */
function setDimensionHotspot(slotName, positionStr, labelText) {
  const el = viewerEl.querySelector(`[slot="${slotName}"]`);
  if (!el) return;

  el.textContent = labelText;
  el.setAttribute("data-position", positionStr);

  if (typeof viewerEl.updateHotspot === "function") {
    try {
      viewerEl.updateHotspot({
        name: slotName,
        position: positionStr
      });
    } catch (_) {
      // Fallback: data-position já foi atualizado no elemento
    }
  }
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

  // Cota X (Comprimento - base frontal)
  setDimensionHotspot(
    "hotspot-dim-x",
    `${center.x} ${center.y - y2} ${center.z + z2}`,
    `C: ${lengthMm} mm`
  );

  // Cota Y (Altura - lateral direita)
  setDimensionHotspot(
    "hotspot-dim-y",
    `${center.x + x2} ${center.y} ${center.z + z2}`,
    `A: ${heightMm} mm`
  );

  // Cota Z (Largura - lateral esquerda)
  setDimensionHotspot(
    "hotspot-dim-z",
    `${center.x - x2} ${center.y - y2} ${center.z}`,
    `L: ${widthMm} mm`
  );

  applyDimensionsVisibility();
}

/**
 * Exibe ou oculta as cotas 3D e sincroniza o estado visual do botão #toggle-dimensions.
 */
function applyDimensionsVisibility() {
  if (!viewerEl) return;

  viewerEl.querySelectorAll(".hotspot-dim").forEach((el) => {
    el.style.display = dimensionsVisible ? "block" : "none";
  });

  if (toggleDimensionsBtn) {
    toggleDimensionsBtn.setAttribute("aria-pressed", String(dimensionsVisible));
    toggleDimensionsBtn.classList.toggle("is-active", dimensionsVisible);

    const labelSpan = toggleDimensionsBtn.querySelector("span");
    if (labelSpan) {
      labelSpan.textContent = dimensionsVisible ? "Ocultar Cotas 3D" : "Exibir Cotas 3D";
    } else {
      toggleDimensionsBtn.textContent = dimensionsVisible ? "Ocultar Cotas 3D" : "Exibir Cotas 3D";
    }
  }
}

// Dispara sempre que um modelo .glb termina de carregar
viewerEl?.addEventListener("load", updateBoundingBoxDimensions);

// Alterna visibilidade das cotas ao clicar no botão
toggleDimensionsBtn?.addEventListener("click", () => {
  dimensionsVisible = !dimensionsVisible;
  applyDimensionsVisibility();
});