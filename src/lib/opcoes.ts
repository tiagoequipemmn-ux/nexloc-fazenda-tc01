import type { Campo } from "@/components/formulario";

export const CATEGORIAS_CUSTO = [
  { valor: "combustivel", rotulo: "Combustível" },
  { valor: "lubrificantes", rotulo: "Lubrificantes" },
  { valor: "filtros", rotulo: "Filtros" },
  { valor: "outros", rotulo: "Outros insumos" },
];

export const TIPOS_FAZENDA = [
  { valor: "reforma_pasto", rotulo: "Reforma de pasto" },
  { valor: "insumos", rotulo: "Insumos" },
  { valor: "mao_de_obra", rotulo: "Mão de obra" },
  { valor: "servico_maquina", rotulo: "Serviço de máquina" },
];

export const TIPOS_GADO = [
  { valor: "nascimento", rotulo: "Nascimento" },
  { valor: "compra", rotulo: "Compra" },
  { valor: "venda", rotulo: "Venda" },
  { valor: "morte", rotulo: "Morte" },
  { valor: "transferencia", rotulo: "Transferência" },
  { valor: "vacinacao", rotulo: "Vacinação" },
  { valor: "vermifugacao", rotulo: "Vermifugação" },
  { valor: "pesagem", rotulo: "Pesagem" },
];

export const ITENS_CHECKLIST = [
  "Nível do óleo do motor",
  "Nível do óleo hidráulico",
  "Água do radiador",
  "Pneus e rodas",
  "Sem vazamentos",
  "Luzes e alarmes",
  "Graxa nos pinos",
  "Filtro de ar limpo",
];

export const rotuloDe = (lista: { valor: string; rotulo: string }[], valor: string) =>
  lista.find((o) => o.valor === valor)?.rotulo ?? valor;

export const cabeca = (titulo: string, descricao: string) => ({
  meta: [
    { title: `${titulo} · NexLoc & Fazenda TC` },
    { name: "description", content: descricao },
    { property: "og:title", content: `${titulo} · NexLoc & Fazenda TC` },
    { property: "og:description", content: descricao },
    { property: "og:type", content: "website" },
    { name: "twitter:card", content: "summary" },
  ],
});

export const CAMPOS_MAQUINA: Campo[] = [
  { nome: "codigo", rotulo: "Código (ex.: NX-02)", obrigatorio: true },
  { nome: "nome", rotulo: "Tipo de máquina", obrigatorio: true },
  { nome: "marca_modelo", rotulo: "Marca e modelo" },
  { nome: "ano", rotulo: "Ano (opcional)", tipo: "numero" },
  { nome: "serial", rotulo: "Número de série (opcional)" },
  { nome: "horimetro", rotulo: "Horímetro atual em horas (opcional)", tipo: "numero", dica: "Pode ficar em branco ou ser 0." },
  { nome: "horimetro_data", rotulo: "Data do horímetro (opcional)", tipo: "data" },
  { nome: "observacoes", rotulo: "Observações", tipo: "area" },
  { nome: "foto_url", rotulo: "Foto da máquina", tipo: "foto" },
];

