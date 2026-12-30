import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const screens = [
  ['Access', 'LoginPage', ['Usuario', 'Contraseña', 'Entrar al laboratorio']],
  ['Access', 'MenuPage', ['Suma de dos números', 'Calculadora', 'API REST', 'Formulario']],
  ['Tools', 'Sum', ['Número 1', 'Número 2', 'Sumar', 'Resultado']],
  ['Tools', 'Calculator', ['Calculadora', 'Porcentaje', 'Igual']],
  ['CharacterSearch', 'default', ['Buscar personajes', 'Buscando personajes']],
  ['PracticeForm', 'default', ['Dificultad', 'Observaciones', 'Enviar formulario']],
];

test('Initial lab screens', async t => {
  const server = await createServer({
    server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true },
  });
  t.after(() => server.close());
  for (const [file, component, labels] of screens) {
    await t.test(file + ' / ' + component, async () => {
      const page = await server.ssrLoadModule('/src/pages/' + file + '.jsx');
      const html = renderToStaticMarkup(createElement(page[component]));
      for (const label of labels) assert.ok(html.includes(label), label);
    });
  }
  await t.test('Journal export contains every record, including accents and line breaks', async () => {
    const { default: Summary } = await server.ssrLoadModule('/src/organisms/PracticeSummary.jsx');
    const records = [
      { name: 'Ana', topic: 'Suma', completed: true, comment: 'Línea 1\nLínea 2' },
      { name: 'Luis', topic: 'API REST', completed: false, comment: 'Filtro & paginación' },
    ];
    const html = renderToStaticMarkup(createElement(Summary, { records, selected: 0 }));
    const encoded = html.match(/href="data:application\/json;charset=utf-8,([^"]+)"/)[1];
    assert.deepEqual(JSON.parse(decodeURIComponent(encoded)), records);
    assert.match(html, /1 de 2/);
  });
});
