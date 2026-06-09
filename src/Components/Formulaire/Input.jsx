function Input({
  label,
  type = "text",
  placeholder = "",
  value,
  onChange,
  name,
  className = "",
  disabled = false,
  error = "",
  ...props
}) {
  function handleChange(e) {
    onChange(e.target.value);
  }

  return (
    <div className="flex flex-col gap-1">
      {label && (
        <label htmlFor={name} className="text-sm font-medium text-gray-700">
          {label}
        </label>
      )}
      <input
        id={name}
        type={type}
        placeholder={placeholder}
        value={value}
        autoComplete={type === "password" ? "true" : "false"}
        onChange={handleChange}
        name={name}
        disabled={disabled}
        className={`border rounded-md px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-500 ${
          error ? "border-red-500" : "border-gray-300"
        } ${className}`}
        {...props}
      />
      {error && <span className="text-sm text-red-500">{error}</span>}
    </div>
  );
}

export default Input;
