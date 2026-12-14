/**
 * ============================================================================
 * CONTROLADOR PRINCIPAL — DIMENSIONADOR INDUSTRIAL WEBAR (js/app.js)
 * ============================================================================
 * 1. Carrega data/machines.json via fetch().
 * 2. Popula o seletor de máquinas, pílulas rápidas, palco de estúdio e ficha técnica.
 * 3. Valida compatibilidade física (C x L x A + folga de segurança).
 * 4. Gerencia hotspots 3D, reset de câmera e modal QR Code para AR mobile.
 */

document.addEventListener("DOMContentLoaded", () => {
  const viewer = document.getElementById("viewer");
  const loaderFill = document.getElementById("loader-fill");
  const machineSelect = document.getElementById("machine-select");
  const machinePills = document.getElementById("machine-pills");

  // Elementos da legenda editorial de estúdio
  const heroCode = document.getElementById("hero-model-code");
  const heroName = document.getElementById("hero-model-name");
  const heroCategory = document.getElementById("hero-model-category");

  // Controles do palco 3D e Câmera AR Universal (Tablets)
  const studioStage = document.querySelector(".studio-stage");
  const cameraFeed = document.getElementById("camera-feed");
  const btnCameraAr = document.getElementById("btn-camera-ar");
  const btnToggleDims = document.getElementById("btn-toggle-dims");
  const btnResetView = document.getElementById("btn-reset-view");
  const hotspotCard = document.getElementById("hotspot-card");
  const hotspotTitle = document.getElementById("hotspot-title");
  const hotspotDesc = document.getElementById("hotspot-desc");
  const btnCloseHotspot = document.getElementById("btn-close-hotspot");

  // Validador de envelope físico
  const clearanceNote = document.getElementById("clearance-note");
  const inputLength = document.getElementById("input-length");
  const inputWidth = document.getElementById("input-width");
  const inputHeight = document.getElementById("input-height");
  const btnValidate = document.getElementById("btn-validate");
  const statusBadge = document.getElementById("status-badge");

  // Ficha técnica
  const specIdTag = document.getElementById("spec-id-tag");
  const specsPanel = document.getElementById("specs-panel");

  // Modal QR Code AR
  const btnQrAr = document.getElementById("btn-qr-ar");
  const qrModal = document.getElementById("qr-modal");
  const btnCloseQr = document.getElementById("btn-close-qr");
  const qrImg = document.getElementById("qr-img");
  const qrUrlText = document.getElementById("qr-url-text");

  let catalog = [];
  let safetyMarginMm = 100;
  let activeMachine = null;

  /**
   * Extrai um código curto marcante para o título de estúdio (ex: "PLC300", "W50", "SSW900").
   */
  function getShortCode(machine) {
    if (machine.id.includes("plc300")) return "PLC300";
    if (machine.id.includes("w50")) return "W50";
    if (machine.id.includes("ssw900")) return "SSW900";
    return machine.id.toUpperCase();
  }

  /**
   * Carrega a base técnica data/machines.json e inicializa a interface.
   */
  async function initCatalog() {
    try {
      const response = await fetch("data/machines.json");
      if (!response.ok) throw new Error(`HTTP ${response.status}`);
      const data = await response.json();

      catalog = data.equipamentos || [];
      safetyMarginMm = Number(data.folgaSegurancaMm ?? 100);
      clearanceNote.textContent = `Folga: +${safetyMarginMm} mm`;

      populateSelectors();

      // Inicia exibindo o PLC300 (ou o primeiro item do catálogo)
      const initial = catalog.find((m) => m.id === "weg-plc300") || catalog[0];
      if (initial) {
        selectMachine(initial.id);
      }
    } catch (err) {
      statusBadge.className = "status-result status-error";
      statusBadge.textContent = "Não foi possível carregar data/machines.json. Sirva o projeto via HTTP (ex: Live Server ou GitHub Pages).";
      console.error("Erro ao carregar catálogo:", err);
    }
  }

  /**
   * Preenche o <select> e as pílulas rápidas de troca de equipamento.
   */
  function populateSelectors() {
    machineSelect.innerHTML = "";
    machinePills.innerHTML = "";

    catalog.forEach((m) => {
      const opt = document.createElement("option");
      opt.value = m.id;
      opt.textContent = m.nome;
      machineSelect.appendChild(opt);

      const pill = document.createElement("button");
      pill.type = "button";
      pill.className = "quick-pill";
      pill.dataset.id = m.id;
      const code = getShortCode(m);
      if (m.imagem) {
        pill.innerHTML = `<img src="${m.imagem}" alt="${m.nome}" class="quick-pill-thumb" loading="lazy" /><span>${code}</span>`;
      } else {
        pill.textContent = code;
      }
      pill.addEventListener("click", () => selectMachine(m.id));
      machinePills.appendChild(pill);
    });
  }

  /**
   * Atualiza palco 3D, legenda editorial, hotspots, cotas e ficha técnica.
   * @param {string} machineId ID do equipamento em data/machines.json
   */
  function selectMachine(machineId) {
    const machine = catalog.find((m) => m.id === machineId);
    if (!machine) return;

    activeMachine = machine;
    machineSelect.value = machine.id;

    // Atualiza destaque das pílulas
    machinePills.querySelectorAll(".quick-pill").forEach((p) => {
      p.classList.toggle("active", p.dataset.id === machine.id);
    });

    // Atualiza legenda de estúdio
    heroCode.textContent = getShortCode(machine);
    heroName.textContent = machine.nome;
    heroCategory.textContent = machine.categoria;

    // Carrega arquivo .glb e reseta câmera
    viewer.setAttribute("src", machine.modeloGlb);
    viewer.cameraOrbit = "25deg 72deg auto";
    viewer.cameraTarget = "auto auto auto";

    // Atualiza ficha técnica
    renderSpecs(machine);

    // Atualiza hotspots 3D e cotas dimensionais
    renderHotspots(machine.hotspots || []);
    if (window.DimensionOverlay) {
      window.DimensionOverlay.render(viewer, machine.dimensoesMm);
    }

    // Oculta popover antigo e reinicia validação se já houver valores digitados
    hotspotCard.classList.add("hidden");
    if (inputLength.value && inputWidth.value && inputHeight.value) {
      validateEnvelope();
    } else {
      statusBadge.className = "status-result status-neutral";
      statusBadge.textContent = "Informe as medidas livres da base ou painel para verificar a instalação.";
    }
  }

  /**
   * Renderiza os dados técnicos reais no painel direito.
   */
  function renderSpecs(machine) {
    specIdTag.textContent = machine.id;
    const d = machine.dimensoesMm;

    const rows = [
      { label: "Potência", value: machine.potencia },
      { label: "Tensão", value: machine.tensao },
      { label: "Grau de Proteção", value: machine.grauProtecao },
      { label: "Peso Líquido", value: `${machine.pesoKg} kg` },
      {
        label: "Dimensões Reais (C × L × A)",
        value: `${d.comprimento} × ${d.largura} × ${d.altura} mm`,
        full: true
      }
    ];

    specsPanel.innerHTML = "";
    rows.forEach((r) => {
      const div = document.createElement("div");
      div.className = r.full ? "spec-row full" : "spec-row";
      div.innerHTML = `<dt>${r.label}</dt><dd>${r.value}</dd>`;
      specsPanel.appendChild(div);
    });
  }

  /**
   * Injeta os hotspots interativos no <model-viewer>.
   */
  function renderHotspots(hotspots) {
    viewer.querySelectorAll(".hotspot-pin").forEach((el) => el.remove());

    hotspots.forEach((hs, idx) => {
      const btn = document.createElement("button");
      btn.type = "button";
      btn.slot = `hotspot-${hs.id}`;
      btn.className = "hotspot-pin";
      btn.dataset.position = hs.posicao;
      btn.dataset.normal = hs.normal;
      btn.innerHTML = `<span class="hotspot-num">${idx + 1}</span><span>${hs.titulo}</span>`;

      btn.addEventListener("click", () => {
        viewer.querySelectorAll(".hotspot-pin").forEach((p) => p.classList.remove("active"));
        btn.classList.add("active");
        hotspotTitle.textContent = hs.titulo;
        hotspotDesc.textContent = hs.descricao;
        hotspotCard.classList.remove("hidden");
      });

      viewer.appendChild(btn);
    });
  }

  /**
   * Validador de Envelope Físico: compara o espaço livre informado pelo usuário
   * contra as dimensões do equipamento somadas à folga de segurança (mm).
   */
  function validateEnvelope() {
    if (!activeMachine) return;

    const freeL = Number(inputLength.value);
    const freeW = Number(inputWidth.value);
    const freeH = Number(inputHeight.value);

    if (freeL <= 0 || freeW <= 0 || freeH <= 0) {
      statusBadge.className = "status-result status-error";
      statusBadge.textContent = "Preencha Comprimento, Largura e Altura com valores maiores que zero.";
      return;
    }

    const d = activeMachine.dimensoesMm;
    const reqL = d.comprimento + safetyMarginMm;
    const reqW = d.largura + safetyMarginMm;
    const reqH = d.altura + safetyMarginMm;

    const diffL = freeL - reqL;
    const diffW = freeW - reqW;
    const diffH = freeH - reqH;

    const issues = [];
    if (diffL < 0) issues.push(`Comprimento excede em ${Math.abs(diffL)} mm`);
    if (diffW < 0) issues.push(`Largura excede em ${Math.abs(diffW)} mm`);
    if (diffH < 0) issues.push(`Altura excede em ${Math.abs(diffH)} mm`);

    if (issues.length === 0) {
      const minClearance = Math.min(diffL, diffW, diffH) + safetyMarginMm;
      statusBadge.className = "status-result status-ok";
      statusBadge.innerHTML =
        `<strong>Compatível:</strong> O equipamento cabe no local respeitando a folga mínima de ${safetyMarginMm} mm (menor folga total: ${minClearance} mm).`;
    } else {
      statusBadge.className = "status-result status-error";
      statusBadge.innerHTML =
        `<strong>Incompatível (considerando +${safetyMarginMm} mm de folga):</strong> ${issues.join("; ")}.`;
    }
  }

  // Eventos de interface
  machineSelect.addEventListener("change", (e) => selectMachine(e.target.value));
  btnValidate.addEventListener("click", validateEnvelope);

  btnToggleDims.addEventListener("click", () => {
    if (window.DimensionOverlay) {
      window.DimensionOverlay.toggle(viewer, btnToggleDims);
    }
  });

  btnResetView.addEventListener("click", () => {
    viewer.cameraOrbit = "25deg 72deg auto";
    viewer.cameraTarget = "auto auto auto";
  });

  btnCloseHotspot.addEventListener("click", () => {
    hotspotCard.classList.add("hidden");
    viewer.querySelectorAll(".hotspot-pin").forEach((p) => p.classList.remove("active"));
  });

  viewer.addEventListener("progress", (e) => {
    const pct = Math.round((e.detail.totalProgress || 0) * 100);
    loaderFill.style.width = `${pct}%`;
    loaderFill.parentElement.style.opacity = pct >= 100 ? "0" : "1";
  });

  // Modo Câmera ao Vivo (AR Universal via WebRTC para tablets sem ARCore/ARKit)
  let cameraStream = null;

  async function toggleCameraAr() {
    if (cameraStream) {
      cameraStream.getTracks().forEach((t) => t.stop());
      cameraStream = null;
      cameraFeed.srcObject = null;
      cameraFeed.classList.add("hidden");
      studioStage.classList.remove("camera-active");
      btnCameraAr.classList.remove("active");
      btnCameraAr.setAttribute("aria-pressed", "false");
      btnCameraAr.textContent = "Câmera ao vivo";
      return;
    }

    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      statusBadge.className = "status-result status-error";
      statusBadge.textContent = "Câmera indisponível neste navegador. Abra pelo link HTTPS do GitHub Pages.";
      return;
    }

    try {
      cameraStream = await navigator.mediaDevices.getUserMedia({
        video: { facingMode: { ideal: "environment" } },
        audio: false
      });
      cameraFeed.srcObject = cameraStream;
      cameraFeed.classList.remove("hidden");
      studioStage.classList.add("camera-active");
      btnCameraAr.classList.add("active");
      btnCameraAr.setAttribute("aria-pressed", "true");
      btnCameraAr.textContent = "Fechar câmera";
    } catch (err) {
      statusBadge.className = "status-result status-error";
      statusBadge.textContent = "Permissão de câmera negada ou câmera não encontrada neste dispositivo.";
      console.error("Erro ao abrir câmera:", err);
    }
  }

  if (btnCameraAr) {
    btnCameraAr.addEventListener("click", toggleCameraAr);
  }

  // Modal QR Code
  btnQrAr.addEventListener("click", () => {
    const url = window.location.href;
    qrUrlText.textContent = url;
    qrImg.src = `https://api.qrserver.com/v1/create-qr-code/?size=188x188&margin=6&data=${encodeURIComponent(url)}`;
    qrModal.classList.remove("hidden");
  });

  btnCloseQr.addEventListener("click", () => qrModal.classList.add("hidden"));
  qrModal.addEventListener("click", (e) => {
    if (e.target === qrModal) qrModal.classList.add("hidden");
  });

  initCatalog();
});

