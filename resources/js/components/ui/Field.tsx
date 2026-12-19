import type { InputHTMLAttributes, SelectHTMLAttributes, TextareaHTMLAttributes, ReactNode } from 'react';

interface FieldWrapperProps {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    required?: boolean;
    children: ReactNode;
}

function FieldWrapper({ id, label, error, hint, required, children }: FieldWrapperProps) {
    return (
        <div className="space-y-1.5">
            <label htmlFor={id} className="block text-[14px] font-medium text-[#34251F]">
                {label}
                {required && <span className="ml-1 text-[#A52E37]">*</span>}
            </label>
            {children}
            {hint && !error && (
                <p id={`${id}-hint`} className="text-[13px] text-[#68463A]">
                    {hint}
                </p>
            )}
            {error && (
                <p id={`${id}-error`} role="alert" className="text-[13px] font-medium text-[#A52E37]">
                    {error}
                </p>
            )}
        </div>
    );
}

const controlBase =
    'w-full min-h-[44px] rounded-[8px] border bg-[#FFFDFA] px-3.5 py-2.5 text-[15px] text-[#34251F] placeholder:text-[#68463A]/60 transition-colors duration-150 disabled:bg-[#FAF6EF] disabled:text-[#68463A] disabled:cursor-not-allowed';

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
}

export function Input({ id, label, error, hint, required, className = '', ...props }: InputProps) {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
            <input
                id={id}
                required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className={`${controlBase} ${error ? 'border-[#A52E37]' : 'border-[#E8DDD1] hover:border-[#68463A]/50'} ${className}`}
                {...props}
            />
        </FieldWrapper>
    );
}

interface SelectProps extends SelectHTMLAttributes<HTMLSelectElement> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
    children: ReactNode;
}

export function Select({ id, label, error, hint, required, className = '', children, ...props }: SelectProps) {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
            <select
                id={id}
                required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className={`${controlBase} ${error ? 'border-[#A52E37]' : 'border-[#E8DDD1] hover:border-[#68463A]/50'} ${className}`}
                {...props}
            >
                {children}
            </select>
        </FieldWrapper>
    );
}

interface TextareaProps extends TextareaHTMLAttributes<HTMLTextAreaElement> {
    id: string;
    label: string;
    error?: string;
    hint?: string;
}

export function Textarea({ id, label, error, hint, required, className = '', ...props }: TextareaProps) {
    const describedBy = error ? `${id}-error` : hint ? `${id}-hint` : undefined;

    return (
        <FieldWrapper id={id} label={label} error={error} hint={hint} required={required}>
            <textarea
                id={id}
                required={required}
                aria-invalid={Boolean(error)}
                aria-describedby={describedBy}
                className={`${controlBase} min-h-[96px] resize-y ${error ? 'border-[#A52E37]' : 'border-[#E8DDD1] hover:border-[#68463A]/50'} ${className}`}
                {...props}
            />
        </FieldWrapper>
    );
}
