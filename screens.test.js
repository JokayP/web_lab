import test from 'node:test';
import assert from 'node:assert/strict';
import { createElement } from 'react';
import { renderToStaticMarkup } from 'react-dom/server';
import { createServer } from 'vite';

const screens = [
  ['Access', 'LoginPage', ['Usuario', 'Contraseña', 'Entrar al laboratorio']],
  ['Dashboard', 'default', [
    'Suma de dos números', 'Calculadora', 'API REST', 'Formulario',
    'Resumen de actividad', 'Acumulado', 'Esta sesión', 'Actividad reciente', 'Borrar estadísticas',
  ]],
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
  const { LabProvider } = await server.ssrLoadModule('/src/LabContext.jsx');
  for (const [file, component, labels] of screens) {
    await t.test(file + ' / ' + component, async () => {
      const page = await server.ssrLoadModule('/src/pages/' + file + '.jsx');
      const html = renderToStaticMarkup(createElement(LabProvider, null, createElement(page[component])));
      for (const label of labels) assert.ok(html.includes(label), label);
    });
  }
  await t.test('Dashboard charts display real proportions and handle empty activity', async () => {
    const { default: Charts } = await server.ssrLoadModule('/src/organisms/ActivityCharts.jsx');
    const tools = [{ id: 'sum', short: 'Suma' }, { id: 'calculator', short: 'Calculadora' }];
    const render = counts => renderToStaticMarkup(createElement(Charts, { counts, tools }));
    const empty = { sum: 0, calculator: 0, api: 0, form: 0, completed: 0 };
    assert.doesNotMatch(render(empty), /NaN|Infinity/);
    const html = render({ ...empty, sum: 2, calculator: 8, form: 4, completed: 3 });
    assert.match(html, /<dd>10<\/dd>/);
    assert.match(html, /width:25%/);
    assert.match(html, /stroke-dasharray="75 100"/);
    assert.match(html, /Pendientes<\/dt><dd>1<\/dd>/);
  });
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