// Valor padrão de fallback caso folgaSegurancaMm não venha no JSON
let safetyMarginMm = 100;

let machinesCatalog = [];
let currentMachine = null;

// Contrato de IDs alinhado com o index.html (Dev 2)
const dom = {
  viewer: document.getElementById("viewer"),
  select: document.getElementById("machine-select"),
  specName: document.getElementById("spec-name"),
  specPower: document.getElementById("spec-power"),
  specVoltage: document.getElementById("spec-voltage"),
  specIp: document.getElementById("spec-ip"),
  specWeight: document.getElementById("spec-weight"),
  specDims: document.getElementById("spec-dims"),
  inputLength: document.getElementById("input-length"),
  inputWidth: document.getElementById("input-width"),
  inputHeight: document.getElementById("input-height"),
  btnValidate: document.getElementById("btn-validate"),
  statusBadge: document.getElementById("status-badge"),
  statusDetails: document.getElementById("status-details")
};

/**
 * Carrega o catálogo técnico a partir de data/machines.json via fetch().
 */
async function initApp() {
  try {
    const response = await fetch("data/machines.json");
    if (!response.ok) {
      throw new Error(`Erro HTTP ao carregar catálogo: ${response.status}`);
    }

    const data = await response.json();

    // Suporta tanto o formato objeto ({ folgaSegurancaMm, equipamentos }) quanto array direto
    if (Array.isArray(data)) {
      machinesCatalog = data;
    } else {
      machinesCatalog = Array.isArray(data.equipamentos) ? data.equipamentos : [];
      if (typeof data.folgaSegurancaMm === "number" && data.folgaSegurancaMm >= 0) {
        safetyMarginMm = data.folgaSegurancaMm;
      }
    }

    if (machinesCatalog.length === 0) {
      throw new Error("Nenhum equipamento encontrado em data/machines.json.");
    }

    populateMachineSelector(machinesCatalog);
    selectMachine(machinesCatalog[0].id);
  } catch (error) {
    console.error("Falha ao carregar data/machines.json:", error);
    setStatusUI(
      "neutral",
      "Erro no catálogo",
      "Não foi possível carregar data/machines.json. Abra o projeto via servidor local (Live Server ou http.server)."
    );
  }
}

