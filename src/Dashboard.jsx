import React, { useState, useEffect } from "react";
import { toast } from "react-toastify";

import { supabase } from "./supabase";
import "./Dashboard.css";
import StatCard from "./components/StatCard";
import BookingForm from "./components/BookingForm";
import ScheduleTable from "./components/ScheduleTable";

const PROFISSIONAIS = ["Raimundo", "Lucas", "Mateus"];
const PRECOS = { Corte: 35, Barba: 20, "Corte + Barba": 55 };

const Dashboard = () => {
  const [agendamentos, setAgendamentos] = useState([]);

  const [relatorioData, setRelatorioData] = useState("");
  const [relatorio, setRelatorio] = useState([]);
  const [mostrarRelatorio, setMostrarRelatorio] = useState(false);

  const [loading, setLoading] = useState(false);
  const [viewMoney, setViewMoney] = useState({
    total: false,
    Raimundo: false,
    Lucas: false,
    Mateus: false,
  });

  const [form, setForm] = useState({
    nome: "",
    tel: "",
    serv: "Corte",
    prof: "Raimundo",
    dataHora: "",
  });

  // ===============================
  // 🔹 CARREGAR TODOS OS AGENDAMENTOS (SEM FILTRAR STATUS)
  const carregarDados = async () => {
    const { data, error } = await supabase
      .from("agendamentos")
      .select("*")
      .order("data", { ascending: true });

    if (error) {
      console.error(error);
      return;
    }

    setAgendamentos(data || []);
  };

  useEffect(() => {
    carregarDados(); // carrega ao abrir

    const interval = setInterval(() => {
      carregarDados();
    }, 10000); // 10.000 ms = 10 segundos

    return () => clearInterval(interval); // limpa ao desmontar
  }, []);

  // ===============================
  // 🔹 SALVAR AGENDAMENTO
  const handleSave = async (novoAgendamento) => {
    try {
      const { error } = await supabase.from("agendamentos").insert([
        {
          nome: novoAgendamento.nome.toUpperCase(),
          telefone: novoAgendamento.tel.replace(/\D/g, ""),
          servico: novoAgendamento.serv,
          profissional: novoAgendamento.prof,
          data: novoAgendamento.data,
          horario: novoAgendamento.hora,
          status: "PENDENTE",
        },
      ]);

      if (error) {
        console.error(error);
        toast.error("Erro ao salvar agendamento.");
        return;
      }

      toast.success("Agendamento realizado com sucesso!");
      carregarDados();

      setForm({
        nome: "",
        tel: "",
        serv: "Corte",
        prof: "Raimundo",
        dataHora: "",
      });
    } catch (err) {
      console.error(err);
      toast.error("Erro inesperado.");
    }
  };

  // ===============================
  // 🔹 FINALIZAR SERVIÇO
  const finalizarServico = async (item) => {
    if (!window.confirm(`Finalizar ${item.nome}?`)) return;

    const { error } = await supabase
      .from("agendamentos")
      .update({ status: "FINALIZADO" })
      .eq("id", item.id);

    if (error) {
      toast.error("Erro ao finalizar: " + error.message);
      return;
    }

    await carregarDados();

    if (relatorioData) {
      const dadosAtualizados = await carregarRelatorio(relatorioData);
      setRelatorio(dadosAtualizados);
    }
  };
  // ===============================
  // 🔹 CANCELAR SERVIÇO
  const cancelarServico = async (item) => {
    if (!window.confirm(`Cancelar agendamento de ${item.nome}?`)) return;

    const { error } = await supabase
      .from("agendamentos")
      .update({ status: "CANCELADO" })
      .eq("id", item.id);

    if (error) {
      toast.error("Erro ao cancelar: " + error.message);
      return;
    }

    toast.success("Agendamento cancelado.");
    await carregarDados();
  };

  // ===============================
  // 🔹 RELATÓRIO (SOMENTE FINALIZADOS)
  const carregarRelatorio = async (dataSelecionada) => {
    const { data, error } = await supabase
      .from("agendamentos")
      .select("*")
      .eq("data", dataSelecionada)
      .eq("status", "FINALIZADO");

    if (error) {
      console.error(error);
      return [];
    }

    return data || [];
  };

  const gerarRelatorio = async () => {
    if (!relatorioData) {
      toast("Selecione uma data", { icon: "⚠️" });
      return;
    }
    setLoading(true);
    const dados = await carregarRelatorio(relatorioData);

    setRelatorio(dados);
    setMostrarRelatorio(true);
    setLoading(false);
  };

  const fecharRelatorio = () => {
    setRelatorio([]);
    setRelatorioData("");
    setMostrarRelatorio(false);
  };

  // ===============================
  // 🔹 CÁLCULOS
  const totalPro = (nome) =>
    agendamentos.filter((a) => a.profissional === nome);

  const somaMoney = (lista) =>
    lista.reduce((acc, c) => {
      const serv = (c.servico || "").trim();
      const valor = PRECOS[serv] ?? 0;
      return acc + valor;
    }, 0);

  const totalRelatorio = somaMoney(relatorio);

  const totalRelatorioPro = (nome) =>
    somaMoney(relatorio.filter((a) => a.profissional === nome));


// 📅 Data de hoje no formato correto (YYYY-MM-DD)
const hoje = new Date().toLocaleDateString("sv-SE");
console.log("Hoje:", hoje);
console.log("Datas no banco:", agendamentos.map(a => a.data));
// 🔎 Filtra agendamentos do dia (ignora cancelados)
const agendamentosHoje = agendamentos.filter((a) => {
  return String(a.data) === hoje && a.status !== "CANCELADO";
});  

  // 💰 Total faturado hoje (somente FINALIZADOS)
  const totalFaturadoHoje = somaMoney(
    agendamentosHoje.filter((a) => a.status === "FINALIZADO"),
  );

  // ===============================
  // 🔹 RENDER
  return (
    <div className="dashboard-body">
      <div className="container">
        <header className="header">
          <h1 className="title">💈 Barbearia Martins</h1>

          <StatCard
            label="Total de Agendamentos"
            value={
              viewMoney.total ? totalFaturadoHoje : agendamentosHoje.length
            }
            isMoney={viewMoney.total}
            onClick={() =>
              setViewMoney({
                ...viewMoney,
                total: !viewMoney.total,
              })
            }
          />
        </header>

        <div className="stats-grid">
          {PROFISSIONAIS.map((p) => (
            <StatCard
              key={p}
              label={p}
              value={
                viewMoney[p]
                  ? somaMoney(
                      agendamentosHoje.filter(
                        (a) =>
                          a.profissional === p && a.status === "FINALIZADO",
                      ),
                    )
                  : agendamentosHoje.filter((a) => a.profissional === p).length
              }
              isMoney={viewMoney[p]}
              onClick={() =>
                setViewMoney({
                  ...viewMoney,
                  [p]: !viewMoney[p],
                })
              }
            />
          ))}
        </div>

        <BookingForm
          form={form}
          setForm={setForm}
          profissionais={PROFISSIONAIS}
          agendamentos={agendamentos}
          onSave={handleSave}
        />

        {/* RELATÓRIO */}
        <div className="relatorio-container">
          <h2 className="relatorio-titulo">Relatório Diário</h2>

          <div className="relatorio-filtro">
            <input
              type="date"
              value={relatorioData}
              onChange={(e) => setRelatorioData(e.target.value)}
            />
            <button onClick={gerarRelatorio}>Gerar Relatório</button>
          </div>
          {loading && <p>Carregando relatório...</p>}
          {mostrarRelatorio && (
            <div className="relatorio-card">
              {relatorio.length === 0 ? (
                <p>
                  Nenhum serviço finalizado nesta data.{" "}
                  <button onClick={fecharRelatorio}>Fechar</button>
                </p>
              ) : (
                <>
                  <div className="relatorio-header">
                    <h3>💰 Total do Dia: R$ {totalRelatorio.toFixed(2)}</h3>
                    <button
                      className="btn-fechar-relatorio"
                      onClick={fecharRelatorio}
                    >
                      Fechar
                    </button>
                  </div>

                  <div className="relatorio-profissionais">
                    {PROFISSIONAIS.map((p) => (
                      <div key={p}>
                        <span>{p} </span>
                        <strong>R$ {totalRelatorioPro(p).toFixed(2)}</strong>
                      </div>
                    ))}
                  </div>
                  <div className="relatorio-lista">
                    <h4>Serviços Finalizados</h4>

                    <div className="tabela-wrapper">
                      <table>
                        <thead>
                          <tr>
                            <th>ID</th>
                            <th>Nome</th>
                            <th>Telefone</th>
                            <th>Serviço</th>
                            <th>Profissional</th>
                            <th>Data</th>
                            <th>Horário</th>
                            <th>Status</th>
                          </tr>
                        </thead>

                        <tbody>
                          {[...relatorio]
                            .sort((a, b) => a.horario.localeCompare(b.horario))
                            .map((item) => (
                              <tr key={item.id}>
                                <td>{item.id}</td>
                                <td>{item.nome}</td>
                                <td>{item.telefone}</td>
                                <td>{item.servico}</td>
                                <td>{item.profissional}</td>
                                <td>{item.data}</td>
                                <td>{item.horario}</td>
                                <td className="status-finalizado">
                                  {item.status}
                                </td>
                              </tr>
                            ))}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </>
              )}
            </div>
          )}
        </div>

        {/* TABELA MOSTRA APENAS PENDENTES */}
        <ScheduleTable
          data={agendamentos.filter((a) => a.status === "PENDENTE")}
          onFinalize={finalizarServico}
          onCancel={cancelarServico}
        />
      </div>
    </div>
  );
};

export default Dashboard;