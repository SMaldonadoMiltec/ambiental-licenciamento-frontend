# Design System — Cadastro de Solicitação de Processo (Wizard)

> **Arquivos de referência:**  
> `src/components/InscricaoWizard.tsx`  
> `src/components/InscricaoStepper.tsx`  
> `src/pages/inscricao/TipoLicencaPage.tsx`  
> `src/pages/inscricao/EmpreendimentoPageNew.tsx`  
> `src/pages/inscricao/ParticipantesPage.tsx`  
> `src/pages/inscricao/LicencaSolicitadaPage.tsx`  
> `src/pages/inscricao/RevisaoPage.tsx`  
> **Gerado em:** 15 de maio de 2026

---

## 1. Visão Geral do Fluxo

O cadastro de uma nova solicitação de processo é um **wizard multi-etapas** com 5 passos sequenciais:

| Passo | Chave | Título |
|---|---|---|
| 1 | `TIPO_LICENCA` | Licença Solicitada |
| 2 | `EMPREENDIMENTO` | Empreendimento |
| 3 | `PARTICIPANTES` | Partícipes |
| 4 | `DOCUMENTACAO` | Documentos |
| 5 | `REVISAO` | Revisão |

---

## 2. Wrapper do Wizard (`InscricaoWizard`)

```
div.space-y-6
  ├─ Header Actions  (flex col/row, ícone + título + ID do processo)
  ├─ <InscricaoStepper />
  ├─ div.bg-white.rounded-lg.shadow-sm.border.border-gray-200.min-h-[600px]
  │    └─ <StepAtual />  (renderizado conforme currentStep)
  └─ [Footer de processo ativo — exibido quando processoId existe]
```

### 2.1 Header do Wizard

```
div.flex.flex-col.xl:flex-row.items-start.xl:items-center.justify-between.gap-3
  └─ div.flex.items-center.space-x-3
       ├─ Ícone de contexto (w-8 h-8 rounded-lg flex items-center justify-center)
       └─ div
            ├─ h1.text-lg.font-semibold.text-gray-900  →  título dinâmico
            └─ p.text-sm.text-gray-500  →  "Processo #ID" (condicional)
```

**Ícone de contexto:**

| Modo | Cor de fundo | Ícone |
|---|---|---|
| Nova inscrição | `bg-green-600` | `<FileText>` — `w-5 h-5 text-white` |
| Edição | `bg-amber-600` | `<Pencil>` — `w-5 h-5 text-white` |

**Título dinâmico:**

| Modo | Título |
|---|---|
| Nova inscrição | "Nova Inscrição" |
| Edição | "Editar Solicitação" |

### 2.2 Footer de Processo Ativo

```
div.bg-white.border.border-gray-200.rounded-lg.shadow-lg.p-3
  └─ div.flex.items-center.space-x-2.text-sm
       ├─ div.w-2.h-2.bg-green-500.rounded-full  (indicador online)
       ├─ span.text-gray-600  →  "Processo ativo:"
       └─ span.font-medium.text-gray-900  →  "#ID"
```

---

## 3. Componente Stepper (`InscricaoStepper`)

### 3.1 Container

```
div.bg-white.border-b.border-gray-200.px-2(sm:px-4)(lg:px-6).py-3(sm:py-4)
  └─ nav[aria-label="Progress"]
       └─ div.overflow-x-auto (scrollbar customizado)
            └─ ol.flex.items-center.justify-center.gap-1(sm:gap-2).min-w-max.mx-auto
```

**Scrollbar inline style:**
```
scrollbarWidth: 'thin'
scrollbarColor: '#cbd5e1 #f1f5f9'
```

### 3.2 Loading Skeleton

```
li.flex.items-center.gap-2
  ├─ div.w-8.h-8.bg-gray-200.rounded-full.animate-pulse
  └─ div.w-20.h-4.bg-gray-200.rounded.animate-pulse
```

### 3.3 Item de Step

```
li.flex.items-center.gap-1(sm:gap-2)
  └─ div.flex.items-center.gap-1(sm:gap-2)  [cursor-pointer | cursor-not-allowed opacity-50]
       ├─ Círculo (w-7 h-7 / sm:w-8 h-8, rounded-full, border-2)
       └─ p.text-xs(sm:text-sm).font-medium.whitespace-nowrap
```

**Estados do círculo:**

