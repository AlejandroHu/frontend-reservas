import { useEffect } from "react";

export function ModalConfirmacion({ isOpen, titulo, mensaje, confirmando = false, onConfirm, onCancel }) {
  useEffect(() => {
    if (!isOpen) return;
    const cerrarConEscape = (e) => {
      if (e.key === 'Escape' && !confirmando) onCancel();
    };
    window.addEventListener('keydown', cerrarConEscape);
    return () => window.removeEventListener('keydown', cerrarConEscape);
  }, [isOpen, confirmando, onCancel]);

  if (!isOpen) return null;

  return (
    <div style={{ position: 'fixed', inset: 0, backgroundColor: 'rgba(15, 23, 42, 0.5)', backdropFilter: 'blur(4px)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1100, padding: '16px' }}>
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="modal-titulo"
        style={{ backgroundColor: '#ffffff', borderRadius: '12px', padding: '24px', maxWidth: '400px', width: '100%', boxShadow: '0 20px 25px -5px rgba(0, 0, 0, 0.1), 0 10px 10px -5px rgba(0, 0, 0, 0.04)', border: '1px solid #e2e8f0' }}
      >
        <h3 id="modal-titulo" style={{ marginTop: 0, color: '#0f172a', fontSize: '18px' }}>
          {titulo || '¿Estás seguro?'}
        </h3>

        <p style={{ color: '#64748b', fontSize: '14px', marginBottom: '24px', lineHeight: '1.5' }}>
          {mensaje}
        </p>

        <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '12px' }}>
          <button
            onClick={onCancel}
            disabled={confirmando}
            style={{ padding: '8px 16px', borderRadius: '6px', border: '1px solid #cbd5e1', backgroundColor: '#ffffff', color: '#475569', fontSize: '14px', fontWeight: '500', cursor: 'pointer' }}
          >
            Volver
          </button>
          <button
            onClick={onConfirm}
            disabled={confirmando}
            autoFocus
            style={{ padding: '8px 16px', borderRadius: '6px', border: 'none', backgroundColor: '#ef4444', color: '#ffffff', fontSize: '14px', fontWeight: '600', cursor: confirmando ? 'not-allowed' : 'pointer', opacity: confirmando ? 0.7 : 1 }}
          >
            {confirmando ? 'Cancelando...' : 'Sí, cancelar'}
          </button>
        </div>
      </div>
    </div>
  );
}