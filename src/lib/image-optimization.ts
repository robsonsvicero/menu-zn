/**
 * Decide se uma imagem deve passar fora do otimizador do Next.js.
 *
 * Imagens do Supabase Storage, arquivos locais e Unsplash passam pelo
 * otimizador: a Vercel busca o original uma vez por variante e serve
 * versões redimensionadas, o que reduz o egress do Supabase.
 * URLs externas de outros domínios (não liberados em `remotePatterns`)
 * continuam sendo servidas direto da origem, como antes.
 */
export function shouldBypassImageOptimization(
  src: string | null | undefined,
): boolean {
  if (!src || src.startsWith("/")) return false;

  try {
    const { hostname } = new URL(src);
    return !(
      hostname === "images.unsplash.com" || hostname.endsWith(".supabase.co")
    );
  } catch {
    return true;
  }
}
