/**
 * ETAPA 3 — Desenvolvedor 3 (JavaScript & Lógica)
 * Responsabilidades:
 * 1. Carregar data/machines.json via fetch() e popular #machine-select.
 * 2. Atualizar src do #viewer, ficha técnica (#specs-panel) e hotspots 3D.
 * 3. Implementar o Validador de Envelope Físico (#input-length, #input-width, #input-height)
 *    somando a folga de segurança (folgaSegurancaMm) e atualizando #status-badge.
 */


// Folga mínima recomendada (em mm) para ventilação e acesso de manutenção
const SAFETY_MARGIN_MM = 100;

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
 * Carrega o catálogo de máquinas a partir de data/machines.json via fetch().
 */
async function initApp() {
  try {
    const response = await fetch("data/machines.json");
    if (!response.ok) {
      throw new Error(`Erro HTTP ao carregar catálogo: ${response.status}`);
    }

    machinesCatalog = await response.json();
    populateMachineSelector(machinesCatalog);

    if (machinesCatalog.length > 0) {
      selectMachine(machinesCatalog[0].id);
    }
  } catch (error) {
    console.error("Falha ao carregar data/machines.json:", error);
    setStatusUI("neutral", "Erro no catálogo", "Não foi possível carregar data/machines.json.");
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
 * Preenche os campos da ficha técnica na interface.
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
 * Remove hotspots técnicos anteriores e cria os novos no <model-viewer>.
 * Usa a classe .hotspot-tech para não afetar as cotas de dimensions.js.
 */
function renderTechHotspots(hotspots) {
  if (!dom.viewer) return;

  dom.viewer.querySelectorAll(".hotspot-tech").forEach((el) => el.remove());

  hotspots.forEach((spot, index) => {
    const button = document.createElement("button");
    button.className = "hotspot hotspot-tech";
    button.setAttribute("slot", `hotspot-tech-${spot.id || index}`);
    button.setAttribute("data-position", spot.position);
    button.setAttribute("data-normal", spot.normal || "0 1 0");
    button.setAttribute("type", "button");

    const annotation = document.createElement("div");
    annotation.className = "hotspot-annotation";
    annotation.innerHTML = `<strong>${spot.titulo}</strong><br>${spot.descricao}`;

    button.appendChild(annotation);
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
 * Compara o espaço disponível (C × L × A) contra (dimensão da máquina + SAFETY_MARGIN_MM).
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
    { eixo: "Comprimento (X)", disponivel: availLength, necessario: dims.comprimento + SAFETY_MARGIN_MM },
    { eixo: "Largura (Z)", disponivel: availWidth, necessario: dims.largura + SAFETY_MARGIN_MM },
    { eixo: "Altura (Y)", disponivel: availHeight, necessario: dims.altura + SAFETY_MARGIN_MM }
  ];

  const exceeded = [];
  const margins = [];

  checks.forEach((item) => {
    const diff = item.disponivel - item.necessario;
    if (diff < 0) {
      exceeded.push(`${item.eixo}: excede em ${Math.abs(diff)} mm`);
    } else {
      margins.push(`${item.eixo}: +${diff} mm livre`);
    }
  });

  if (exceeded.length === 0) {
    setStatusUI(
      "compatible",
      "COMPATÍVEL",
      `Cabe com folga de segurança (${SAFETY_MARGIN_MM} mm). Sobra: ${margins.join(" | ")}.`
    );
  } else {
    setStatusUI(
      "incompatible",
      "INCOMPATÍVEL",
      `Espaço insuficiente (incluindo ${SAFETY_MARGIN_MM} mm de folga): ${exceeded.join(" | ")}.`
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

// Eventos
dom.select?.addEventListener("change", (event) => selectMachine(event.target.value));
dom.btnValidate?.addEventListener("click", validatePhysicalEnvelope);

[dom.inputLength, dom.inputWidth, dom.inputHeight].forEach((input) => {
  input?.addEventListener("input", () => {
    if (hasDimensionInputs()) validatePhysicalEnvelope();
  });
});

document.addEventListener("DOMContentLoaded", initApp);