export interface ButtonLoginProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  children: React.ReactNode;
  loading?: boolean;
}

const ButtonLogin: React.FC<ButtonLoginProps> = ({ children, loading, className, ...props }) => (
  <button
    {...props}
    disabled={props.disabled || loading}
    className={`flex items-center justify-center gap-2.5 w-[257px] h-14 bg-primary border-none rounded-lg font-bold text-lg leading-7 text-center text-white cursor-pointer transition-all duration-200 hover:not-disabled:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed ${className || ""}`.trim()}
  >
    {loading ? "در حال ورود..." : children}
  </button>
);

export default ButtonLogin;
