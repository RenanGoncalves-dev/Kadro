# Guia de Continuidade — Kadro

> **Última atualização:** 2026-12-07
> **Status atual:** Código compilando (`pnpm typecheck` e `pnpm build` OK) e **24/24 testes unitários passando** (`pnpm test`).

---

## 1. O que já está pronto e testado

### Fase 1 — Fundação (100% concluída)
- Monorepo `pnpm workspaces` com TypeScript `strict`, Vitest e licença MIT.
- `@kadro/core`: Modelo canônico versionado (`schemaVersion: 1`), validação rigorosa com `Zod`, utilitários geométricos e `HistoryManager` (Undo/Redo).
- `@kadro/storage`: `StorageAdapter` desacoplado, `IndexedDbStorageAdapter` (Dexie offline-first), `MemoryStorageAdapter` e serialização/validação `.kadro` (JSON).
- `@kadro/web`: Aplicativo Web funcional com Vite + React 19 + Tailwind CSS v4 (Tema Claro/Escuro, salvamento automático local).

### Fase 2 — Editor Visual (Motor 100% pronto; UI parcial)
- `@kadro/engine`:
  - Canvas SVG infinito com pan, zoom centrado no cursor e grade configurável.
  - Conectores inteligentes (`straight`, `orthogonal`, `curved`), marcadores UML/BPMN e pontos de ancoragem (`top`, `right`, `bottom`, `left`).
  - 8 alças de redimensionamento, alça de rotação, seleção múltipla por caixa (*marquee*), guias inteligentes (*Smart Guides*), alinhamento/distribuição, agrupamento, camadas, comentários por nó, snapshots de versão e `Minimap` interativo.

### Fase 3 — Diagramas & Bibliotecas (`@kadro/diagrams` 100% pronto)
- Catálogo completo (`SHAPE_CATALOG`): Fluxogramas, UML, Banco de Dados & ER, Arquitetura & Redes e BPMN 2.0.
- 4 Templates prontos (`DIAGRAM_TEMPLATES`): Fluxograma de Aprovação, Modelo ER Pedidos, UML Classes e BPMN Atendimento.
- Validadores semânticos reais: `validateBpmnPage` (BPMN 2.0) e `validateDatabasePage` (chaves primárias / tabelas).

### Fase 4 — Interoperabilidade (`@kadro/interop` 100% pronto)
- Gerador SQL multi-SGBD com avisos de dialeto: **PostgreSQL, MySQL, MariaDB, SQLite, SQL Server**.
- Parser SQL (`CREATE TABLE` → tabelas + FKs no canvas).
- Gerador e Parser **DBML** e **Mermaid** (`flowchart`, `erDiagram`).
- Gerador **PlantUML**.
- Exportação visual sanitizada (`DOMPurify`): **SVG**, **PNG**, **JPEG** (escala `1x`/`2x`/`3x`, qualidade, fundo transparente) e **PDF** (`jspdf`).

### Fase 5 — Documentação Automática (`@kadro/docs-gen` 100% pronto)
- Gerador de documentação técnica em **Markdown** e **HTML** standalone (Dicionário de Dados, Classes UML, Casos de Uso, Relacionamentos e Avisos de Validação).

### Fase 6 — Plugins & IA Opcional (`@kadro/plugins` 100% pronto)
- `PluginRegistry` extensível.
- Conector de IA 100% *opt-in* (`runOptionalAiPrompt`) compatível com **Ollama local** ou endpoint OpenAI-compatible, com aviso explícito de que sugestões de IA não substituem validação formal.
- Componentes de UI já criados em `@kadro/ui`: `CodeSyncPanel.tsx` e `Modals.tsx` (`ExportModal`, `TemplatesAndVersionsModal`, `DocumentationModal`, `OptionalAiModal`).

---

## 2. Onde continuar amanhã (Próximos Passos Exatos)

### Passo A — Conectar os novos painéis na UI (`packages/ui`)
1. **`TopBar.tsx`**: adicionar ferramenta `Conectar (C)`, seletor de modo (`Visual | Código | Dividido`) e botões para abrir `Templates & Versões`, `Documentação`, `Exportar` (modal completo PNG/SVG/JPEG/PDF) e `IA Local`.
2. **`LeftSidebar.tsx`**:
   - Trocar a lista de 5 formas básicas pelo `SHAPE_CATALOG` completo (com filtro de busca e categorias).
   - Adicionar painel de **Camadas** (criar, ocultar/exibir, bloquear/desbloquear, excluir).
   - Adicionar aba **Buscar no Canvas** (clicar no resultado chama `focusNode`).
3. **`RightInspector.tsx`**:
   - Editor de colunas SQL quando `node.type === 'db-table'`.
   - Editor de atributos/métodos quando `node.type === 'uml-class' | 'uml-interface'`.
   - Painel de propriedades de **Conector** quando uma aresta estiver selecionada (rótulo, multiplicidade, roteamento, tracejado, setas).
   - Botões de **Alinhamento/Distribuição/Agrupamento** quando 2+ nós estiverem selecionados.
   - Painel de **Comentários** do nó e lista de **Avisos de Validação** (BPMN/BD) quando nada estiver selecionado.
4. **`KadroWorkspace.tsx`**: integrar `CodeSyncPanel` (nos modos `Código` e `Dividido`) e os 4 modais de `Modals.tsx`, passando `svgElementRef` para o `CanvasViewport`.

### Passo B — Fase 7 (Distribuição Multiplataforma)
1. **Desktop Linux & Windows (Tauri v2)** em `apps/desktop/`:
   - Criar `Cargo.toml`, `tauri.conf.json`, `src/main.rs`, `src/lib.rs` e capabilities de segurança.
   - *Nota Linux (Ubuntu 24.04):* antes de compilar o binário Linux nativo, instalar as libs do sistema:
     ```bash
     sudo apt update && sudo apt install -y libwebkit2gtk-4.1-dev libgtk-3-dev libayatana-appindicator3-dev librsvg2-dev patchelf
     ```
2. **PWA Offline** em `apps/web/`: adicionar `manifest.webmanifest` e Service Worker para instalação offline no navegador.
3. **Testes E2E (Playwright)** e revisão final da documentação (`README.md`, `docs/architecture.md`).

---

## 3. Como enviar para um novo repositório no GitHub

O GitHub CLI (`gh`) não está instalado neste ambiente, então crie um repositório vazio chamado `kadro` em https://github.com/new e execute:

```bash
git remote add origin https://github.com/<SEU_USUARIO>/kadro.git
git push -u origin main
```

*(Ou, se preferir instalar o `gh`: `sudo apt install gh && gh auth login && gh repo create kadro --public --source=. --push`.)*

---

## 4. Comandos úteis ao retomar

```bash
pnpm dev        # Sobe o app Web em http://localhost:5173
pnpm test       # Executa todos os testes unitários
pnpm typecheck  # Valida TypeScript strict em todos os pacotes
pnpm build      # Gera build de produção
```
