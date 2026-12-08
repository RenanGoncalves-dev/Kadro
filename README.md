# Kadro

Plataforma gratuita, open source e *offline-first* para criação, edição, organização, exportação e documentação de diagramas técnicos e visuais.

## Princípios

- **100% gratuito e open source (MIT)** para uso pessoal, acadêmico e profissional.
- **Privacidade local:** armazenamento local por padrão (`IndexedDB` na Web; SQLite/`.kadro` planejado no Desktop via Tauri), zero telemetria e zero dependência de nuvem.
- **Sem marca d'água** e sem limites artificiais de projetos, diagramas ou elementos.

## Estado Atual do Projeto

### Disponível (Fase 1 — Fundação)
- Monorepo modular TypeScript `strict` (`@kadro/core`, `@kadro/storage`, `@kadro/engine`, `@kadro/ui`, `@kadro/web`).
- Modelo canônico versionado (`schemaVersion: 1`) validado com `Zod`.
- Motor gráfico inicial em SVG com área infinita, pan (`Espaço + arraste`, botão do meio ou modo Mão), zoom centrado no cursor (`Ctrl + Scroll` e controles na barra inferior), grade configurável (`Pontos`, `Linhas`, `Nenhuma`) e `Snap`.
- Inserção de formas básicas (`Retângulo`, `Processo`, `Início / Fim`, `Decisão`, `Texto`), arraste, seleção, edição inline de texto (duplo clique), bloqueio, propriedades de geometria e aparência.
- Histórico Undo/Redo (`Ctrl+Z` / `Ctrl+Y` / `Ctrl+Shift+Z`).
- Sistema de projetos locais, múltiplos diagramas, múltiplas páginas, duplicação de projetos e busca offline em `IndexedDB` (Dexie).
- Exportação e importação validada no formato aberto `.kadro` (JSON).
- Tema Claro e Tema Escuro com persistência local.

### Planejado (Próximas Fases)
- **Fase 2:** Redimensionamento por alças, rotação visual, seleção por caixa (marquee), agrupamento, camadas, conectores inteligentes com âncoras, guias inteligentes, alinhamento/distribuição, minimap e atalhos personalizáveis.
- **Fase 3:** Fluxogramas completos, UML, Modelagem ER / Banco de Dados (com geração SQL por SGBD), Arquitetura de Software, Redes, Mapas Mentais e bibliotecas customizadas.
- **Fase 4:** Interoperabilidade (Mermaid, DBML, SQL, PlantUML, SVG sanitizado, PNG, JPEG, PDF vetorial).
- **Fase 5:** Documentação automática (Markdown, HTML, PDF), templates e histórico de versões.
- **Fase 6:** BPMN 2.0 progressivo, plugins, colaboração opcional (CRDT) e conector de IA local opcional.
- **Fase 7:** Empacotamento Desktop nativo (Tauri v2 para Linux `.deb`/`.AppImage` e Windows `.msi`).

## Como Executar

```bash
pnpm install
pnpm dev       # Inicia o app Web em http://localhost:5173
pnpm test      # Executa testes automatizados (Vitest)
pnpm typecheck # Verifica tipagem rigorosa em todos os pacotes
pnpm build     # Compila o bundle de produção
```
