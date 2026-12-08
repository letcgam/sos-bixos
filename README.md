# sos-bixo
Guia para calouros universitários.

## Getting Started

First, run the development server:

```bash
npm run dev
# or
yarn dev
# or
pnpm dev
# or
bun dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Escopo inicial do projeto

**Objetivo Central:** Criar um ambiente digital seguro e acessível que facilite a transição dos novos alunos ("bixos") para a vida universitária, promovendo o acolhimento e a construção de uma rede de apoio com alunos veteranos.

### 1. Funcionalidades Principais

- **Guia "SOS Bixo" (Base de Conhecimento):**
    - FAQ dinâmico e categorizado com as dúvidas mais comuns (sistema de notas, localização de blocos/salas, onde comer, transporte e xerox).
    - Dicas de sobrevivência acadêmica e cultural escritas pelos próprios alunos.
- **Programa "Adote um Bixo":**
    - Sistema de cadastro e criação de perfis simples (Calouro / Veterano).
    - Tags de interesses (ex: esportes, pesquisa, festas, estudos) e turno de matrícula.
    - Sistema de "match" para conectar o calouro a um padrinho/madrinha veterano compatível para orientação direta.
- **Fórum de Comunicação:**
    - Espaço para tópicos de discussão organizados por categorias (moradia, matérias difíceis, eventos).
    - **Modo anônimo:** Opção de postar perguntas sem revelar a identidade, diminuindo a vergonha de fazer perguntas consideradas "óbvias".
    - Sistema básico de moderação e denúncia (para manter um ambiente seguro e evitar abusos do anonimato).
- **Central de WhatsApp:**
    - Página com botões e links de convite centralizados para os grupos oficiais de turmas, repúblicas, atléticas e centros acadêmicos.

### 2. Público-Alvo e Papéis

- **Calouros (Bixos):** Consomem informação, fazem perguntas anônimas e buscam mentoria.
- **Veteranos:** Fornecem respostas, publicam dicas e atuam como "padrinhos/madrinhas".
- **Administradores (Opcional):** Membros do Centro Acadêmico ou Atlética para moderar o fórum e atualizar links de WhatsApp.

### **3. Sugestão de Stack**

Como o desenvolvimento será acadêmico, o ideal é escolher tecnologias com boa documentação e curva de aprendizado acessível. Recomendação de stack para um **Web App**:

- **Frontend (Interface):**
    - **React (com Next.js):** O padrão de mercado atual. O Next.js facilita a criação de rotas e SEO (caso queiram que partes do guia sejam indexadas).
    - **Tailwind CSS:** Para estilização rápida e padronizada (ou bibliotecas de componentes como Material UI / Chakra UI).
- **Backend (BaaS):**
    - **Supabase:** A melhor alternativa open-source ao Firebase, especialmente para quem prefere bancos de dados relacionais (SQL).
        - **Autenticação:** Supabase Auth (suporta múltiplos provedores).
        - **Banco de Dados:** PostgreSQL (Relacional, excelente para garantir a integridade dos dados, como relacionar `Calouro` -> `Interesses` -> `Padrinho`).
        - **Hospedagem de Mídia:** Supabase Storage.
- **Hospedagem (Frontend):** Vercel ou Netlify (gratuitas e fáceis de usar com Next.js).

### 4. Planejamento

| **Fase** | **Tarefa** | **Descrição** |
| --- | --- | --- |
| **1. Setup e Ambiente** | Inicializar Repositório | Criar um monorepo no GitHub chamado `sos-bixo` contendo a licença MIT e um arquivo `.gitignore` configurado para Node/Next.js. |
|  | Configurar GitHub Projects | Vincular o repositório a um quadro Kanban (Project) para automatizar o rastreamento de *Issues* e *Pull Requests* nas colunas de tarefas. |
|  | Criar Projeto Frontend | Inicializar o Next.js com App Router, TypeScript, Tailwind CSS, diretório `src/`, alias `@/*` e habilitar o React Compiler.    |
|  | Configurar Backend (Supabase) | Criar um projeto gratuito no Supabase para banco de dados PostgreSQL e conectar as chaves de acesso em um arquivo `.env.local`.    |
| **2. MVP 1 (Informacional)** | Estrutura Básica | Desenvolver a página inicial com o layout principal e o menu de navegação utilizando Tailwind CSS.    |
|  | Guia "SOS Bixo" | Construir a base de conhecimento com dicas de sobrevivência e um FAQ dinâmico categorizado (ex: sistema de notas, locais, xerox).    |
|  | Central de WhatsApp | Criar uma página com botões centralizando os links de convites para grupos oficiais de turmas, repúblicas e atléticas.    |
| **3. Perfis e Autenticação** | Sistema de Login | Integrar o Supabase Auth (com suporte a múltiplos provedores) para o registro de usuários.    |
|  | Cadastro de Papéis | Criar fluxos de criação de perfis distinguindo os alunos entre "Calouros" e "Veteranos".    |
|  | Tags de Interesse | Adicionar seleção de tags (esportes, pesquisa, festas) e turno de matrícula aos perfis criados no banco de dados.    |
| **4. Interação (Match e Fórum)** | Match "Adote um Bixo" | Desenvolver o sistema relacional para conectar calouros a padrinhos/madrinhas veteranos compatíveis com base em seus interesses.    |
|  | Fórum de Comunicação | Criar um espaço de discussão separado por categorias (moradia, matérias, eventos).    |
|  | Modo Anônimo e Moderação | Implementar a opção de postagem anônima no fórum e adicionar um sistema básico de moderação e denúncias para administradores.    |
| **5. Deploy e Lançamento** | Hospedagem Frontend | Realizar o deploy da aplicação Next.js utilizando plataformas como Vercel ou Netlify.    |
|  | Configuração de Storage | Configurar o Supabase Storage para hospedar mídias e arquivos necessários para a aplicação. |

## Guia de móduos/etapas

### **1. Programa "Adote um Bixo" (Apadrinhamento)**

Foco: Criação do fluxo de conexões entre calouros e veteranos.

- **Frontend**:
    - Tela/Modal de onboarding para seleção e edição de tags de interesse (esportes, pesquisas, festas, estudos) e turno de matrícula.
    - Galeria/Lista de veteranos e calouros disponíveis com filtros interativos por tags.
    - Componente de solicitação de apadrinhamento e central de notificações/aceite de solicitações.
- **Backend & Integração**:
    - Lógica das operações na tabela `adocoes` (criação de vínculo, atualização de status: *pendente, aceito, recusado*).
    - Query de busca/algoritmo de *match* baseado em sobreposição de tags entre calouro e veterano.

### **2. Fórum de Comunicação & Moderação**

Foco: Espaço comunitário com postagens e sistema de segurança.

- **Frontend**:
    - Feed de tópicos com navegação por categorias (moradia, matérias, eventos).
    - Formulário de criação de tópicos e respostas contendo o botão alternador (*toggle*) do **Modo Anônimo**.
    - Botão/Ação de denúncia em publicações e comentários.
- **Backend & Integração**:
    - Lógica de ocultação dos dados do autor na API/Interface quando `is_anonimo = true`, mantendo o vínculo interno para auditoria de moderação.
    - Endpoint de envio de denúncias e integração com o **Painel de Moderação** existente para os administradores revisarem o conteúdo.

### **3. Guia "SOS Bixo" (Base de Conhecimento / FAQ)**

Foco: Consulta rápida e dicas de sobrevivência no campus.

- **Frontend**:
    - Interface do FAQ dinâmico categorizado (sistema de notas, localização de blocos, alimentação, transporte, xerox).
    - Barra de pesquisa em tempo real para filtragem instantânea das dúvidas.
    - Seção de cards com dicas de sobrevivência escritas pelos veteranos.
- **Backend & Integração**:
    - Consultas e rotas de leitura na tabela `sos_artigos`.
    - Upload e exibição de documentos/anexos (PDFs de calendários, mapas de campus) via Supabase Storage (`sos_artigos.anexo_url`).

### **4. Central de WhatsApp & Perfil do Estudante**

Foco: Centralização de comunidades externas e gestão do perfil do aluno.

- **Frontend**:
    - Grade de cards contendo os botões de convite direto para os grupos de WhatsApp (turmas, repúblicas, atléticas, centros acadêmicos).
    - Tela de perfil individual do estudante (foto, biografia, curso, turno, tags vinculadas).
- **Backend & Integração**:
    - Leitura e renderização dinâmica dos links salvos na tabela `grupos_whatsapp`.
    - Upload e atualização das fotos de perfil (`profiles.avatar_url`) no Supabase Storage.