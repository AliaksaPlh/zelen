import { Link } from '@/i18n/navigation';
import type { ComponentProps, ReactNode } from 'react';
import { ArrowIcon } from '@/components/ui/line-icons';

type Variant = 'primary' | 'secondary';

const variantClass: Record<Variant, string> = {
  primary:
    'bg-brand-purple text-background shadow-[0_12px_28px_-16px_rgb(92_34_67/0.9)] hover:shadow-[0_18px_32px_-14px_rgb(92_34_67/0.8)] motion-safe:hover:-translate-y-0.5',
  secondary:
    'border border-current bg-transparent text-brand-purple hover:text-brand-green',
};

type CommonProps = {
  variant?: Variant;
  className?: string;
  children: ReactNode;
  arrow?: boolean;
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

function buttonClassName(
  variant: Variant,
  className?: string,
  arrow?: boolean,
) {
  return [
    'pressable inline-flex w-fit min-h-11 min-w-11 items-center justify-center rounded-pill px-5 font-medium no-underline',
    variantClass[variant],
    arrow ? 'group/go min-h-12 gap-2 px-7' : '',
    className,
  ]
    .filter(Boolean)
    .join(' ');
}

export function Button({
  variant = 'primary',
  className,
  arrow = false,
  children,
  ...props
}: ButtonAsButton | ButtonAsLink) {
  const classNames = buttonClassName(variant, className, arrow);
  const content = arrow ? (
    <>
      {children}
      <ArrowIcon className="size-5 transition-[translate] duration-300 motion-safe:group-hover/go:translate-x-1" />
    </>
  ) : (
    children
  );

  if ('href' in props && props.href != null) {
    const { href, disabled, ...linkProps } = props;

    if (disabled) {
      return (
        <span
          aria-disabled="true"
          className={`${classNames} pointer-events-none opacity-50`}
        >
          {content}
        </span>
      );
    }

    return (
      <Link href={href} className={classNames} {...linkProps}>
        {content}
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
      {content}
    </button>
  );
}
