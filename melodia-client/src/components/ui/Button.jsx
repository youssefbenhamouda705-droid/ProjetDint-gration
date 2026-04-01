const Button = ({
  children,
  type = 'button',
  variant = 'primary',
  fullWidth = false,
  disabled = false,
  loading = false,
  onClick,
  className = '',
  ...props
}) => {
  const getVariantClass = () => {
    switch (variant) {
      case 'primary': return 'btn-primary';
      case 'ghost': return 'btn-ghost';
      case 'outline': return 'btn-outline';
      case 'danger': return 'btn bg-[var(--danger)] text-white hover:bg-red-700';
      default: return 'btn-primary';
    }
  };

  const btnClasses = `btn ${getVariantClass()} ${fullWidth ? 'w-full' : ''} ${disabled || loading ? 'opacity-50 cursor-not-allowed' : ''} ${className}`;

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled || loading}
      className={btnClasses}
      {...props}
    >
      {loading ? (
        <>
          <span className="spinner mr-2"></span>
          Chargement...
        </>
      ) : (
        children
      )}
    </button>
  );
};

export default Button;
