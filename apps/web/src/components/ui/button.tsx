import Link from 'next/link';
import type { ComponentProps, ReactNode } from 'react';

type Variant = 'primary' | 'secondary';

const variantClass: Record<Variant, string> = {
  primary: 'bg-brand-purple text-background hover:bg-brand-green',
  secondary:
    'border border-current bg-transparent text-brand-purple hover:text-brand-green',
};

type CommonProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
};

type ButtonAsButton = CommonProps &
  Omit<ComponentProps<'button'>, 'className' | 'children'> & {
    href?: undefined;
  };

type ButtonAsLink = CommonProps &
  Omit<ComponentProps<typeof Link>, 'className' | 'children' | 'href'> & {
    href: ComponentProps<typeof Link>['href'];
    disabled?: boolean;
  };

function buttonClassName(variant: Variant, className?: string) {
  return [
    'pressable inline-flex min-h-11 min-w-11 items-center justify-center rounded-pill px-5 font-medium no-underline',
    variantClass[variant],
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function Button({
  variant = 'primary',
  className,
  children,
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const classNames = buttonClassName(variant, className);

  if ('href' in props && props.href != null) {
    const { href, disabled, ...linkProps } = props;

    if (disabled) {
      return (
        <span
          aria-disabled="true"
          className={`${classNames} pointer-events-none opacity-50`}
        >
          {children}
        </span>
      );
    }

    return (
      <Link href={href} className={classNames} {...linkProps}>
        {children}
      </Link>
    );
  }

  const { type = 'button', disabled, ...buttonProps } = props;

  return (
    <button
      type={type}
      disabled={disabled}
      className={
        disabled ? `${classNames} pointer-events-none opacity-50` : classNames
      }
      {...buttonProps}
    >
      {children}
    </button>
  );
}
