import { useState, useEffect } from "react";

export function CanteiroModal({ isOpen, onClose, onSave, canteiroParaEditar }) {
  const [nome, setNome] = useState("");
  const [cultura, setCultura] = useState("");

  useEffect(() => {
    if (canteiroParaEditar) {
      setNome(canteiroParaEditar.nome);
      setCultura(canteiroParaEditar.cultura);
    } else {
      setNome("");
      setCultura("");
    }
  }, [canteiroParaEditar, isOpen]);

  if (!isOpen) return null;

  function handleSubmit(e) {
    e.preventDefault();
    onSave({ nome, cultura, id: canteiroParaEditar?.id });
    onClose();
  }

  return (
  
  );
}
