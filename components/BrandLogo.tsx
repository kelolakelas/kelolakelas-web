import Image from 'next/image';

type BrandLogoProps = {
  size?: number;
  className?: string;
  alt?: string;
  decorative?: boolean;
};

export function BrandLogo({
  size = 36,
  className = 'size-8 sm:size-9',
  alt = 'KelolaKelas',
  decorative = true,
}: BrandLogoProps) {
  return (
    <Image
      src="/kelolakelas-logo.svg"
      alt={decorative ? '' : alt}
      aria-hidden={decorative ? true : undefined}
      width={size}
      height={size}
      unoptimized
      className={`shrink-0 object-contain ${className}`}
    />
  );
}
