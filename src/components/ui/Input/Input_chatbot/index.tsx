import React from "react";

export interface InputChatbotProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  icon?: React.ReactNode;
  loading?: boolean;
}

const InputChatbot: React.FC<InputChatbotProps> = React.forwardRef<HTMLTextAreaElement, InputChatbotProps>(
  ({ icon, loading = false, style, ...props }, ref) => (
    <div style={{
      display: 'flex',
      alignItems: 'center',
      background: '#40414E',
      borderRadius: 12,
      padding: '12px 16px',
      direction: 'rtl',
      gap: 8,
      ...style,
    }}>
      {icon && <span style={{ marginLeft: 8 }}>{icon}</span>}
      <textarea
        ref={ref}
        style={{
          flex: 1,
          background: 'transparent',
          border: 'none',
          outline: 'none',
          fontSize: 14,
          color: '#ECECF1',
          textAlign: 'right',
          minHeight: 36,
          maxHeight: 180,
          lineHeight: 1.7,
          padding: 0,
          resize: 'none',
          overflow: 'hidden',
          width: '100%',
          boxSizing: 'border-box',
        }}
        disabled={loading || props.disabled}
        {...props}
      />
    </div>
  )
);

export default InputChatbot;
