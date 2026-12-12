   
export interface ButtonLoginProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  loading?: boolean;
}

const ButtonLogin: React.FC<ButtonLoginProps> = ({ children, loading, ...props }) => (
  <button {...props} disabled={props.disabled || loading} className={`login-submit-btn ${props.className || ""}`.trim()}>
    {loading ? "در حال ورود..." : children}
  </button>
);

export default ButtonLogin;
