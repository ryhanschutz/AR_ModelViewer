<p align="center">
  <img src="assets/images/docs/banner-weg-webar.png" alt="WEG — Dimensionador Industrial WebAR" width="100%" />
</p>

<p align="center">
  <a href="https://ryhanschutz.github.io/AR_ModelViewer/">
    <img src="https://img.shields.io/badge/Demo_Online-GitHub_Pages-004B87?style=for-the-badge&logo=githubpages&logoColor=white" alt="Acessar GitHub Pages" />
  </a>
  <img src="https://img.shields.io/badge/HTML5-E34F26?style=for-the-badge&logo=html5&logoColor=white" alt="HTML5" />
  <img src="https://img.shields.io/badge/CSS3-1572B6?style=for-the-badge&logo=css3&logoColor=white" alt="CSS3" />
  <img src="https://img.shields.io/badge/JavaScript_ES6+-F7DF1E?style=for-the-badge&logo=javascript&logoColor=black" alt="JavaScript" />
  <img src="https://img.shields.io/badge/WebAR-Model--Viewer_1:1-14181D?style=for-the-badge&logo=google&logoColor=white" alt="Google Model-Viewer" />
</p>

> **Aplicação Online (HTTPS / WebAR):** https://ryhanschutz.github.io/AR_ModelViewer/  
> **Repositório GitHub:** https://github.com/ryhanschutz/AR_ModelViewer

---

## 1. Objetivo do Projeto

Aplicação web de **Realidade Aumentada (WebAR)** para **pré-dimensionamento físico e visualização 3D em escala real (`1:1`)** de equipamentos industriais WEG. Permite validar se o equipamento cabe no espaço disponível da base ou painel (somando folga técnica de ventilação e manutenção) e projetar o ativo diretamente no ambiente real pela câmera do smartphone ou tablet, sem instalar aplicativos nem usar marcadores impressos.

<p align="center">
  <img src="assets/images/docs/preview-w50-studio.jpg" alt="Interface principal do Dimensionador Industrial WebAR exibindo o Motor WEG W50 com hotspots 3D e painel técnico" width="100%" />
</p>

---

## 2. Equipamentos Calibrados (Escala 1:1)

Modelos convertidos de CAD `.STL` para `.glb` em escala métrica (`1 unidade = 1 metro`), origem na base (`Y = 0`), pintura PBR Azul WEG e *Ambient Occlusion* (`COLOR_0`) para realce de detalhes.

| ID | Equipamento | Dimensões Oficiais (`C × L × A`) | Peso | Asset `.glb` |
| :--- | :--- | :---: | :---: | :---: |
| `weg-w50-400` | **Motor Elétrico WEG W50 (Carcaça 400 L/K — B3T)** | `2111 × 850 × 1226 mm` | `2450 kg` | `motor_w50.glb` (`1,82 MB`) |
| `weg-plc300` | **Controlador Lógico Programável WEG PLC300 (c/ IHM)** | `105 × 180 × 110 mm` | `0,60 kg` | `plc300.glb` (`1,34 MB`) |
| `weg-ssw900` | **Soft-Starter Industrial WEG SSW900 (Tamanho A — 10–30 A)** | `203 × 127 × 200 mm` | `1,93 kg` | `ssw900.glb` (`1,18 MB`) |

---

## 3. Evidências em Realidade Aumentada (Testes Reais)

| Soft-Starter WEG SSW900 (AR no piso) | CLP WEG PLC300 (AR na bancada) | Motor WEG W50 (AR na bancada) |
| :---: | :---: | :---: |
| <img src="assets/images/docs/ar-ssw900.jpg" alt="WEG SSW900 projetado em Realidade Aumentada no piso" width="260" /> | <img src="assets/images/docs/ar-plc300.jpg" alt="WEG PLC300 projetado em Realidade Aumentada sobre a bancada" width="260" /> | <img src="assets/images/docs/ar-w50.jpg" alt="Motor WEG W50 projetado em Realidade Aumentada sobre a bancada" width="260" /> |

<p align="center">
  <img src="assets/images/docs/preview-qr-ar.jpg" alt="Modal de QR Code integrado para abertura rápida no celular e tablet" width="85%" />
</p>

---

## 4. Funcionamento Técnico

```mermaid
flowchart LR
    A["data/machines.json"] -->|fetch API| B["js/app.js"]
    B --> C["<model-viewer> (PBR + AR 1:1)"]
    B --> D["js/dimensions.js (Cotas 3D)"]
    B --> E["Validador Físico (C × L × A + 100 mm)"]
```

- **Catálogo Dinâmico:** `js/app.js` carrega `data/machines.json`, atualiza o modelo `.glb`, a ficha técnica e os **Hotspots 3D** clicáveis.
- **Validador de Envelope Físico:** compara o espaço livre informado pelo usuário (`mm`) contra as dimensões do equipamento somadas à folga mínima (`+100 mm`), apontando compatibilidade ou excesso por eixo.
- **Cotas 3D (`js/dimensions.js`):** exibe/oculta as medidas reais (`C`, `L`, `A`) ao redor da *bounding box* do equipamento.
- **AR em Celulares e Tablets:** suporta AR nativo em escala travada (`ar-scale="fixed"` via WebXR / ARCore / Quick Look) e conta com o modo **Câmera ao vivo** (`getUserMedia`) como fallback universal para tablets sem ARCore.

---

## 5. Instruções de Uso

- **Desktop:** acesse [https://ryhanschutz.github.io/AR_ModelViewer/](https://ryhanschutz.github.io/AR_ModelViewer/), selecione o equipamento, gire em 360°, inspecione os hotspots/cotas, valide o espaço disponível em milímetros e clique em **Abrir no celular** para escanear o QR Code.
- **Smartphone / Tablet:** abra o link pelo QR Code, toque em **Projetar em tamanho real (AR 1:1)** e aponte a câmera para o piso ou bancada (ou utilize **Câmera ao vivo** em tablets sem ARCore).
