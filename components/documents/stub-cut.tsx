/** Linha de corte do talão: separa o cabeçalho (tipo e estado) dos dados. */
export function StubCut() {
  return (
    <div aria-hidden="true" className="relative -mx-4 border-t border-dashed sm:-mx-6">
      <span className="absolute -left-2 -top-2 h-4 w-4 rotate-45 border-r border-t bg-background" />
      <span className="absolute -right-2 -top-2 h-4 w-4 rotate-45 border-b border-l bg-background" />
    </div>
  );
}
