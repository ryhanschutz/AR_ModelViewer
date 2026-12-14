/**
 * ETAPA 3 — Desenvolvedor 3 (JavaScript & Lógica)
 * Responsabilidades:
 * 1. Carregar data/machines.json via fetch() e popular #machine-select.
 * 2. Atualizar src do #viewer, ficha técnica (#spec-*) e hotspots 3D.
 * 3. Implementar o Validador de Envelope Físico (#input-length, #input-width, #input-height)
 *    somando a folga de segurança (folgaSegurancaMm) e atualizando #status-badge e #status-details.
 */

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