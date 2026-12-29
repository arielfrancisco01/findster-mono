/**
 * O Laravel devolve endereços absolutos (p. ex. http://localhost:8000/api/...).
 * Quando a API é servida na mesma origem (proxy em local, mesmo domínio em
 * produção), usa-se só o caminho, para as imagens funcionarem também por IP.
 */
export function apiAsset(url: string): string {
  if (process.env.NEXT_PUBLIC_API_URL) return url;
  const { pathname, search } = new URL(url, "http://localhost");
  return pathname + search;
}
