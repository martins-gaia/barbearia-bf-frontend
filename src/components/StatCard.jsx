import React from "react";

const StatCard = ({ label, value, isMoney = false, onClick }) => {
  const valorFormatado = isMoney
    ? Number(value || 0).toLocaleString("pt-BR", {
        style: "currency",
        currency: "BRL",
      })
    : value;

  return (
    <div className="stat-card" onClick={onClick}>
      <div className="stat-label">{label}</div>
      <div className="stat-value">{valorFormatado}</div>
    </div>
  );
};

export default StatCard;