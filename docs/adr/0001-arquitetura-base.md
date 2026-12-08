# ADR 0001 — Arquitetura Base do Kadro

- **Status:** Aceito
- **Data:** 2026-12-07

## Contexto
O Kadro precisa operar de forma gratuita, offline-first e multiplataforma (Web, Linux Debian/Ubuntu/Mint e Windows 10/11), suportando diagramas visuais complexos (Fluxogramas, UML, ER/BD, Arquitetura, BPMN) além de geração de SQL, documentação técnica e interoperabilidade textual.

## Decisões
1. **Monorepo modular (`pnpm workspaces`)**: Separação estrita entre modelo canônico (`@kadro/core`), persistência (`@kadro/storage`), motor gráfico (`@kadro/engine`), interface (`@kadro/ui`) e aplicações (`apps/web`, futuro `apps/desktop`).
2. **Modelo Canônico (IR) versionado e validado com `Zod`**: Separa geometria visual (`geometry`), estilo (`style`) e dados semânticos de domínio (`semantic`), viabilizando geração de SQL e documentação sem acoplamento ao renderizador.
3. **Motor gráfico próprio baseado em SVG**: Evita licenças comerciais restritivas, garante nitidez em qualquer zoom, acessibilidade e exportação vetorial fiel. Evita `<foreignObject>` para texto estático para prevenir divergências entre WebKitGTK (Linux) e WebView2 (Windows).
4. **Persistência desacoplada (`StorageAdapter`)**: Implementação Web em `IndexedDB` (Dexie) e adaptador em memória para testes; prepara o terreno para SQLite + arquivos locais no Tauri v2 sem alterar a UI.
5. **Histórico determinístico (`HistoryManager`)**: Toda mutação relevante registra transições imutáveis para Undo/Redo previsível.
