import React from "react";

export interface InputChatbotProps extends React.TextareaHTMLAttributes<HTMLTextAreaElement> {
  icon?: React.ReactNode;
  loading?: boolean;
}

const InputChatbot: React.FC<InputChatbotProps> = React.forwardRef<HTMLTextAreaElement, InputChatbotProps>(
  ({ icon, loading = false, className, ...props }, ref) => (
    <div className={`flex items-center bg-dark-panel rounded-xl py-3 px-4 rtl gap-2 ${className || ''}`.trim()}>
      {icon && <span className="ml-2">{icon}</span>}
      <textarea
        ref={ref}
        className="flex-1 bg-transparent border-none outline-none text-sm text-[#ECECF1] text-right min-h-9 max-h-[180px] leading-[1.7] p-0 resize-none overflow-hidden w-full box-border"
        disabled={loading || props.disabled}
        {...props}
      />
    </div>
  )
);

export default InputChatbot;