| Status | `circle` classes | `text` classes |
|---|---|---|
| `completed` | `bg-green-600 text-white border-green-600` | `text-green-600` |
| `current` | `bg-blue-600 text-white border-blue-600` | `text-blue-600 font-semibold` |
| `upcoming` | `bg-white text-gray-600 border-gray-300` | `text-gray-600` |
| `disabled` | `bg-gray-100 text-gray-400 border-gray-200` | `text-gray-400` |

**Conteúdo do círculo por status:**

| Status | Conteúdo |
|---|---|
| `completed` | `<CheckCircle>` — `w-4 h-4` (mobile) / `w-5 h-5` (sm+) |
| `current` | Ícone do step — `w-3.5 h-3.5` (mobile) / `w-4 h-4` (sm+) |
| outros | Número do step — `text-xs sm:text-sm font-medium` |

**Ícones por chave de step:**

| Chave | Ícone |
|---|---|
| `TIPO_LICENCA` | `<FileText>` |
| `EMPREENDIMENTO` | `<Building>` |
| `PARTICIPANTES` | `<Users>` |
| `LICENCA` | `<FileText>` |
| `DOCUMENTACAO` | `<Upload>` |
| `REVISAO` | `<FileCheck>` |
| (fallback) | `<Circle>` |

### 3.4 Conector entre Steps

```
li
  └─ span.text-base(sm:text-xl).leading-none.transition-colors.duration-300
       →  "➤"
       cor: text-green-800 (step já passou) | text-gray-300 (step futuro)
```

---

## 4. Padrões Compartilhados entre Etapas

### 4.1 Wrapper de Conteúdo de Cada Etapa

```
div.p-6
  ├─ Cabeçalho da etapa (mb-6)
  ├─ Conteúdo
  └─ Rodapé de navegação (flex justify-between, border-t border-gray-200, pt-6 mt-6)
```

### 4.2 Cabeçalho Padrão de Etapa

```
div.mb-6
  ├─ div.flex.items-center.gap-2.mb-2
  │    ├─ <Ícone da etapa> — w-6 h-6 {cor}
  │    └─ h2.text-2xl.font-bold.text-gray-900  →  título
  └─ p.text-gray-600  →  subtítulo/instrução
```

### 4.3 Botões de Navegação (Voltar / Próximo)

| Botão | Classes |
|---|---|
| **Voltar** | `px-6 py-2 text-gray-600 hover:text-gray-800 flex items-center gap-2` |
| **Próximo (azul)** | `px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed flex items-center gap-2` |
| **Próximo (verde)** | `px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 disabled:opacity-50 disabled:cursor-not-allowed flex items-center gap-2` |

Ícones de navegação: `<ArrowLeft>` e `<ArrowRight>` — `w-4 h-4`

### 4.4 Inputs de Formulário

**Input de texto padrão:**
```
w-full px-3 py-2 border border-gray-300 rounded-lg
focus:outline-none focus:ring-2 focus:ring-blue-500
```

**Input com foco verde (Empreendimento e Partícipes):**
```
w-full px-4 py-2 border border-gray-300 rounded-lg
focus:outline-none focus:ring-2 focus:ring-green-500
```

**Select padrão:**
```
w-full px-4 py-2 border border-gray-300 rounded-lg
focus:outline-none focus:ring-2 focus:ring-blue-500
```

**Label obrigatório:**
```html
<label class="block text-sm font-medium text-gray-700 mb-1">
  Texto <span class="text-red-500">*</span>
</label>
```

### 4.5 Loading de Tela Inteira (dentro da etapa)

```
div.p-6
  └─ div.flex.items-center.justify-center.min-h-[400px]
       └─ div.text-center
            ├─ div.w-12.h-12.border-4.border-blue-600.border-t-transparent.rounded-full.animate-spin.mx-auto.mb-4
            └─ p.text-gray-600  →  mensagem
```

### 4.6 Alerta de Aviso (Amarelo)

```
div.bg-yellow-50.border.border-yellow-200.rounded-lg.p-4
  └─ div.flex.items-start.gap-3
       ├─ <AlertTriangle> — w-5 h-5 text-yellow-600 mt-0.5 flex-shrink-0
       └─ div
            ├─ h4.font-medium.text-yellow-900
            └─ p.text-sm.text-yellow-800.mt-1
```

### 4.7 Alerta de Erro (Vermelho)

```
div.bg-red-50.border.border-red-200.rounded-lg.p-3
  └─ p.text-sm.text-red-800
```

---

## 5. Etapa 1 — Licença Solicitada (`TipoLicencaPage`)

**Ícone da etapa:** `<FileText>` — `w-6 h-6 text-blue-600`

