// Gera sitemap.xml com a vitrine e os veículos disponíveis. Uso: node scripts/gerar-sitemap.mjs
// Se o banco falhar ou vier vazio, sai com erro e mantém o arquivo anterior.
import { writeFileSync } from 'node:fs';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { SUPABASE_URL, SUPABASE_ANON_KEY } from '../assets/js/config.js';
import { SITE, urlVeiculo } from '../assets/js/seo.js';

export function montarSitemap(veiculos) {
  const itens = [`  <url><loc>${SITE}/</loc></url>`, ...veiculos.map((v) => `  <url><loc>${urlVeiculo(v.id)}</loc>${v.updated_at ? `<lastmod>${v.updated_at.slice(0, 10)}</lastmod>` : ''}</url>`)];
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${itens.join('\n')}\n</urlset>\n`;
}

if (import.meta.url === pathToFileURL(process.argv[1] ?? '').href) {
  const q = `select=id,updated_at&status=eq.${encodeURIComponent('Disponível')}&order=created_at.desc`;
  const r = await fetch(`${SUPABASE_URL}/rest/v1/veiculos?${q}`, { headers: { apikey: SUPABASE_ANON_KEY } });
  if (!r.ok) throw new Error(`banco respondeu ${r.status}`);
  const lista = await r.json();
  if (!lista.length) throw new Error('nenhum veículo disponível: sitemap mantido como estava');
  writeFileSync(fileURLToPath(new URL('../sitemap.xml', import.meta.url)), montarSitemap(lista));
  console.log(`sitemap.xml com ${lista.length + 1} endereços`);
}
