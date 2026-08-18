# Tasty Care Server

Servidor proxy para conectar la app con Claude API sin problemas de CORS.

## Deploy en Render.com

1. Sube esta carpeta a GitHub (repositorio nuevo)
2. Ve a render.com → New → Web Service
3. Conecta tu repositorio de GitHub
4. Configuración:
   - Name: tastycare-server
   - Runtime: Node
   - Build Command: npm install
   - Start Command: npm start
5. Plan: Free
6. Deploy

Una vez desplegado, copia la URL (ej: https://tastycare-server.onrender.com)
y pégala en la app de Netlify en Config → URL del servidor.
