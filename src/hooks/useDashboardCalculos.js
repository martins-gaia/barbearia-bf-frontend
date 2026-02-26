import { useMemo } from "react";

const PRECOS = {
  Corte: 35,
  Barba: 20,
  "Corte + Barba": 55,
};

export const useDashboardCalculos = (agendamentos, relatorio) => {
  // 📅 Data de hoje
  const hoje = useMemo(
    () => new Date().toLocaleDateString("sv-SE"),
    []
  );

  // 🔎 Agendamentos do dia (exceto cancelados)
  const agendamentosHoje = useMemo(() => {
    return agendamentos.filter(
      (a) => String(a.data) === hoje && a.status !== "CANCELADO"
    );
  }, [agendamentos, hoje]);

  // 💰 Função para somar valores
  const somaMoney = (lista) => {
    return lista.reduce((acc, c) => {
      const serv = (c.servico || "").trim();
      const valor = PRECOS[serv] ?? 0;
      return acc + valor;
    }, 0);
  };

  // 💰 Total faturado hoje
  const totalFaturadoHoje = useMemo(() => {
    return somaMoney(
      agendamentosHoje.filter((a) => a.status === "FINALIZADO")
    );
  }, [agendamentosHoje]);

  // 💰 Total relatório
  const totalRelatorio = useMemo(() => {
    return somaMoney(relatorio);
  }, [relatorio]);

  // 💰 Total relatório por profissional
  const totalRelatorioPro = (nome) => {
    return somaMoney(
      relatorio.filter((a) => a.profissional === nome)
    );
  };

  return {
    agendamentosHoje,
    totalFaturadoHoje,
    totalRelatorio,
    totalRelatorioPro,
      somaMoney, // 👈 ISSO PRECISA ESTAR AQUI

  };
};