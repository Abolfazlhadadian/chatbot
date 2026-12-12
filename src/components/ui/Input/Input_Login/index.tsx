   
export interface InputLoginProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const InputLogin: React.FC<InputLoginProps> = ({ label, error, ...props }) => (
  <div className="login-field">
    <label htmlFor={props.id} className="login-field-label">
      {label}
    </label>
    <input {...props} className={`login-field-input ${props.className || ""}`.trim()} />
    {error && <p className="login-field-error">{error}</p>}
  </div>
);

export default InputLogin;
