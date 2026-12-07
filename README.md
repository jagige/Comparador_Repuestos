# Comparar precios de repuestos

## Probar local
    npm install && npm start   # http://localhost:3000

## Desplegar gratis
- **Vercel:** subí la carpeta a GitHub → vercel.com → "Add New Project" → Deploy (sin configurar nada).
- **Render / Railway:** Web Service desde el repo, Build `npm install`, Start `npm start`.

## Instalar en Android
Abrí la URL en Chrome → menú ⋮ → "Instalar app" / "Añadir a pantalla de inicio".

## Ajustar un proveedor
Todo está en `lib/sources.js`. Para hojas de cálculo: `sheetId` y `gids` (una por pestaña; agregá más gids si hay varias pestañas). La hoja debe estar compartida como "Cualquiera con el enlace puede ver". Para sitios web: `searchUrls` (URL de búsqueda del sitio).
