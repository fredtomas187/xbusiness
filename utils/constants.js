export const C = {
  navy: "#0D1520",
  navy2: "#0A1018",
  navy3: "#162A42",
  border: "#1E2D40",
  gold: "#C9A84C",
  gold2: "#8B5E1A",
  text: "#E8EDF5",
  muted: "#5A7A9A",
  green: "#2ECC71",
  red: "#E05C5C",
  blue: "#5B9CF6",
};

export const VIAS = ["Em Mão", "Transferência", "Depósito", "Multicaixa", "MCX Express"];
export const BANCOS = ["BFA", "BAI", "BIC", "BCI", "Millennium Angola", "Sol", "BNI", "Outro"];
export const NEUTROS = [
  { id: "deposito", icon: "🏦", label: "Depósito Bancário" },
  { id: "levantamento", icon: "💵", label: "Levantamento" },
  { id: "transfere", icon: "↕️", label: "Transferência Interna" },
];

export const fmt = (n) =>
  `${new Intl.NumberFormat("pt-AO", { maximumFractionDigits: 0 }).format(n)} Kz`;

export const todayISO = () => new Date().toISOString().slice(0, 10);

export const daysAgoISO = (n) => {
  const d = new Date();
  d.setDate(d.getDate() - n);
  return d.toISOString().slice(0, 10);
};

export const nowStr = () =>
  new Date().toLocaleString("pt-AO", {
    day: "2-digit", month: "2-digit", year: "numeric",
    hour: "2-digit", minute: "2-digit",
  });

export function calcularIRT(salarioMensal) {
  const s = Number(salarioMensal) || 0;
  if (s <= 100000) return 0;
  if (s <= 150000) return (s - 100000) * 0.13;
  if (s <= 200000) return 6500 + (s - 150000) * 0.16;
  if (s <= 300000) return 14500 + (s - 200000) * 0.18;
  if (s <= 500000) return 32500 + (s - 300000) * 0.19;
  if (s <= 1000000) return 70500 + (s - 500000) * 0.2;
  return 170500 + (s - 1000000) * 0.25;
}

export function gerarDocumento(operacao, empresa, docCount) {
  const tipo = operacao.tempoPagamento === "prazo" ? "Fatura" : "Fatura-Recibo";
  const prefixo = operacao.tempoPagamento === "prazo" ? "FT" : "FR";
  const numero = `${prefixo} ${new Date().getFullYear()}/${String(docCount + 1).padStart(3, "0")}`;
  return {
    id: Date.now(),
    tipo,
    numero,
    operacaoId: operacao.id,
    dataHora: nowStr(),
    empresa: { ...empresa },
    cliente: operacao.clienteNome || operacao.nomeFuncionario || "—",
    descricao: operacao.descricao || operacao.label,
    valor: operacao.valor,
    valorBase: operacao.valorBase || operacao.valor,
    iva: operacao.ivaValor || 0,
    taxas: operacao.taxaValor || 0,
    tempoPagamento: operacao.tempoPagamento,
    via: operacao.viaPagamento,
    pago: operacao.tempoPagamento !== "prazo",
  };
}
