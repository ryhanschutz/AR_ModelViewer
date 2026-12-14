/**
 * ============================================================================
 * MÓDULO DE COTAS DIMENSIONAIS 3D (js/dimensions.js)
 * ============================================================================
 * Responsável por criar e alternar as etiquetas de dimensões reais (X, Y, Z em mm)
 * ao redor da bounding box do equipamento carregado no <model-viewer>.
 */

window.DimensionOverlay = (function () {
  let visible = false;

  /**
   * Injeta os 3 marcadores dimensionais (Largura X, Altura Y e Comprimento Z)
   * diretamente nos limites métricos da máquina atual.
   *
   * @param {HTMLElement} viewer Elemento <model-viewer id="viewer">
   * @param {Object} dimsMm Objeto { comprimento, largura, altura } em milímetros
   */
  function render(viewer, dimsMm) {
    // Remove cotas anteriores antes de recriar
    viewer.querySelectorAll(".dim-tag").forEach((el) => el.remove());
    if (!dimsMm) return;

    // Conversão de mm para metros (escala 1:1 do glTF)
    const halfX = (dimsMm.largura / 1000) / 2;
    const heightY = dimsMm.altura / 1000;
    const halfZ = (dimsMm.comprimento / 1000) / 2;

    const specs = [
      {
        slot: "hotspot-dim-x",
        label: `L: ${dimsMm.largura} mm`,
        position: `0 ${Math.max(0.02, heightY * 0.05).toFixed(3)} ${(halfZ + 0.04).toFixed(3)}`,
        normal: "0 0 1"
      },
      {
        slot: "hotspot-dim-y",
        label: `A: ${dimsMm.altura} mm`,
        position: `${(halfX + 0.04).toFixed(3)} ${(heightY / 2).toFixed(3)} 0`,
        normal: "1 0 0"
      },
      {
        slot: "hotspot-dim-z",
        label: `C: ${dimsMm.comprimento} mm`,
        position: `${(-halfX - 0.04).toFixed(3)} ${Math.max(0.02, heightY * 0.05).toFixed(3)} 0`,
        normal: "-1 0 0"
      }
    ];

    specs.forEach((item) => {
      const tag = document.createElement("div");
      tag.slot = item.slot;
      tag.className = `dim-tag${visible ? "" : " hidden-dim"}`;
      tag.dataset.position = item.position;
      tag.dataset.normal = item.normal;
      tag.textContent = item.label;
      viewer.appendChild(tag);
    });
  }

  /**
   * Alterna a visibilidade das cotas 3D e atualiza o estado do botão.
   *
   * @param {HTMLElement} viewer Elemento <model-viewer>
   * @param {HTMLButtonElement} btn Botão #btn-toggle-dims
   */
  function toggle(viewer, btn) {
    visible = !visible;
    btn.classList.toggle("active", visible);
    btn.setAttribute("aria-pressed", String(visible));
    btn.textContent = visible ? "Ocultar cotas" : "Exibir cotas";

    viewer.querySelectorAll(".dim-tag").forEach((el) => {
      el.classList.toggle("hidden-dim", !visible);
    });
  }

  return { render, toggle };
})();