### 5.1 Seção "Licença Anterior"

```
div.bg-gray-50.rounded-lg.p-6.border.border-gray-200
  └─ h3.text-lg.font-semibold.text-gray-900.mb-4 → "Licença Anterior"
```

**Radio buttons:**
```
label.flex.items-center.cursor-pointer
  ├─ input[type=radio].mr-2.w-4.h-4.text-blue-600.focus:ring-blue-500
  └─ span.text-sm.text-gray-700
```

**Grid de campos condicionais (visível quando "Sim"):**
```
div.grid.grid-cols-1.md:grid-cols-3.gap-4.mt-4
```

Campos: Número da Licença (text), Validade (date), Órgão Emissor (text)

### 5.2 Seletor de Tipo de Licença

```
div
  ├─ label  →  "Tipo de Licença *"
  └─ select.w-full.px-4.py-2.border.border-gray-300.rounded-lg.focus:ring-2.focus:ring-blue-500
```

### 5.3 Botão de Avanço

```
div.flex.justify-end.pt-6.mt-6.border-t.border-gray-200
  └─ button.px-6.py-2.bg-blue-600.text-white.rounded-lg.hover:bg-blue-700
              .disabled:bg-gray-300.disabled:cursor-not-allowed.flex.items-center.gap-2
```

Texto: "Próximo" / "Salvando..." + `<ArrowRight>`  
Desabilitado quando: `!selectedLicenseTypeId`

---

## 6. Etapa 2 — Empreendimento (`EmpreendimentoPageNew`)

**Ícone da etapa:** `<Building>` — `w-6 h-6 text-green-600`  
**Cor de destaque:** verde (`green-600`)

### 6.1 Aviso Informativo

```
div.bg-yellow-50.border.border-yellow-200.rounded-lg.p-4.mb-6
  ├─ <AlertTriangle> — text-yellow-600
  ├─ h4.font-medium.text-yellow-900 → "Empreendimento Pré-Cadastrado"
  └─ p.text-sm.text-yellow-800
```

### 6.2 Campo de Busca

```
div.flex.gap-2
  ├─ input.flex-1.px-4.py-2.border.border-gray-300.rounded-lg.focus:ring-green-500
  └─ button.px-6.py-2.bg-green-600.text-white.rounded-lg.hover:bg-green-700
              .disabled:bg-gray-300.flex.items-center.gap-2
```

Ícone: `<Search>` — `w-4 h-4`  
Estado carregando: texto "Buscando..."

### 6.3 Card de Empreendimento Selecionado

```
div.bg-green-50.border-2.border-green-300.rounded-lg.p-6.mb-6
  └─ div.flex.items-start.justify-between
       ├─ <CheckCircle> — w-6 h-6 text-green-600 mt-0.5 flex-shrink-0
       ├─ Dados (Nome, Tipo, Endereço, Status)
       └─ Botão "Remover" — px-3 py-1 text-sm text-red-600 border border-red-300 rounded hover:bg-red-50
```

**Badge de status:**
```html
<span class="inline-block px-2 py-0.5 bg-green-200 text-green-800 text-xs rounded">
  {status}
</span>
```

### 6.4 Lista de Resultados da Busca

```
div.space-y-3.mb-6
  └─ div.bg-white.border.border-gray-200.rounded-lg.p-4
              .hover:border-green-500.hover:shadow-md.transition-all.cursor-pointer
       ├─ h4.font-semibold.text-gray-900.mb-1
       ├─ p.text-sm.text-gray-600
       └─ span.px-2.py-1.bg-green-100.text-green-700.text-xs.rounded  →  status
```

### 6.5 Estado Vazio de Busca

```
div.text-center.py-8.bg-gray-50.rounded-lg.border.border-gray-200
  ├─ <Building> — w-12 h-12 text-gray-400 mx-auto mb-3
  ├─ p.text-gray-600 → "Nenhum empreendimento encontrado"
  └─ p.text-sm.text-gray-500.mt-1
```

---

## 7. Etapa 3 — Partícipes (`ParticipantesPage`)

**Cor de destaque:** verde (`green-600`)

### 7.1 Lista de Partícipes Adicionados

```
div.space-y-4.mb-6
  └─ div.border.border-gray-200.rounded-lg.p-4.hover:bg-gray-50
       └─ div.flex.items-center.justify-between
            ├─ div.flex.items-center.space-x-4
            │    ├─ Ícone do tipo de pessoa
            │    └─ div
            │         ├─ div.flex.items-center.space-x-2
            │         │    ├─ h3.font-medium.text-gray-900  →  nome
            │         │    ├─ Badge de papel
            │         │    └─ [Badge "Do Empreendimento" — condicional]
            │         └─ p.text-sm.text-gray-600  →  CPF/CNPJ
            └─ Botão remover (condicional)
```

