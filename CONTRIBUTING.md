# Guia de Organização do Repositório (4 Desenvolvedores)

Este documento define as regras de trabalho paralelo para evitar conflitos de código até a entrega (**14h30**).

## 1. Divisão de Branches e Arquivos

| Etapa | Responsável | Branch | Arquivos sob responsabilidade |
| :--- | :--- | :--- | :--- |
| **Etapa 1** | Desenvolvedor 1 (3D & Dados) | `feat/assets-3d` | `assets/models/*.glb`, `data/machines.json` |
| **Etapa 2** | Desenvolvedor 2 (UI/UX) | `feat/ui` | `index.html`, `css/style.css` |
| **Etapa 3** | Desenvolvedor 3 (JS & Lógica) | `feat/js-logic` | `js/app.js`, `js/dimensions.js` |
| **Etapa 4** | Desenvolvedor 4 (DevOps, QA & Docs) | `docs/readme` | `README.md`, `assets/images/*`, GitHub Pages |

## 2. Contrato de IDs (Alinhamento Dev 2 ↔ Dev 3)

| ID no `index.html` | Elemento | Uso em `js/app.js` / `js/dimensions.js` |
| :--- | :--- | :--- |
| `#viewer` | `<model-viewer>` | Recebe `src` do `.glb`, hotspots e cotas 3D |
| `#machine-select` | `<select>` | Populado com os equipamentos de `data/machines.json` |
| `#input-length` | `<input type="number">` | Comprimento disponível em mm |
| `#input-width` | `<input type="number">` | Largura disponível em mm |
| `#input-height` | `<input type="number">` | Altura disponível em mm |
| `#btn-validate` | `<button>` | Dispara validação do envelope físico |
| `#status-badge` | `<div>` / `<span>` | Exibe compatibilidade (Verde / Vermelho) |
| `#btn-toggle-dims` | `<button>` | Alterna exibição das cotas 3D (`dimensions.js`) |
| `#specs-panel` | `<div>` / `<dl>` | Exibe `potencia`, `tensao`, `grauProtecao`, `pesoKg`, `dimensoesMm` |
| `#btn-qr-ar` | `<button>` | Abre QR Code com URL do GitHub Pages (Etapa 4) |

## 3. Fluxo Git Recomendado

```bash
# 1. Atualizar a main e criar sua branch da etapa
git checkout main
git pull origin main
git checkout -b feat/sua-etapa

# 2. Trabalhar apenas nos arquivos da sua etapa e commitar
git add .
git commit -m "feat(etapa-X): descrição clara do que foi implementado"

# 3. Enviar para o GitHub e abrir Pull Request para a main
git push -u origin feat/sua-etapa
```
