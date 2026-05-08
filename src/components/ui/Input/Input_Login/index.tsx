export interface InputLoginProps extends React.InputHTMLAttributes<HTMLInputElement> {
  label: string;
  error?: string;
}

const InputLogin: React.FC<InputLoginProps> = ({ label, error, className, ...props }) => (
  <div className="flex flex-col items-end gap-3 w-full">
    <label htmlFor={props.id} className="w-full font-semibold text-base leading-[25px] text-right text-white">
      {label}
    </label>
    <input
      {...props}
      className={`box-border w-full h-14 px-4 py-2.5 bg-input-bg border border-border-color rounded-[10px] text-sm leading-[22px] text-right direction-rtl text-white outline-none transition-all duration-200 placeholder:text-light-gray focus:border-primary focus:ring-2 focus:ring-primary/20 ${className || ""}`.trim()}
    />
    {error && <p className="text-red-500 text-[13px] m-0 text-right w-full">{error}</p>}
  </div>
);

export default InputLogin;