**Botão remover participante:**
```
button.p-2.text-red-600.hover:text-red-800.hover:bg-red-50.rounded-lg.transition-colors
  └─ <Trash2> — w-4 h-4
```

**Badges de papel:**

| Papel | Classes |
|---|---|
| REQUERENTE | `bg-blue-100 text-blue-800` |
| PROCURADOR | `bg-purple-100 text-purple-800` |
| RESPONSAVEL_TECNICO_ESTUDO | `bg-green-100 text-green-800` |
| Do Empreendimento | `bg-gray-100 text-gray-500` |

Tamanho do badge: `px-2 py-1 text-xs font-medium rounded-full`

### 7.2 Estado Vazio de Partícipes

```
div.flex.items-center.gap-3.py-3.px-4
  .border.border-dashed.border-gray-300.rounded-lg.text-gray-500
  ├─ <Users> — w-5 h-5 text-gray-400 shrink-0
  └─ span.text-sm  →  mensagem de instrução
```

### 7.3 Painel "Adicionar Participante"

```
div.border.border-gray-200.rounded-lg.p-5.bg-gray-50
  ├─ h3.text-sm.font-semibold.text-gray-900.mb-4.flex.items-center.gap-2
  │    ├─ <Plus> — w-4 h-4
  │    └─ "Adicionar Participante"
  └─ [Sub-estado: buscando pessoa | pessoa selecionada]
```

#### 7.3.1 Sub-estado: Buscando Pessoa

```
input.w-full.p-3.pl-10.border.border-gray-300.rounded-lg
      .focus:ring-2.focus:ring-green-500.bg-white
  [<Search> w-5 h-5 text-gray-400 absolute left-3 top-3.5]
```

**Spinner de busca:**
```
div.w-6.h-6.border-4.border-green-200.border-t-green-600.rounded-full.animate-spin.mx-auto
```

**Tabela de resultados:**
```
div.border.border-gray-200.rounded-lg.overflow-hidden.bg-white
  └─ table.w-full
       ├─ thead.bg-gray-50 → th × 4 (Tipo, Documento, Nome, Ação) — text-xs font-medium text-gray-500
       └─ tbody.divide-y.divide-gray-200
            └─ tr.hover:bg-gray-50 → td.px-4.py-3.text-sm
```

Botão "Selecionar": `px-3 py-1 text-sm bg-green-600 text-white rounded hover:bg-green-700`

#### 7.3.2 Sub-estado: Pessoa Selecionada

```
div.flex.items-start.gap-3.border.border-gray-200.rounded-lg.p-3.bg-white
  ├─ Ícone do tipo
  ├─ div.flex-1
  │    ├─ p.font-medium.text-gray-900
  │    └─ p.text-sm.text-gray-500
  └─ button.text-gray-400.hover:text-gray-600 → <X> w-4 h-4
```

**Select de papel:**
```
select.w-full.p-3.border.border-gray-300.rounded-lg
       .focus:ring-2.focus:ring-green-500.bg-white
```

**Aviso PJ (Pessoa Jurídica):**
```
p.text-xs.text-amber-600.mt-1.flex.items-center.gap-1
  └─ <AlertTriangle> — w-3 h-3
```

### 7.4 Painel de Dados do Responsável Técnico

```
div.space-y-3.p-4.bg-blue-50.border.border-blue-200.rounded-lg
  ├─ h4.text-sm.font-semibold.text-blue-900
  └─ div.grid.grid-cols-1.md:grid-cols-2.gap-3
       └─ inputs.w-full.p-2.border.border-gray-300.rounded.focus:ring-2.focus:ring-green-500.bg-white
```

Campos: Conselho de Classe *, Número de Registro *, Número da ART *, Validade da ART (date)

### 7.5 Painel de Dados da Procuração

```
div.space-y-3.p-4.bg-purple-50.border.border-purple-200.rounded-lg
  ├─ h4.text-sm.font-semibold.text-purple-900
  └─ div.grid.grid-cols-1.md:grid-cols-2.gap-3
```

Campos: Documento de Procuração *, URL do Arquivo *, Data da Procuração (date), Validade da Procuração (date), Tipo de Procuração (select), Poderes Outorgados (textarea rows=2, md:col-span-2)

