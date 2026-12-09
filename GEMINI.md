# Kadro — Instruções e Contexto do Projeto

Kadro é uma plataforma gratuita, open source (MIT) e *offline-first* para criação, edição, organização, exportação e documentação de diagramas técnicos e visuais.

## Arquitetura (Monorepo pnpm workspaces)

O projeto está estruturado em pacotes modulares independentes com TypeScript `strict`:

- **`@kadro/core`**: Modelo canônico versionado (`schemaVersion: 1`), validação com `Zod`, utilitários geométricos e gerenciamento de histórico (`HistoryManager` para Undo/Redo).
- **`@kadro/storage`**: Adaptadores de armazenamento desacoplados (`IndexedDB` via Dexie, `MemoryAdapter`) e serialização do formato aberto `.kadro`.
- **`@kadro/engine`**: Motor gráfico SVG com suporte a pan, zoom, grade, conectores inteligentes, alças de transformação e minimap.
- **`@kadro/diagrams`**: Catálogo completo de formas e templates (Fluxogramas, UML, Banco de Dados/ER, Arquitetura/Redes, BPMN 2.0) e validadores semânticos.
- **`@kadro/interop`**: Suporte a SQL multi-SGBD (PostgreSQL, MySQL, SQLite, etc.), DBML, Mermaid, PlantUML e exportação visual sanitizada (SVG, PNG, JPEG, PDF).
- **`@kadro/docs-gen`**: Gerador de documentação técnica automática em Markdown e HTML.
- **`@kadro/plugins`**: Sistema de plugins e integração opt-in com IA local (Ollama / OpenAI-compatible).
- **`@kadro/ui`**: Componentes de interface e painéis de inspeção.
- **`apps/web`**: Aplicação Web baseada em Vite + React 19 + Tailwind CSS v4.
- **`apps/desktop`**: Empacotamento nativo multiplataforma com Tauri v2.

## Comandos Principais

```bash
pnpm install    # Instala as dependências do monorepo
pnpm dev        # Inicia a aplicação web em ambiente de desenvolvimento (http://localhost:5173)
pnpm test       # Executa os testes unitários automatizados (Vitest)
pnpm typecheck  # Executa a verificação estrita de tipos TypeScript em todos os pacotes
pnpm build      # Compila os pacotes e gera o bundle de produção
```