/**
 * Preenche o <select> com os equipamentos do catálogo.
 */
function populateMachineSelector(machines) {
  if (!dom.select) return;
  dom.select.innerHTML = "";

  machines.forEach((machine) => {
    const option = document.createElement("option");
    option.value = machine.id;
    option.textContent = `${machine.nome} (${machine.categoria})`;
    dom.select.appendChild(option);
  });
}

/**
 * Atualiza o visualizador 3D, a ficha técnica e os hotspots ao trocar de máquina.
 */
function selectMachine(machineId) {
  const machine = machinesCatalog.find((item) => item.id === machineId);
  if (!machine) return;

  currentMachine = machine;

  if (dom.viewer) {
    dom.viewer.setAttribute("src", machine.modeloGlb);
    dom.viewer.setAttribute("alt", `Modelo 3D de ${machine.nome}`);
  }

  updateTechSpecs(machine);
  renderTechHotspots(machine.hotspots || []);

  if (hasDimensionInputs()) {
    validatePhysicalEnvelope();
  }
}

/**
 * Preenche os campos da ficha técnica no painel lateral.
 */
function updateTechSpecs(machine) {
  const { comprimento, largura, altura } = machine.dimensoesMm;

  if (dom.specName) dom.specName.textContent = machine.nome;
  if (dom.specPower) dom.specPower.textContent = machine.potencia;
  if (dom.specVoltage) dom.specVoltage.textContent = machine.tensao;
  if (dom.specIp) dom.specIp.textContent = machine.grauProtecao;
  if (dom.specWeight) dom.specWeight.textContent = `${machine.pesoKg} kg`;
  if (dom.specDims) {
    dom.specDims.textContent = `${comprimento} × ${largura} × ${altura} mm`;
  }
}

