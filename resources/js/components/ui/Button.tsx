import type { ButtonHTMLAttributes, ReactNode } from 'react';

type ButtonVariant = 'primary' | 'secondary' | 'ghost' | 'danger';
type ButtonSize = 'md' | 'lg' | 'sm';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
    variant?: ButtonVariant;
    size?: ButtonSize;
    loading?: boolean;
    children: ReactNode;
}

const variantClasses: Record<ButtonVariant, string> = {
    primary:
        'bg-[#34251F] text-[#FAF6EF] border border-[#34251F] hover:bg-[#49342C] active:bg-[#271B17] disabled:bg-[#34251F]/40 disabled:border-transparent disabled:text-[#FAF6EF]/80',
    secondary:
        'bg-transparent text-[#34251F] border border-[#34251F] hover:bg-[#34251F]/5 active:bg-[#34251F]/10 disabled:opacity-45',
    ghost:
        'bg-transparent text-[#68463A] border border-transparent hover:bg-[#E8DDD1]/50 hover:text-[#34251F] disabled:opacity-45',
    danger:
        'bg-transparent text-[#A52E37] border border-[#A52E37] hover:bg-[#A52E37]/8 active:bg-[#A52E37]/15 disabled:opacity-45',
};

const sizeClasses: Record<ButtonSize, string> = {
    sm: 'min-h-[38px] px-3.5 py-1.5 text-[14px]',
    md: 'min-h-[44px] px-5 py-2.5 text-[15px]',
    lg: 'min-h-[50px] px-6 py-3 text-[15px]',
};

export function Button({
    variant = 'primary',
    size = 'md',
    loading = false,
    disabled,
    className = '',
    type = 'button',
    children,
    ...props
}: ButtonProps) {
    return (
        <button
            type={type}
            disabled={disabled || loading}
            aria-busy={loading || undefined}
            className={`inline-flex items-center justify-center gap-2 rounded-[8px] font-medium leading-[1.3] transition-colors duration-150 cursor-pointer disabled:cursor-not-allowed ${variantClasses[variant]} ${sizeClasses[size]} ${className}`}
            {...props}
        >
            {loading && (
                <span
                    className="inline-block h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent"
                    aria-hidden="true"
                />
            )}
            <span>{children}</span>
        </button>
    );
}
