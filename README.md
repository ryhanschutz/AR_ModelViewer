# Dimensionador Industrial WebAR

> **Unidade Curricular:** Realidade Virtual Aplicada à Simulação Industrial  
> **Protótipo:** Pré-dimensionamento e visualização física em escala real (1:1) de equipamentos industriais em Realidade Aumentada (WebAR).

🔗 **Link do Site (GitHub Pages):** `[INSERIR_URL_DO_GITHUB_PAGES_AQUI]`

---

## 1. Objetivo do Projeto

Permitir que projetistas, instaladores e clientes validem previamente se um equipamento industrial (Motor WEG W22, Redutor Cestari, Inversor CFW11) cabe fisicamente no local de instalação (considerando folgas de ventilação e manutenção) e projetem o modelo 3D em **escala real 1:1** no ambiente físico através da câmera do smartphone.

---

## 2. Stack Tecnológica

- **HTML5 & CSS3** (layout responsivo Desktop e Mobile)
- **JavaScript (ES6+) & JSON** (`data/machines.json`)
- **Google `<model-viewer>`** (WebGL PBR + WebXR / ARCore / Quick Look com `ar-scale="fixed"`)
- **GitHub Pages** (hospedagem HTTPS estática)

---

## 3. Como Funciona (Passo a Passo)

*(Seção a ser completada pelo Desenvolvedor 4 após a integração final das Etapas 1, 2 e 3.)*

---

## 4. Instruções de Uso

*(Seção a ser completada pelo Desenvolvedor 4 com screenshots em `assets/images/`.)*

---

## 5. Divisão de Tarefas da Equipe

| Etapa | Integrante | GitHub | Responsabilidades |
| :--- | :--- | :--- | :--- |
| **Etapa 1** | `[Seu Nome]` | `[@usuario1]` | Engenharia de Assets 3D (`.glb` em escala métrica 1:1) e base técnica `data/machines.json`. |
| **Etapa 2** | `[Nome Dev 2]` | `[@usuario2]` | Interface UI/UX, layout industrial em `index.html` e responsividade em `css/style.css`. |
| **Etapa 3** | `[Nome Dev 3]` | `[@usuario3]` | Lógica de dimensionamento, hotspots e cotas 3D em `js/app.js` e `js/dimensions.js`. |
| **Etapa 4** | `[Nome Dev 4]` | `[@usuario4]` | Integração Git, deploy no GitHub Pages, QR Code, testes em smartphone e `README.md`. |
