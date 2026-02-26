import { useState, useEffect } from "react";
import { supabase } from "../supabase";
import { toast } from "react-toastify";

export const useAgendamentos = () => {
  const [agendamentos, setAgendamentos] = useState([]);
  const [relatorio, setRelatorio] = useState([]);
  const [loading, setLoading] = useState(false);

  // 🔹 Carregar todos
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
    carregarDados();

    const interval = setInterval(() => {
      carregarDados();
    }, 30000);

    return () => clearInterval(interval);
  }, []);

  // 🔹 Salvar
  const salvarAgendamento = async (novoAgendamento) => {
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
      toast.error("Erro ao salvar agendamento.");
      return false;
    }

    toast.success("Agendamento realizado com sucesso!");
    await carregarDados();
    return true;
  };

  // 🔹 Finalizar
  const finalizarServico = async (item) => {
    if (!window.confirm(`Finalizar ${item.nome}?`)) return;

    const { error } = await supabase
      .from("agendamentos")
      .update({ status: "FINALIZADO" })
      .eq("id", item.id);

    if (error) {
      toast.error("Erro ao finalizar.");
      return;
    }

    await carregarDados();
  };

  // 🔹 Cancelar
  const cancelarServico = async (item) => {
    if (!window.confirm(`Cancelar ${item.nome}?`)) return;

    const { error } = await supabase
      .from("agendamentos")
      .update({ status: "CANCELADO" })
      .eq("id", item.id);

    if (error) {
      toast.error("Erro ao cancelar.");
      return;
    }

    toast.success("Agendamento cancelado.");
    await carregarDados();
  };

  // 🔹 Relatório
  const carregarRelatorio = async (dataSelecionada) => {
    setLoading(true);

    const { data, error } = await supabase
      .from("agendamentos")
      .select("*")
      .eq("data", dataSelecionada)
      .eq("status", "FINALIZADO");

    if (error) {
      console.error(error);
      setLoading(false);
      return;
    }

    setRelatorio(data || []);
    setLoading(false);
  };

  return {
    agendamentos,
    relatorio,
    loading,
    salvarAgendamento,
    finalizarServico,
    cancelarServico,
    carregarRelatorio,
  };
};