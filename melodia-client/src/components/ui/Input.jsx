const Input = ({
  label,
  type = 'text',
  name,
  value,
  onChange,
  placeholder,
  required = false,
  error,
  icon,
  ...props
}) => {
  return (
    <div className="form-group relative">
      {label && <label htmlFor={name}>{label}</label>}
      <div className="relative flex items-center">
        {icon && (
          <span className="absolute left-3 text-[var(--text-secondary)]">
            <i className={`fas fa-${icon}`}></i>
          </span>
        )}
        <input
          type={type}
          id={name}
          name={name}
          value={value}
          onChange={onChange}
          placeholder={placeholder}
          required={required}
          className={`${icon ? '!pl-10' : ''} ${error ? '!border-[var(--danger)]' : ''}`}
          {...props}
        />
      </div>
      {error && (
        <p className="mt-1 text-[var(--danger)] text-xs font-semibold">{error}</p>
      )}
    </div>
  );
};

export default Input;
