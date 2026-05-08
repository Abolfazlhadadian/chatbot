export interface ButtonChatbotProps extends React.ButtonHTMLAttributes<HTMLButtonElement> {
  label: string;
  icon?: React.ReactNode;
  loading?: boolean;
}

const ButtonChatbot: React.FC<ButtonChatbotProps> = ({
  label,
  icon,
  loading = false,
  disabled,
  className,
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      className={`flex items-center justify-center gap-2 py-2.5 px-5 rounded-lg bg-primary text-white border-none font-medium text-[15px] min-w-[100px] transition-colors duration-200 hover:bg-primary-dark ${disabled || loading ? 'opacity-60 cursor-not-allowed' : 'cursor-pointer'} ${className || ''}`.trim()}
      {...props}
    >
      {loading ? (
        <span className="mr-2">
          <span className="inline-block w-4 h-4 border-2 border-white border-t-primary rounded-full animate-spin align-middle" />
        </span>
      ) : icon ? (
        <span className="mr-2">{icon}</span>
      ) : null}
      <span>{label}</span>
    </button>
  );
};

export default ButtonChatbot;
