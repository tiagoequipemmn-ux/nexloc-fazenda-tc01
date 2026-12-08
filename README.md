# NexLoc & Fazenda TC

Aplicativo de gestão da **NexLoc Locações** (locação de máquinas em Rio Branco - AC) e da **Fazenda TC** (fazenda do pai do Tiago): frota de máquinas com horímetro e manutenção, custos por máquina, despesas e serviços da fazenda, lotes de campo, gado e implementos — tudo compartilhado em tempo real para a equipe, com registro de quem fez cada atualização.

> **Nota:** o arquivo `index.html` na raiz deste repositório é uma versão antiga do aplicativo em arquivo único. O aplicativo atual é o código-fonte React em `src/` (este README descreve ele).

## Funcionalidades

- **Painel:** totais da frota/fazenda/geral, próximas manutenções, gráficos de gastos e tabela de gastos por máquina.
- **Máquinas:** lista da frota, detalhe de cada máquina (foto, dados, horímetro), editar máquina, lançar leitura de horímetro, lançar serviço por sistema de manutenção, checklist diário.
- **Custos:** combustível, lubrificantes, filtros e gerais, com soma total; cada máquina vê só os próprios custos, e há um resumo da frota com o total por máquina.
- **Fazenda TC:** gastos e serviços (Pago/Pendente), lotes de campo com serviços por lote, gado (grupos e eventos) e implementos com foto do equipamento e da nota.
- **Atualizações:** feed com autor — quem fez o quê, em tempo real.
- **Notas e recibos:** ao registrar um gasto, opção de anexar a foto da nota/recibo (opcional) e, quando possível, ler os dados da foto para pré-preencher o gasto — sempre opcional, nunca travando o salvamento.

## Stack

- React + TanStack Start (Vite) + TypeScript
- Supabase (Postgres + Storage + Realtime)
- Drizzle (migrações em `drizzle/migrations/`)
- Gerenciador de pacotes: **Bun** (`bun.lock`, `bunfig.toml`)
- Testes: Vitest (`bun run test`)

## Como rodar localmente

```bash
bun install
cp .env.example .env   # preencha com os valores reais do Supabase (ver abaixo)
bun run dev            # vite dev — abre o aplicativo em modo desenvolvimento
```

Outros comandos: `bun run build` (build de produção), `bun run preview`, `bun run lint`, `bun run test`.

## Variáveis de ambiente

Copie `.env.example` para `.env` e preencha:

| Variável | Descrição |
| --- | --- |
| `VITE_SUPABASE_URL` / `SUPABASE_URL` | URL do projeto Supabase (ex.: `https://SEU-PROJETO.supabase.co`) |
| `VITE_SUPABASE_PUBLISHABLE_KEY` / `SUPABASE_PUBLISHABLE_KEY` | Chave **publicável** do Supabase (própria para uso no navegador; começa com `sb_publishable_`) |

**Nunca** commite o arquivo `.env` nem nenhuma chave real. A chave `service_role` **não** deve ir para o navegador nem para este repositório.

## Banco de dados (Supabase)

Projeto Supabase: `phkhgrzfcifsblecpyrj` (o mesmo usado pelo aplicativo publicado em `https://nexloc-fazenda-tc.lovable.app`).

- **Tabelas:** `maquinas`, `sistemas_manutencao`, `leituras_horimetro`, `servicos_maquina`, `checklists`, `custos`, `lotes`, `fazenda_lancamentos`, `gado_grupos`, `gado_eventos`, `implementos`, `atividades`.
- **Storage:** bucket `fotos` (privado). Fotos de máquinas em `maquinas/`; fotos de implementos e de notas em `implementos/`. Exibição por URL assinada (300 s).
- **Autenticação da equipe:** senha única compartilhada. O login chama o RPC `equipe_entrar` com `{ "senha": "..." }`; a resposta é um token guardado em cookie HttpOnly (7 dias) e enviado em todas as chamadas no header `x-equipe-token`. O RLS confere o token por `equipe_tem_acesso()`. **A senha da equipe NÃO está neste repositório** — só o Tiago conhece; para testar qualquer salvamento, peça a senha a ele ou peça que ele teste.
- **Tempo real:** gatilho `equipe_avisar` em todas as tabelas faz broadcast (`realtime.send`, canal `equipe:<aviso>`, evento `mudanca`); o aplicativo assina o canal e recarrega os dados.
- **Dados atuais:** NX-01 (CASE 580N, 2023, serial NBF123456, horímetro 8.912,9h em 03/12/2026, 8 sistemas, 5 serviços totalizando R$ 286,00) e TR-01 (VALMET 980, trator bem antigo, ano/serial em branco, horímetro 0). As migrações que criam o esquema estão em `drizzle/migrations/` — **não as edite à mão**; mudanças de esquema devem ser feitas pelo Lovable ou por nova migração.

