import React from "react";

const ScheduleTable = ({ data = [], onFinalize, onCancel }) => {
  const sortedData = [...data].sort((a, b) =>
    `${a.data} ${a.horario}`.localeCompare(`${b.data} ${b.horario}`)
  );

  return (
    <div className="table-wrapper">
      <table className="table-barber">
        <thead>
          <tr>
            <th>Cliente</th>
            <th>Telefone</th>
            <th>Serviço</th>
            <th>Profissional</th>
            <th>Data</th>
            <th>Horário</th>
            <th>Ações</th>
          </tr>
        </thead>

        <tbody>
          {sortedData.length === 0 ? (
            <tr>
              <td
                colSpan="7"
                className="text-muted"
                style={{ textAlign: "center", padding: "2rem" }}
              >
                Nenhum agendamento pendente.
              </td>
            </tr>
          ) : (
            sortedData.map((agendamento) => (
              <tr key={agendamento.id}>
                <td className="font-bold">{agendamento.nome}</td>
                <td>{agendamento.telefone}</td>
                <td>{agendamento.servico}</td>
                <td className="text-gold">{agendamento.profissional}</td>
                <td>{agendamento.data}</td>
                <td>{agendamento.horario}</td>
                <td>
                  <div className="acoes-botoes">
                    <button
                      className="btn-finalizar"
                      onClick={() => onFinalize?.(agendamento)}
                    >
                      Finalizar
                    </button>

                    <button
                      className="btn-cancelar"
                      onClick={() => onCancel?.(agendamento)}
                    >
                      Cancelar
                    </button>
                  </div>
                </td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
};

export default ScheduleTable;