Todos os inputs: `focus:ring-2 focus:ring-green-500 bg-white`

### 7.6 Botões do Painel "Adicionar Participante"

```
div.flex.justify-end.gap-2.pt-2.border-t.border-gray-200
  ├─ Cancelar:  px-4 py-2 text-gray-700 border border-gray-300 rounded-lg hover:bg-gray-50 text-sm
  └─ Adicionar: px-5 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700
                           disabled:opacity-50 flex items-center gap-2 text-sm
```

### 7.7 Alerta "Requerente obrigatório"

```
div.mb-6.bg-yellow-50.border.border-yellow-200.rounded-lg.p-4
  ├─ <AlertTriangle> — w-5 h-5 text-yellow-600 mt-0.5
  ├─ h4.font-medium.text-yellow-900 → "Requerente obrigatório"
  └─ p.text-sm.text-yellow-800.mt-1
```

---

## 8. Etapa 4 — Documentos (`LicencaSolicitadaPage`)

**Ícone da etapa:** `<FileText>` — `w-6 h-6 text-blue-600`

### 8.1 Seção: Documentos Já Enviados (modo edição)

```
div.bg-green-50.border.border-green-200.rounded-lg.p-4
  ├─ h3.text-lg.font-semibold.text-green-900.mb-4.flex.items-center.gap-2
  │    ├─ <CheckCircle> — w-5 h-5
  │    └─ "Documentos já enviados"
  └─ div.space-y-3
       └─ div.flex.items-center.justify-between
                  .bg-white.border.border-green-200.rounded-lg.px-4.py-3
            ├─ div.flex.items-center.gap-3.min-w-0.flex-1
            │    ├─ <FileText> — w-5 h-5 text-green-600 flex-shrink-0
            │    └─ div.min-w-0
            │         ├─ p.text-sm.font-medium.text-gray-900.truncate  →  nome do arquivo
            │         └─ div.flex.items-center.gap-2.text-xs.text-gray-500
            │              ├─ Badge tipo obrigatório/opcional
            │              ├─ tamanho em MB (condicional)
            │              └─ data de envio (condicional)
            └─ div.flex.items-center.gap-1.flex-shrink-0.ml-3  →  botões de ação
```

**Badges de tipo de documento:**

| Tipo | Classes |
|---|---|
| OBRIGATÓRIO | `px-1.5 py-0.5 font-semibold bg-red-100 text-red-700 rounded` |
| OPCIONAL | `px-1.5 py-0.5 font-semibold bg-gray-100 text-gray-600 rounded` |

**Botões de ação no documento existente:**

| Botão | Classes | Ícone |
|---|---|---|
| Visualizar | `p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors` | `<Eye> w-4 h-4` |
| Baixar | `p-2 text-green-600 hover:bg-green-50 rounded-lg transition-colors` | `<Download> w-4 h-4` |
| Substituir | `p-2 text-amber-600 hover:bg-amber-50 rounded-lg disabled:opacity-50` | `<RefreshCw> w-4 h-4` |
| Excluir | `p-2 text-red-600 hover:bg-red-50 rounded-lg disabled:opacity-50` | `<Trash2> w-4 h-4` |

**Spinner de ação em andamento:**
```
div.w-4.h-4.border-2.border-{cor}-600.border-t-transparent.rounded-full.animate-spin
```

### 8.2 Seções de Upload

```
div.space-y-6
  ├─ h3.text-lg.font-semibold.text-gray-900.mb-4 → "Documentos Obrigatórios"
  │    └─ div.space-y-3
  └─ div.mt-6
       ├─ h3 → "Documentos Opcionais"
       └─ div.space-y-3
```

---

## 9. Etapa 5 — Revisão e Submissão (`RevisaoPage`)

**Cor de destaque:** verde (`green-600`)

### 9.1 Estado: Submetendo

```
div.flex.items-center.justify-center.min-h-[600px]
  └─ div.text-center
       ├─ div.w-12.h-12.border-4.border-green-600.border-t-transparent.rounded-full.animate-spin.mx-auto.mb-4
       ├─ p.text-gray-800.font-semibold.text-base  →  mensagem do step atual
       └─ p.text-gray-500.text-sm.mt-1  →  descrição complementar
```

### 9.2 Estrutura das Seções de Revisão

Cada seção segue o padrão:

```
div.space-y-4
  ├─ h3.text-lg.font-medium.text-gray-900.flex.items-center.gap-2
  │    ├─ <Ícone> — w-5 h-5
  │    └─ "Título (quantidade)"
  └─ div.space-y-3
       └─ div.border.border-gray-200.rounded-lg.p-4
```

