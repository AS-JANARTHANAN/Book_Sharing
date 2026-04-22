import Icon from './Icon';

const Toast = ({ toasts, removeToast }) => {
  const iconMap = {
    success: { name: 'checkCircle', color: 'white' },
    error: { name: 'xCircle', color: 'white' },
    warning: { name: 'warning', color: 'white' },
    info: { name: 'info', color: 'white' },
  };

  return (
    <div className="toast-container">
      {toasts.map(toast => {
        const iconDef = iconMap[toast.type] || iconMap.info;
        return (
          <div
            key={toast.id}
            className={`toast ${toast.type}`}
            onClick={() => removeToast(toast.id)}
            style={{ cursor: 'pointer' }}
          >
            <Icon name={iconDef.name} size={18} color={iconDef.color} style={{ flexShrink: 0 }} />
            <span>{toast.message}</span>
          </div>
        );
      })}
    </div>
  );
};

export default Toast;
