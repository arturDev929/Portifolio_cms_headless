import { useEffect } from 'react'
import { AlertCircle, CheckCircle2, Info, Trash2, X } from 'lucide-react'

const icons = {
  success: CheckCircle2,
  error: AlertCircle,
  info: Info,
  delete: Trash2,
}

const titles = {
  success: 'Concluído',
  error: 'Atenção',
  info: 'Informação',
  delete: 'Eliminação concluída',
}

function Toast({
  type = 'info',
  title,
  message,
  closeLabel = 'Fechar notificação',
  onDismiss,
}) {
  const toastType = Object.hasOwn(icons, type) ? type : 'info'
  const Icon = icons[toastType]
  const duration = toastType === 'error' ? 8000 : toastType === 'delete' ? 7000 : 6000

  useEffect(() => {
    const timeoutId = window.setTimeout(onDismiss, duration)
    return () => window.clearTimeout(timeoutId)
  }, [duration, message, onDismiss])

  return (
    <div
      className={`toast toast-${toastType}`}
      role={toastType === 'error' ? 'alert' : 'status'}
      aria-live={toastType === 'error' ? 'assertive' : 'polite'}
      aria-atomic="true"
      style={{ '--toast-duration': `${duration}ms` }}
    >
      <span className="toast-icon" aria-hidden="true"><Icon size={19} /></span>
      <div className="toast-content">
        <strong className="toast-title">{title || titles[toastType]}</strong>
        <p>{message}</p>
      </div>
      <button type="button" aria-label={closeLabel} onClick={onDismiss}>
        <X size={16} />
      </button>
    </div>
  )
}

export default Toast