## Deploy gratuito

O aplicativo é um app Vite/TanStack Start com o Supabase como backend, então o frontend pode ser hospedado de graça:

**Vercel (recomendado):**
1. Importe este repositório na Vercel.
2. Framework: Vite. Build command: `bun run build` (ou `npm run build`).
3. Configure as variáveis `VITE_SUPABASE_URL` e `VITE_SUPABASE_PUBLISHABLE_KEY` nas configurações do projeto.
4. Deploy — a Vercel gera um link público para a equipe.

**Netlify:** mesmo procedimento (importar o repo, comando de build `bun run build`, diretório de publicação `dist`, mesmas variáveis de ambiente).

## Defeito da foto — para quem for corrigir (prioridade)

**Sintoma:** ao editar uma máquina (ex.: TR-01, VALMET 980) e anexar uma foto, ao tocar em Salvar aparece **"Não foi possível enviar. Tente de novo."** e nada é salvo. Na versão reconstruída fora do Lovable, o botão "Adicionar foto" também já não respondeu ao toque no celular (Android).

**Evidências já verificadas:**
- A foto **chega ao Storage**: há vários arquivos órfãos em `fotos/maquinas/` (o mesmo arquivo de 1,07 MB enviado 7 vezes). O upload funciona; o que falha é o passo depois.
- O registro em `maquinas` **nunca é atualizado** (`foto_url` continua nulo nas duas máquinas).
- A mensagem de erro é genérica e esconde o erro real (o formulário mostra "Não foi possível enviar. Tente de novo." para qualquer erro quando há arquivo anexado).
- Um `UPDATE` direto no banco (papel privilegiado) funcionou, então não é restrição de tabela nem o gatilho travando a escrita por si só.
- Não há restrições CHECK na tabela `maquinas` (só a chave primária). Ano, número de série e data do horímetro são opcionais; horímetro 0 é permitido.
- Tentativas que **já falharam (não repetir sem nova hipótese)**: correção no Lovable (publicou e pediu para reenviar a foto — o erro continuou); botão como `<label>` repassando o toque a um campo de arquivo escondido; campo de arquivo transparente cobrindo o botão; botão de verdade chamando a abertura do seletor por JavaScript dentro do toque (`ref.click()`).
- **Hipótese a verificar primeiro:** o WebView do aplicativo no celular pode não abrir o seletor de arquivos de jeito nenhum. Confirme se um campo `<input type="file">` visível e comum abre o seletor nesse aparelho antes de tentar outra variação do botão. Verifique também por que nenhum salvamento do aplicativo reconstruído chegou ao banco (leituras, atividades e checklists não mudaram), mesmo a leitura de dados funcionando.

**Correção exigida:**
1. Salvar os dados no banco **PRIMEIRO** e enviar a foto **DEPOIS**.
2. Se a foto falhar, manter os dados salvos, mostrar a **mensagem de erro verdadeira** e oferecer nova tentativa.
3. Se o banco falhar, não enviar a foto (sem arquivos órfãos no Storage).
4. Nunca mostrar aviso genérico no lugar do erro real.
5. **Critério de aceite:** com a senha da equipe, abrir a TR-01, tocar em "Adicionar foto", escolher uma foto, salvar e **ver a foto aparecer na máquina** — e um lançamento de horímetro/serviço também salvar e aparecer para a equipe. Teste com foto real, não só no código.

## Estrutura do projeto

```text
src/
  components/        # formulários, shell do app, tabela da frota, componentes de UI
  routes/            # páginas: index (painel), maquinas, custos, fazenda, atualizacoes
  lib/               # db.ts (useTabela/useAcoes), equipe.functions.ts, calc.ts, opcoes.ts
  integrations/supabase/  # cliente Supabase, middleware de autenticação
drizzle/             # migrações e esquema do banco (não editar à mão)
supabase/            # config.toml do projeto Supabase
public/              # arquivos estáticos (favicon, robots.txt)
```

## Licença / uso

Projeto particular do Tiago (NexLoc & Fazenda TC). A senha da equipe e as chaves do Supabase não fazem parte deste repositório.
