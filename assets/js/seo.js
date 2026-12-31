// Dados de cada veículo para o Google: descrição, endereço oficial e dados estruturados.
// Funções puras, sem DOM (testadas em tests/seo.test.js); aplicarSeo é a única que mexe na página.

import { formatPrice, formatKm } from './format.js';
import { sortPhotos } from './photos.js';

export const SITE = 'https://www.ronycar.com.br';
const TIPOS = { Carro: 'Car', Moto: 'Motorcycle', 'Caminhão': 'Vehicle' };
const tem = (v) => v !== null && v !== undefined && v !== '' && v !== 'Não se aplica';

export const urlVeiculo = (id) => `${SITE}/veiculo.html?id=${encodeURIComponent(id)}`;

export function tituloVeiculo(v) {
  const ano = tem(v.ano) && !String(v.titulo).includes(String(v.ano)) ? ` ${v.ano}` : '';
  return `${v.titulo}${ano} em Várzea Grande | Ronycar`;
}

export function descricaoVeiculo(v) {
  const partes = [tem(v.km) && formatKm(v.km), tem(v.cambio) && `câmbio ${String(v.cambio).toLowerCase()}`, tem(v.combustivel) && String(v.combustivel).toLowerCase(), tem(v.preco) && formatPrice(v.preco)].filter(Boolean);
  const nome = [v.titulo, tem(v.ano) && !String(v.titulo).includes(String(v.ano)) && v.ano].filter(Boolean).join(' ');
  return `${nome}${partes.length ? ': ' + partes.join(', ') : ''}. Veja as fotos e fale com a Ronycar Automóveis, em Várzea Grande/MT.`;
}

export function dadosVeiculo(v) {
  const tipo = TIPOS[v.tipo];
  const d = {
    '@context': 'https://schema.org',
    '@type': tipo || 'Product',
    name: v.titulo,
    description: descricaoVeiculo(v),
    url: urlVeiculo(v.id),
    image: sortPhotos(v.fotos ?? []).slice(0, 6).map((f) => f.url),
  };
  if (tem(v.cor)) d.color = v.cor;
  if (tipo) {
    if (tem(v.ano)) d.vehicleModelDate = String(v.ano);
    if (tem(v.km)) d.mileageFromOdometer = { '@type': 'QuantitativeValue', value: Number(v.km), unitCode: 'KMT' };
    if (tem(v.cambio)) d.vehicleTransmission = v.cambio;
    if (tem(v.combustivel)) d.fuelType = v.combustivel;
  }
  if (Number(v.preco) > 0) {
    d.offers = {
      '@type': 'Offer',
      url: urlVeiculo(v.id),
      price: Number(v.preco),
      priceCurrency: 'BRL',
      itemCondition: 'https://schema.org/UsedCondition',
      availability: v.status === 'Vendido' ? 'https://schema.org/SoldOut' : 'https://schema.org/InStock',
      seller: { '@id': `${SITE}/#loja` },
    };
  }
  return d;
}

function meta(nome, valor) {
  let el = document.head.querySelector(`meta[name="${nome}"]`);
  if (!el) { el = document.createElement('meta'); el.name = nome; document.head.append(el); }
  el.content = valor;
}

export function esconderDaBusca() { meta('robots', 'noindex'); }

export function aplicarSeo(v) {
  document.title = tituloVeiculo(v);
  meta('description', descricaoVeiculo(v));
  const link = document.createElement('link');
  link.rel = 'canonical';
  link.href = urlVeiculo(v.id);
  const s = document.createElement('script');
  s.type = 'application/ld+json';
  s.textContent = JSON.stringify(dadosVeiculo(v)).replace(/</g, '\\u003c');
  document.head.append(link, s);
}
