import { readFile, writeFile } from 'node:fs/promises';
import Parser from 'rss-parser';

const { fontes, maxPorFonte = 12 } = JSON.parse(await readFile('src/data/feeds.json', 'utf8'));
const antigo = JSON.parse(await readFile('src/data/feed.json', 'utf8').catch(() => '[]'));
const parser = new Parser({
  timeout: 20000,
  headers: { 'User-Agent': 'Mozilla/5.0 (compatible; CuradoriaBot/1.0)' },
  customFields: { item: [['media:content', 'media'], ['media:thumbnail', 'thumb'], ['content:encoded', 'html']] },
});

const limpar = (t = '') => t.replace(/<[^>]*>/g, ' ').replace(/&nbsp;/g, ' ').replace(/\s+/g, ' ').trim();
const resumir = (t) => (t.length > 220 ? t.slice(0, 220).replace(/\s\S*$/, '') + '…' : t);
const imagem = (i) =>
  [i.enclosure?.type?.startsWith('image') && i.enclosure.url, i.media?.$?.url, i.thumb?.$?.url,
   /<img[^>]+src=["']([^"']+)/i.exec(i.html || i.content || '')?.[1]]
    .find((u) => u && u.startsWith('http')) || null;

const temas = [
  ['Patrimônio', /patrim[oô]ni|heritage|restaur|restor|tombad|tombamento|conservation of/i],
  ['Urbanismo', /urbanis|urban planning|cidades?\b|public space|espaço público|mobilidade/i],
];
const categorizar = (texto, padrao) =>
  padrao === 'Arquitetura' || padrao === 'Design de Interiores'
    ? temas.find(([, re]) => re.test(texto))?.[0] ?? padrao
    : padrao;

const ativas = fontes.filter((f) => f.ativo !== false);
const resultados = await Promise.all(ativas.map(async (f) => {
  try {
    const { items } = await parser.parseURL(f.url);
    console.log(`OK   ${f.nome}: ${items.length}`);
    return items.slice(0, maxPorFonte).filter((i) => i.link?.startsWith('http')).map((i) => {
      const resumo = resumir(limpar(i.contentSnippet || i.summary || i.content));
      const titulo = limpar(i.title);
      const data = new Date(i.isoDate || i.pubDate || Date.now());
      return {
        titulo, link: i.link, fonte: f.nome, resumo, imagem: imagem(i),
        data: (isNaN(data) ? new Date() : data).toISOString(),
        categoria: categorizar(`${titulo} ${resumo}`, f.categoria),
      };
    });
  } catch (e) {
    console.warn(`ERRO ${f.nome}: ${e.message}`);
    return antigo.filter((i) => i.fonte === f.nome); // mantém o que já havia
  }
}));

const unicos = [...new Map(resultados.flat().map((i) => [i.link, i])).values()]
  .sort((a, b) => b.data.localeCompare(a.data));
if (!unicos.length && ativas.length) throw new Error('Nenhuma fonte respondeu; feed.json preservado.');
await writeFile('src/data/feed.json', JSON.stringify(unicos, null, 2) + '\n');
console.log(`${unicos.length} itens salvos.`);

// arquivo histórico, usado pela busca (guarda até 2000 itens, sem imagens)
const velho = JSON.parse(await readFile('src/data/arquivo.json', 'utf8').catch(() => '[]'));
const leve = (i) => ({ titulo: i.titulo, link: i.link, fonte: i.fonte, categoria: i.categoria, data: i.data, resumo: (i.resumo || '').slice(0, 140) });
const arquivo = [...new Map([...velho, ...unicos].map((i) => [i.link, leve(i)])).values()]
  .sort((a, b) => b.data.localeCompare(a.data)).slice(0, 2000);
await writeFile('src/data/arquivo.json', JSON.stringify(arquivo) + '\n');
console.log(`${arquivo.length} itens no arquivo.`);
