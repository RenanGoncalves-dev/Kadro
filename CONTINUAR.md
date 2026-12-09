# Guia de Continuidade — Kadro

> **Última atualização:** 2026-12-09
> **Status atual:** Código compilando (`pnpm typecheck` e `pnpm build` OK) e **24/24 testes unitários passando** (`pnpm test`). Fases 1 a 7 100% concluídas (incluindo Tauri v2 e PWA Offline).

---

## 1. O que já está pronto e testado

### Fase 1 — Fundação (100% concluída)
- Monorepo `pnpm workspaces` com TypeScript `strict`, Vitest e licença MIT.
- `@kadro/core`: Modelo canônico versionado (`schemaVersion: 1`), validação rigorosa com `Zod`, utilitários geométricos e `HistoryManager` (Undo/Redo).
- `@kadro/storage`: `StorageAdapter` desacoplado, `IndexedDbStorageAdapter` (Dexie offline-first), `MemoryStorageAdapter` e serialização/validação `.kadro` (JSON).
- `@kadro/web`: Aplicativo Web funcional com Vite + React 19 + Tailwind CSS v4 (Tema Claro/Escuro, salvamento automático local).

### Fase 2 — Editor Visual (Motor e UI 100% prontos)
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
- Componentes de UI integrados em `@kadro/ui`: `CodeSyncPanel.tsx`, `TopBar.tsx`, `LeftSidebar.tsx`, `RightInspector.tsx` e modais (`ExportModal`, `TemplatesAndVersionsModal`, `DocumentationModal`, `OptionalAiModal`).

### Fase 7 — Distribuição Multiplataforma (100% concluída)
- **Desktop Linux & Windows (Tauri v2)** em `apps/desktop/`: Configuração de `Cargo.toml`, `tauri.conf.json`, `main.rs`, `lib.rs` e capabilities.
- **PWA Offline** em `apps/web/`: `manifest.webmanifest` e Service Worker (`sw.js` gerado via Vite).
- **Documentação & Verificação**: `README.md` atualizado, typecheck estrito e 24/24 testes unitários passando.

---

## 2. Onde continuar (Próximo Passo Pendente)

### Passo C — Publicação e Versionamento no GitHub
1. **Configuração do Git Remote**:
   - Criar repositório `kadro` no GitHub.
   - Adicionar remote e enviar o código fonte:
     ```bash
     git remote add origin https://github.com/<SEU_USUARIO>/kadro.git
     git push -u origin main
     ```
2. **CI/CD opcional (GitHub Actions)**:
   - Configurar workflow para build, typecheck e testes automáticos em PRs e pushes.

---

## 3. Comandos úteis ao retomar

```bash
pnpm dev        # Sobe o app Web em http://localhost:5173
pnpm test       # Executa todos os testes unitários
pnpm typecheck  # Valida TypeScript strict em todos os pacotes
pnpm build      # Gera build de produção
```
