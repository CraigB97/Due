import Image from "next/image";
import Link from "next/link";

type DueLogoProps = {
  className?: string;
  decorative?: boolean;
  imageClassName?: string;
  priority?: boolean;
};

export function DueLogo({
  className = "h-12 w-12",
  decorative = false,
  imageClassName = "",
  priority = false,
}: DueLogoProps) {
  return (
    <span
      className={`grid shrink-0 place-items-center overflow-hidden rounded-[1.35rem] shadow-lg shadow-black/18 ${className}`}
    >
      <Image
        alt={decorative ? "" : "Due"}
        className={`h-full w-full object-contain transition duration-300 ease-out ${imageClassName}`}
        height={1254}
        priority={priority}
        sizes="(min-width: 1024px) 76px, (min-width: 640px) 64px, 48px"
        src="/brand/due-logo.png"
        width={1254}
      />
    </span>
  );
}

type DueLogoLinkProps = {
  className?: string;
  logoClassName?: string;
  priority?: boolean;
};

export function DueLogoLink({
  className = "",
  logoClassName = "h-12 w-12 sm:h-16 sm:w-16 lg:h-[4.75rem] lg:w-[4.75rem]",
  priority = false,
}: DueLogoLinkProps) {
  return (
    <Link
      aria-label="Due home"
      className={`group inline-flex items-center rounded-[1.5rem] transition duration-300 ease-out hover:brightness-110 focus:outline-none focus:ring-4 focus:ring-[rgba(185,147,74,0.22)] ${className}`}
      href="/"
    >
      <DueLogo
        className={logoClassName}
        decorative
        imageClassName="group-hover:scale-[1.035]"
        priority
      />
    </Link>
  );
}
