import React from "react";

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
  ...props
}) => {
  return (
    <button
      type="button"
      disabled={disabled || loading}
      style={{
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        gap: 8,
        padding: '10px 20px',
        borderRadius: 8,
        backgroundColor: '#038B86',
        color: '#fff',
        border: 'none',
        fontWeight: 500,
        fontSize: 15,
        cursor: disabled || loading ? 'not-allowed' : 'pointer',
        opacity: disabled || loading ? 0.6 : 1,
        transition: 'background 0.2s',
        minWidth: 100,
      }}
      {...props}
    >
      {loading ? (
        <span style={{ marginRight: 8 }}>
          <span className="loader" style={{
            display: 'inline-block',
            width: 16,
            height: 16,
            border: '2px solid #fff',
            borderTop: '2px solid #038B86',
            borderRadius: '50%',
            animation: 'spin 1s linear infinite',
            verticalAlign: 'middle',
          }} />
        </span>
      ) : icon ? (
        <span style={{ marginRight: 8 }}>{icon}</span>
      ) : null}
      <span>{label}</span>
      <style>{`
        @keyframes spin {
          0% { transform: rotate(0deg); }
          100% { transform: rotate(360deg); }
        }
      `}</style>
    </button>
  );
};

export default ButtonChatbot;
