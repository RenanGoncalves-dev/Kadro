# Kadro

Plataforma gratuita, open source e *offline-first* para criação, edição, organização, exportação e documentação de diagramas técnicos e visuais.

## Princípios

- **100% gratuito e open source (MIT)** para uso pessoal, acadêmico e profissional.
- **Privacidade local:** armazenamento local por padrão (`IndexedDB` na Web e desktop nativo via Tauri), zero telemetria e zero dependência de nuvem.
- **Sem marca d'água** e sem limites artificiais de projetos, diagramas ou elementos.

## Arquitetura & Módulos (100% Concluído — Fases 1 a 7)

- **`@kadro/core`**: Modelo canônico versionado (`schemaVersion: 1`), validação rigorosa com `Zod`, utilitários geométricos e gerenciamento de histórico (`HistoryManager` para Undo/Redo).
- **`@kadro/storage`**: Adaptadores de armazenamento desacoplados (`IndexedDB` via Dexie, `MemoryAdapter`) e serialização robusta do formato aberto `.kadro`.
- **`@kadro/engine`**: Motor gráfico SVG com suporte a pan, zoom centrado no cursor, grade configurável, conectores inteligentes (`straight`, `orthogonal`, `curved`), 8 alças de redimensionamento, rotação, seleção por marquee, guias inteligentes, alinhamento/distribuição, agrupamento, camadas, comentários e minimap interativo.
- **`@kadro/diagrams`**: Catálogo completo de formas e templates (Fluxogramas, UML, Banco de Dados/ER, Arquitetura/Redes, BPMN 2.0) e validadores semânticos reais.
- **`@kadro/interop`**: Geração e parser de SQL multi-SGBD (PostgreSQL, MySQL, MariaDB, SQLite, SQL Server), DBML, Mermaid, PlantUML e exportação visual sanitizada (SVG, PNG, JPEG, PDF).
- **`@kadro/docs-gen`**: Gerador automático de documentação técnica em Markdown e HTML standalone.
- **`@kadro/plugins`**: Sistema de plugins extensível e conector de IA 100% *opt-in* para Ollama / OpenAI-compatible.
- **`apps/web`**: Aplicação Web baseada em Vite + React 19 + Tailwind CSS v4 com suporte PWA Offline (Service Worker e Manifesto).
- **`apps/desktop`**: Empacotamento nativo multiplataforma com Tauri v2 (Linux `.deb`/`.AppImage` e Windows `.msi`).

## Como Executar

```bash
pnpm install    # Instala as dependências do monorepo
pnpm dev        # Inicia a aplicação web em ambiente de desenvolvimento (http://localhost:5173)
pnpm test       # Executa os testes unitários automatizados (Vitest)
pnpm typecheck  # Executa a verificação estrita de tipos TypeScript em todos os pacotes
pnpm build      # Compila os pacotes e gera o bundle de produção
```