**Card de item revisado:**
```
div.flex.items-center.justify-between
  ├─ div
  │    ├─ div.flex.items-center.space-x-2.mb-1
  │    │    ├─ span.font-medium.text-gray-900  →  nome
  │    │    └─ badges de tipo/papel
  │    └─ p.text-sm.text-gray-600  →  CPF/CNPJ
  └─ <CheckCircle> — w-5 h-5 text-green-500
```

**Card de partícipe do empreendimento:**
```
div.border.border-blue-100.bg-blue-50.rounded-lg.p-4
  └─ <CheckCircle> — w-5 h-5 text-blue-400
```

**Estado vazio na seção:**
```
div.text-center.py-6.border.border-gray-200.rounded-lg
  ├─ <AlertTriangle> — w-8 h-8 text-red-400 mx-auto mb-2
  └─ p.text-red-600
```

**Badges usados na revisão:**

| Tipo | Classes |
|---|---|
| PF / PJ | `px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full` |
| Papel / Função | `px-2 py-1 text-xs font-medium bg-gray-100 text-gray-800 rounded-full` |
| Código da licença | `px-2 py-1 text-xs font-medium bg-blue-100 text-blue-800 rounded-full` |

---

## 10. Paleta de Cores

| Token | Uso principal |
|---|---|
| `blue-600 / blue-700` | Ação primária, foco de inputs, step atual, etapa Licença |
| `green-600 / green-700` | Etapas Empreendimento e Partícipes; submissão; itens completos |
| `green-500` | Indicador "processo ativo"; checkmark de revisão |
| `amber-600` | Ícone modo edição; botão substituir documento |
| `gray-50 / gray-100` | Fundos de seção e hover |
| `gray-200 / gray-300` | Bordas padrão |
| `gray-400` | Ícones decorativos |
| `gray-600 / gray-700 / gray-900` | Textos (terciário / secundário / primário) |
| `yellow-50 / yellow-200 / yellow-600 / yellow-900` | Avisos informativos |
| `red-50 / red-100 / red-200 / red-500 / red-600 / red-700` | Erros e campos obrigatórios |
| `blue-50 / blue-100 / blue-200 / blue-800 / blue-900` | Painel de dados do Responsável Técnico |
| `purple-50 / purple-200 / purple-800 / purple-900` | Painel de dados do Procurador |

---

## 11. Ícones (Lucide React)

| Ícone | Contexto |
|---|---|
| `FileText` | Wizard (nova inscrição), step Licença, etapa Documentos, revisão Tipo Licença |
| `Pencil` | Wizard (modo edição) |
| `Users` | Step Partícipes, revisão de partícipes |
| `Building` | Step Empreendimento |
| `Upload` | Step Documentos (stepper) |
| `FileCheck` | Step Revisão (stepper) |
| `CheckCircle` | Step completo, empreendimento selecionado, revisão |
| `Circle` | Fallback de ícone de step |
| `ArrowLeft / ArrowRight` | Navegação entre etapas |
| `Search` | Campos de busca (empreendimento e partícipes) |
| `AlertTriangle` | Avisos e validações |
| `Plus` | Adicionar participante |
| `Trash2` | Remover participante / documento |
| `X` | Cancelar seleção de pessoa |
| `Eye` | Visualizar documento |
| `Download` | Baixar documento |
| `RefreshCw` | Substituir documento |
| `Home / Globe` | Ícones de tipo de pessoa (PF/PJ) |

---

## 12. Responsividade

| Breakpoint | Comportamento |
|---|---|
| Mobile (< `sm`) | Stepper em scroll horizontal; grids em coluna única; textos reduzidos |
| `sm` (≥ 640px) | Stepper com gap maior; padding aumentado |
| `md` (≥ 768px) | Grids de 2–3 colunas nos formulários de Licença e Partícipes |
| `xl` (≥ 1280px) | Header do wizard em linha horizontal |

---

## 13. Bibliotecas de Suporte

| Biblioteca | Uso |
|---|---|
| `react-toastify` | Notificações de erro, sucesso e aviso |
| `lucide-react` | Ícones |
| `tailwindcss` | Estilização utilitária |
| `zustand` (via `useInscricaoStore`) | Estado global do wizard (etapa atual, dados, partícipes) |
| `InscricaoContext` | `processoId` e integração com workflow engine |
| `EnterpriseContext` | Contexto do empreendimento ativo |
