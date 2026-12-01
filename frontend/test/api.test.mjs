import assert from 'node:assert/strict';
import test from 'node:test';
import { fileURLToPath } from 'node:url';
import { createServer } from 'vite';
import { configureStore } from '@reduxjs/toolkit';

// Exercise the real RTK endpoints against HTTP response shapes, without writing to the database.
test('APIs separadas: paginación, filtros, contratos y subida de portada', async () => {
  const root = fileURLToPath(new URL('..', import.meta.url));
  const server = await createServer({ root, server: { middlewareMode: true, hmr: false, watch: null },
    optimizeDeps: { noDiscovery: true, include: [] }, appType: 'custom' });
  const originalFetch = globalThis.fetch;
  const calls = [];
  let store;
  try {
    globalThis.fetch = async (request) => {
      const url = new URL(request.url);
      const path = url.pathname.replace('/api/sypho-library', '');
      const body = ['POST', 'PUT'].includes(request.method) ? await request.text() : '';
      calls.push({ path, params: url.searchParams, method: request.method, body, type: request.headers.get('content-type') });
      let data;
      if (path === '/books/cover') data = { url: '/uploads/covers/test.png' };
      else if (path === '/books/all') data = {
        libros: [{ id: 12, autor_id: 7 }], total: 31,
        pagina: Number(url.searchParams.get('pagina')), limite: Number(url.searchParams.get('limite')),
        resumen: { total: 31, leyendo: 2, terminados: 3, favoritos: 1, calificacionMedia: 4 },
      };
      else if (path === '/authors/all' || path === '/categories/all') data = { data: [{ id: 7, nombre: 'Catálogo' }], total: 1, pagina: 1, limite: 10 };
      else if (path.startsWith('/authors/') || path.startsWith('/categories/')) data = { data: { id: 7, nombre: 'Catálogo' } };
      else if (path === '/reading-types') data = [{ id: 2, codigo: 'DIGITAL' }];
      else data = { id: 12, titulo: 'Libro', autor_id: 7 };
      return Response.json({ success: true, message: 'OK', data });
    };
    const { BooksApi } = await server.ssrLoadModule('/src/features/Services/BooksApi/BooksApi.ts');
    const { AuthorsApi } = await server.ssrLoadModule('/src/features/Services/AuthosApi/AuthosApi.ts');
    const { CategoriesApi } = await server.ssrLoadModule('/src/features/Services/CategoriesApi/CategoresApi.ts');
    const { ReadingTypesApi } = await server.ssrLoadModule('/src/features/Services/ReadingTypesApi/ReadingTypesApi.ts');
    store = configureStore({ reducer: { [BooksApi.reducerPath]: BooksApi.reducer }, middleware: (getDefault) => getDefault().concat(BooksApi.middleware) });
    const query = (api, name, arg) => store.dispatch(api.endpoints[name].initiate(arg, { subscribe: false, forceRefetch: true })).unwrap();
    const mutate = (api, name, arg) => store.dispatch(api.endpoints[name].initiate(arg)).unwrap();
    const page = await query(BooksApi, 'getAllBooks', { pagina: 2, limite: 10, autor_id: 7, estado: 'EN_CURSO' });
    assert.equal(page.total, 31);
    assert.equal(page.pagina, 2);
    assert.equal(page.libros[0].autor_id, 7);
    assert.equal(calls.length, 1, 'un GET por página, sin cargar automáticamente todas las páginas');
    assert.equal(calls[0].params.get('autor_id'), '7');
    assert.equal(calls[0].params.get('estado'), 'EN_CURSO');
    assert.equal((await query(BooksApi, 'getOneBook', '12')).titulo, 'Libro');
    for (const [api, singular, plural, resource] of [[AuthorsApi, 'Author', 'Authors', 'authors'], [CategoriesApi, 'Category', 'Categories', 'categories']]) {
      assert.equal((await query(api, `get${plural}`))[0].id, 7);
      assert.equal(calls.at(-1).params.get('todos'), 'true');
      assert.equal((await query(api, `get${singular}`, 7)).id, 7);
      for (const [name, arg, method] of [['create', { nombre: 'Nuevo' }, 'POST'], ['update', { id: 7, body: { nombre: 'Nuevo' } }, 'PUT'], ['delete', 7, 'DELETE']]) {
        assert.equal((await mutate(api, `${name}${singular}`, arg)).id, 7);
        assert.equal(calls.at(-1).method, method);
        assert.ok(calls.at(-1).path.startsWith(`/${resource}/`));
      }
    }
    assert.equal((await query(ReadingTypesApi, 'getReadingTypes'))[0].codigo, 'DIGITAL');
    const body = { titulo: 'Editado', anio: 2000, autor_id: 7, categoria_id: 2, descripcion: null, portada_url: '/uploads/covers/test.png' };
    await mutate(BooksApi, 'updateBook', { id: 12, body });
    assert.deepEqual(JSON.parse(calls.at(-1).body), body);
    assert.equal(calls.at(-1).path, '/books/update/12');
    const file = new File(['image-bytes'], 'cover.png', { type: 'image/png' });
    assert.equal(await mutate(BooksApi, 'uploadBookCover', file), '/uploads/covers/test.png');
    assert.equal(calls.at(-1).type, 'image/png');
    assert.equal(calls.at(-1).body, 'image-bytes');
  } finally {
    store?.dispatch({ type: 'baseApi/resetApiState' });
    globalThis.fetch = originalFetch;
    await server.close();
  }
});
