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
});
