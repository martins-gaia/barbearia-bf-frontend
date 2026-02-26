import React from "react";
import { toast } from "react-toastify";

const BookingForm = ({
  form,
  setForm,
  profissionais = [],
  agendamentos = [],
  onSave
}) => {

  // 🔹 Formatar telefone (visual)
  const handleTelefone = (value) => {
    const apenasNumeros = value.replace(/\D/g, "").slice(0, 11);

    let formatado = apenasNumeros;

    if (apenasNumeros.length > 6) {
      formatado = `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2, 7)}-${apenasNumeros.slice(7)}`;
    } else if (apenasNumeros.length > 2) {
      formatado = `(${apenasNumeros.slice(0, 2)}) ${apenasNumeros.slice(2)}`;
    }

    setForm({ ...form, tel: apenasNumeros, telFormatado: formatado });
  };

const handleSave = async () => {
  const nomeLimpo = (form.nome || "").trim();

  if (!nomeLimpo || !form.tel || !form.dataHora) {
    toast.warning("Preencha todos os campos!");
    return;
  }

  if (form.tel.length < 10) {
    toast.warning("Telefone inválido!");
    return;
  }

  if (!form.dataHora.includes("T")) {
    toast.warning("Data inválida!");
    return;
  }

  const [data, horaCompleta] = form.dataHora.split("T");
  const hora = horaCompleta?.slice(0, 5);

  const agora = new Date();
  const dataSelecionada = new Date(form.dataHora);

  // ❌ Não permitir agendamento no passado
  if (dataSelecionada <= agora) {
    toast.warning("Não é possível agendar no passado!");
    return;
  }


  const diaSemana = dataSelecionada.getDay(); // 0 = Domingo

  const [horaNum, minutoNum] = hora.split(":").map(Number);
  const minutosTotais = horaNum * 60 + minutoNum;

  // 🔒 BLOQUEAR DOMINGO
  if (diaSemana === 0) {
    toast.warning("Não atendemos aos domingos!");
    return;
  }

  // 🔒 BLOQUEAR HORÁRIO FORA DO EXPEDIENTE
  const inicioSemana = 8 * 60; // 08:00
  const fimSemana = 19 * 60 + 35; // 19:35

  const inicioSabado = 8 * 60; // 08:00
  const fimSabado = 11 * 60 + 35; // 11:35

  if (diaSemana >= 1 && diaSemana <= 5) {
    if (minutosTotais < inicioSemana || minutosTotais > fimSemana) {
      toast.warning("Horário fora do expediente (Seg-Sex 08:00 às 19:35)");
      return;
    }
  }

  if (diaSemana === 6) {
    if (minutosTotais < inicioSabado || minutosTotais > fimSabado) {
      toast.warning("Horário fora do expediente (Sábado 08:00 às 11:35)");
      return;
    }
  }

  // 🔒 BLOQUEAR FERIADOS (adicione os que desejar)
  const feriados = [
    "2026-01-01",
    "2026-04-21",
    "2026-05-01",
    "2026-09-07",
    "2026-10-12",
    "2026-11-02",
    "2026-11-15",
    "2026-12-25"
  ];

  if (feriados.includes(data)) {
    toast.warning("Não atendemos em feriados!");
    return;
  }

  // ⏱️ Duração dos serviços
const duracoes = {
  Corte: 35,
  Barba: 20,
  "Corte + Barba": 55
};

const duracaoServicoAtual = duracoes[form.serv] || 30;

const inicioNovo = minutosTotais;
const fimNovo = inicioNovo + duracaoServicoAtual;

// 🔒 Verificar conflito por SOBREPOSIÇÃO de horário
const conflito = agendamentos.find((a) => {
  if (
    a.data !== data ||
    a.profissional !== form.prof ||
    a.status === "CANCELADO"
  ) {
    return false;
  }

  const [hExist, mExist] = a.horario.split(":").map(Number);
  const inicioExistente = hExist * 60 + mExist;

  const duracaoExistente = duracoes[a.serv] || 30;
  const fimExistente = inicioExistente + duracaoExistente;

  // 🔥 REGRA DE SOBREPOSIÇÃO
  return inicioNovo < fimExistente && fimNovo > inicioExistente;
});

if (conflito) {
  toast.error("Horário ocupado para este profissional!");
  return;
}
// ✅ SALVAR AGENDAMENTO
await onSave?.({
  nome: nomeLimpo,
  tel: form.tel,
  serv: form.serv,
  prof: form.prof,      
  data: data,
  hora: hora,
  
});

};

  return (
    <section className="form-container">
      <p className="form-title">ADICIONAR CLIENTE LOCAL</p>

      <div className="form-grid">

        <input
          type="text"
          placeholder="Nome"
          className="form-input"
          value={form.nome || ""}
          onChange={(e) =>
            setForm({ ...form, nome: e.target.value })
          }
        />

        <input
          type="text"
          placeholder="Telefone"
          className="form-input"
          value={form.telFormatado || ""}
          onChange={(e) => handleTelefone(e.target.value)}
        />

        <select
          className="form-input"
          value={form.serv || "Corte"}
          onChange={(e) =>
            setForm({ ...form, serv: e.target.value })
          }
        >
          <option value="Corte">Corte</option>
          <option value="Barba">Barba</option>
          <option value="Corte + Barba">Corte + Barba</option>
        </select>

        <select
          className="form-input"
          value={form.prof || ""}
          onChange={(e) =>
            setForm({ ...form, prof: e.target.value })
          }
        >
          {profissionais.map((p) => (
            <option key={p} value={p}>
              {p}
            </option>
          ))}
        </select>

        <input
          type="datetime-local"
          className="form-input"
          value={form.dataHora || ""}
          onChange={(e) =>
            setForm({ ...form, dataHora: e.target.value })
          }
        />

        <button
          type="button"
          onClick={handleSave}
          className="btn-confirmar"
        >
          CONFIRMAR
        </button>

      </div>
    </section>
  );
};

export default BookingForm;