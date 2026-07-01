import Image from 'next/image';
import { cn } from '@/lib/utils';

interface SaylaniLogoProps {
  variant?: 'full' | 'icon' | 'dark';
  className?: string;
  iconClassName?: string;
  width?: number;
}

const SaylaniIcon = ({ className }: { className?: string }) => (
  <svg
    viewBox="0 0 48 48"
    fill="none"
    xmlns="http://www.w3.org/2000/svg"
    className={cn('shrink-0 w-8 h-8', className)}
  >
    <circle cx="24" cy="24" r="24" fill="#67B437" />
    <circle cx="24" cy="24" r="20" fill="white" fillOpacity="0.15" />
    <path
      d="M24 10C16.268 10 10 16.268 10 24C10 31.732 16.268 38 24 38C31.732 38 38 31.732 38 24C38 16.268 31.732 10 24 10Z"
      fill="none"
      stroke="white"
      strokeWidth="1.5"
      strokeOpacity="0.4"
    />
    <path
      d="M19 20.5C19 18.567 20.567 17 22.5 17H25.5C27.433 17 29 18.567 29 20.5C29 22.433 27.433 24 25.5 24H22.5C20.567 24 19 25.567 19 27.5C19 29.433 20.567 31 22.5 31H25.5C27.433 31 29 29.433 29 27.5"
      stroke="white"
      strokeWidth="2.5"
      strokeLinecap="round"
    />
  </svg>
);

export function SaylaniLogo({ variant = 'full', className, iconClassName, width = 160 }: SaylaniLogoProps) {
  if (variant === 'icon') {
    return <SaylaniIcon className={iconClassName} />;
  }

  return (
    <div className={cn('flex items-center', className)}>
      <Image
        src="/saylani_full_logo-removebg-preview.png"
        alt="Saylani Welfare International Trust"
        width={width}
        height={Math.round(width * 0.45)}
        priority
        className="object-contain"
        style={{ maxWidth: '100%', height: 'auto' }}
      />
    </div>
  );
}

export { SaylaniIcon };
