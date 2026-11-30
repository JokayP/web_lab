# web_lab

Aplicación académica de programación web con React, Vite y Tailwind CSS. Incluye acceso simulado y cuatro herramientas.

## Ejecutar localmente

Con Node.js 22.12 o posterior y npm instalados, ejecuta desde la raíz del repositorio:

```sh
npm ci
npm run dev
```

Abre la dirección local que imprime Vite. El acceso de demostración utiliza el usuario `estudiante` y la clave `vector123`. La sesión se mantiene en memoria hasta cerrar sesión o recargar la página.

## Herramientas

- **Suma de dos números.** Acepta números decimales y negativos.
- **Calculadora.** Permite encadenar operaciones en orden de entrada, cambiar el signo, calcular porcentajes y borrar dígitos.
- **Consulta REST.** Busca personajes en la [API pública de Rick and Morty](https://rickandmortyapi.com/documentation/#filter-characters). Espera 400 ms después de escribir y cancela las solicitudes obsoletas. Requiere conexión a Internet.
- **Formulario.** React Hook Form gestiona los campos y Zod valida la práctica. Al enviar los datos, aparece un resumen local.

## Organización

`src/main.jsx` controla la pantalla activa. La interfaz sigue Atomic Design. Los directorios `atoms`, `molecules` y `organisms` agrupan controles, campos compuestos y formularios. `templates` contiene la estructura compartida y `pages` reúne las vistas. La lógica de la calculadora está en `src/calculator.js`.

## Verificación

```sh
npm test
npm run build
```

Las pruebas usan el ejecutor integrado de Node.js y cubren las operaciones de la calculadora. Vite genera los archivos de producción en `dist/`.
