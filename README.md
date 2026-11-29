# FitGestor — Sistema de Gestão de Academias

Protótipo funcional (MVP) desenvolvido em **HTML5, CSS3 e JavaScript puro (Vanilla JS)** como projeto acadêmico do curso de **Sistemas de Informação (ISULPAR)** — Equipe Pulsar.

**[Acessar demonstração ao vivo (GitHub Pages)](https://juan2z-ops.github.io/fitgestor-sistema/)**

---

## Funcionalidades

- **Dashboard administrativo** com indicadores em tempo real (total de alunos, ativos, inadimplentes, receita recebida, receita pendente e check-ins do dia).
- **Gestão de alunos:** cadastro, edição, exclusão e busca instantânea por nome ou e-mail.
- **Gestão de planos:** criação e exclusão de planos com validação de valor mínimo.
- **Controle de mensalidades:** lançamento de cobranças, registro de pagamento e atualização automática do status do aluno com regra de tolerância de **5 dias** após o vencimento (`RN03` / `RN04`).
- **Controle de check-in:** bloqueio automático para alunos inadimplentes e limite de **1 check-in por dia por aluno** (`RN06`).
- **Fichas de treino:** cadastro, consulta e remoção de treinos vinculados a cada aluno.
- **Relatórios e exportação:** painel financeiro com barras comparativas e exportação de relatório de alunos em **CSV (UTF-8)** pronto para Excel.
- **Persistência local:** dados salvos automaticamente no `localStorage` do navegador, com proteção contra XSS na renderização dinâmica.

## Tecnologias utilizadas

- **HTML5** (estrutura semântica e elemento nativo `<dialog>` para modais)
- **CSS3** (layout responsivo com CSS Grid, Flexbox e variáveis CSS)
- **JavaScript (ES6+)** (manipulação de DOM, regras de negócio, `localStorage` e geração de CSV via Blob)

## Como executar localmente

1. Clone o repositório:
   ```bash
   git clone https://github.com/juan2z-ops/fitgestor-sistema.git
   ```
2. Abra o arquivo `index.html` diretamente no navegador (ou utilize a extensão **Live Server** no VS Code).

## Observações

Esta versão é um MVP front-end para demonstração das regras de negócio e fluxos administrativos. Os registros iniciais são fictícios e armazenados localmente no navegador; para ambiente de produção, a próxima evolução prevista envolve backend com API REST, banco de dados relacional e autenticação.