/**
 * Remove acentos e caracteres especiais para gerar nomes de slot seguros.
 */
function sanitizeSlotId(rawId, fallbackIndex) {
  return String(rawId || fallbackIndex)
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-zA-Z0-9_-]/g, "-");
}

/**
 * Remove hotspots técnicos anteriores e cria os novos no <model-viewer>.
 * Usa a classe .hotspot-tech para não interferir nas cotas de dimensions.js.
 */
function renderTechHotspots(hotspots) {
  if (!dom.viewer) return;

  dom.viewer.querySelectorAll(".hotspot-tech").forEach((el) => el.remove());

  hotspots.forEach((spot, index) => {
    const safeId = sanitizeSlotId(spot.id, index);
    const coords = spot.posicao || spot.position || "0 0 0";

    const button = document.createElement("button");
    button.className = "hotspot hotspot-tech";
    button.setAttribute("slot", `hotspot-tech-${safeId}`);
    button.setAttribute("data-position", coords);
    button.setAttribute("data-normal", spot.normal || "0 1 0");
    button.setAttribute("type", "button");
    button.setAttribute("aria-label", spot.titulo || `Ponto técnico ${index + 1}`);
    button.setAttribute("aria-expanded", "false");

    const annotation = document.createElement("div");
    annotation.className = "hotspot-annotation";

    const titleEl = document.createElement("strong");
    titleEl.textContent = spot.titulo || "Componente";

    const descEl = document.createElement("p");
    descEl.textContent = spot.descricao || "";

    annotation.appendChild(titleEl);
    annotation.appendChild(descEl);
    button.appendChild(annotation);

    // Permite abrir/fechar o cartão do hotspot por toque (mobile) ou clique
    button.addEventListener("click", (event) => {
      event.stopPropagation();
      const willOpen = !button.classList.contains("active");

      dom.viewer.querySelectorAll(".hotspot-tech").forEach((other) => {
        other.classList.remove("active");
        other.setAttribute("aria-expanded", "false");
      });

      if (willOpen) {
        button.classList.add("active");
        button.setAttribute("aria-expanded", "true");
      }
    });

    dom.viewer.appendChild(button);
  });
}

