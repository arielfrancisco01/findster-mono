export function Logo() {
  return (
    <span className="inline-flex items-center gap-2 text-lg font-bold text-foreground">
      <svg viewBox="32 32 192 192" className="h-6 w-6 text-primary" fill="currentColor" aria-hidden="true">
        <path d="M32 32H112V80L160 128L112 176V224H32Z"/><path d="M132 32H224V224H132V184L188 128L132 72Z"/>
      </svg>
      KIAME
    </span>
  );
}

export function LogoMark() {
  return (
    <svg viewBox="32 32 192 192" className="h-12 w-12 text-primary" fill="currentColor" aria-hidden="true">
      <path d="M32 32H112V80L160 128L112 176V224H32Z"/><path d="M132 32H224V224H132V184L188 128L132 72Z"/>
    </svg>
  );
}