/**
 * Verifica se os 3 campos de espaço disponível foram preenchidos.
 */
function hasDimensionInputs() {
  return Boolean(
    dom.inputLength?.value &&
    dom.inputWidth?.value &&
    dom.inputHeight?.value
  );
}

/**
 * Validador de Envelope Físico:
 * Compara o espaço livre (C × L × A) contra (dimensão da máquina + safetyMarginMm).
 */
function validatePhysicalEnvelope() {
  if (!currentMachine) return;

  const availLength = Number(dom.inputLength?.value);
  const availWidth = Number(dom.inputWidth?.value);
  const availHeight = Number(dom.inputHeight?.value);

  if (
    !availLength || !availWidth || !availHeight ||
    availLength <= 0 || availWidth <= 0 || availHeight <= 0
  ) {
    setStatusUI("neutral", "Aguardando medidas", "Informe Comprimento, Largura e Altura válidos em mm.");
    return;
  }

  const dims = currentMachine.dimensoesMm;

  const checks = [
    { eixo: "Comprimento (C)", disponivel: availLength, necessario: dims.comprimento + safetyMarginMm },
    { eixo: "Largura (L)", disponivel: availWidth, necessario: dims.largura + safetyMarginMm },
    { eixo: "Altura (A)", disponivel: availHeight, necessario: dims.altura + safetyMarginMm }
  ];

  const exceeded = [];
  const margins = [];

  checks.forEach((item) => {
    const diff = item.disponivel - item.necessario;
    if (diff < 0) {
      exceeded.push(`${item.eixo}: excede em ${Math.abs(diff)} mm (mín. ${item.necessario} mm)`);
    } else {
      margins.push(`${item.eixo}: +${diff} mm livre`);
    }
  });

  if (exceeded.length === 0) {
    setStatusUI(
      "compatible",
      "COMPATÍVEL",
      `Cabe com folga de segurança (${safetyMarginMm} mm por eixo).\n${margins.join("\n")}`
    );
  } else {
    setStatusUI(
      "incompatible",
      "INCOMPATÍVEL",
      `Espaço insuficiente (incluindo ${safetyMarginMm} mm de folga):\n${exceeded.join("\n")}`
    );
  }
}

/**
 * Atualiza o badge de status e o texto explicativo na interface.
 */
function setStatusUI(state, badgeText, detailsText) {
  if (dom.statusBadge) {
    dom.statusBadge.textContent = badgeText;
    dom.statusBadge.className = `status-badge status-${state}`;
  }
  if (dom.statusDetails) {
    dom.statusDetails.textContent = detailsText;
  }
}

// Fecha hotspots abertos ao clicar fora no visualizador
dom.viewer?.addEventListener("click", () => {
  dom.viewer.querySelectorAll(".hotspot-tech.active").forEach((el) => {
    el.classList.remove("active");
    el.setAttribute("aria-expanded", "false");
  });
});

// Eventos principais
dom.select?.addEventListener("change", (event) => selectMachine(event.target.value));
dom.btnValidate?.addEventListener("click", validatePhysicalEnvelope);

[dom.inputLength, dom.inputWidth, dom.inputHeight].forEach((input) => {
  input?.addEventListener("input", () => {
    if (hasDimensionInputs()) validatePhysicalEnvelope();
  });
});

document.addEventListener("DOMContentLoaded", initApp);