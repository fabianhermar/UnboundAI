<div align="center">

# ✦ UnboundAI

**Workspace multimodal de IA sin restricciones innecesarias, local-first y con arquitectura Zero-Retention.**

[![Next.js](https://img.shields.io/badge/Next.js-16.5-000000?style=flat-square&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.3-20232A?style=flat-square&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-7.0-3178C6?style=flat-square&logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Cloudflare Workers](https://img.shields.io/badge/Cloudflare-Workers%20%2F%20OpenNext-F38020?style=flat-square&logo=cloudflare&logoColor=white)](https://developers.cloudflare.com/workers/)
[![Privacy](https://img.shields.io/badge/Privacidad-Local--First%20%C2%B7%200%20KB%20Log-D6B47C?style=flat-square)](#arquitectura-de-privacidad)

*Sin bases de datos de prompts. Sin moderadores ocultos. Tus chats, galería, personajes y claves BYOK viven únicamente en tu dispositivo.*

</div>

---

## ¿Qué es UnboundAI?

**UnboundAI** es un estudio completo de inteligencia artificial pensado para usuarios que exigen **privacidad real, control técnico total y libertad creativa**. Combina chat agéntico, generación de imágenes, video, audio y personajes persistentes (*Minds*) en una interfaz editorial oscura, conectándose directamente a modelos open-weight, sin censura o privados mediante un **puente stateless sin memoria**.

- **0 bytes en servidor**: no existe base de datos de usuarios ni historial remoto. Todo reside en el `IndexedDB` de tu navegador (o solo en memoria RAM en **Modo Incógnito**).
- **BYOK + Modelos Gratis (`$0`)**: funciona desde el primer segundo en modo Demo/Gratis y escala al instante con tus propias claves de **OpenRouter**, **Venice.ai** o cualquier endpoint compatible con OpenAI (**RunPod, vLLM, Featherless, Novita u Ollama**).
- **Seguridad endurecida de extremo a extremo**: CSP estricta, protección anti-SSRF profunda con DNS-over-HTTPS, sandbox aislado para artefactos HTML/SVG/Mermaid, rate-limiting por niveles y autenticación opcional para despliegues privados.

> [!NOTE]
> UnboundAI no requiere registro, cuentas ni base de datos externa. Puedes probar el Chat Agéntico, la búsqueda web privada y la generación de imágenes gratis (`$0`) desde el primer segundo, y añadir tus propias claves BYOK cuando quieras escalar a modelos privados o sin censura.

---

## Capacidades principales

### 1. Chat Agéntico y Chat Clásico
- **Streaming SSE en tiempo real** con soporte nativo de bloques de razonamiento (`<think>` / `reasoning_content`).
- **Herramientas automáticas en paralelo (Modo Agente)**:
  - **Búsqueda web privada** (sin API key, anonimizada vía DuckDuckGo) con citas de fuentes.
  - **Lectura inteligente de URLs** pegadas en el chat con protección anti-SSRF.
  - **Generación de imágenes inline** directamente dentro de la conversación.
- **Artefactos interactivos con vista previa**: renderizado aislado de código `HTML`, `SVG` y diagramas `Mermaid` dentro de un `iframe` con CSP propia.
- **Perfiles de ejecución**: selector rápido de prioridad (**Calidad**, **Velocidad** o **Coste**).
- **Control total dentro del chat**: panel expandible con **System Prompt**, **Temperatura**, **Top-P**, **Penalización de repetición**, **Límite de tokens de salida (`max_tokens`)**, **Ventana de historial**, y toggles de seguridad por sesión (*Lectura de URLs* y *Auto-Imagen*).
- **Productividad**: adjuntos de imagen y código/documentos, dictado y lectura por voz, carpetas (`General`, `Trabajo`, `Creativo`, `Código`), chats fijados, exportación a Markdown y paleta de comandos `Ctrl+K` / `Cmd+K`.

### 2. Image Studio
- Generación gratuita con **FLUX** (Pollinations) o modelos sin censura y alta fidelidad en **Venice.ai** (*Lustify*, *SDXL*, *Chroma*, etc.).
- Control de resolución, pasos (`steps`), `seed` fija para reproducibilidad, `Negative Prompt`, `Safe Mode` configurable y galería local persistente en tu navegador.

### 3. Video Studio & Audio Studio
- **Video Studio**: modo *Storyboard Preview* gratuito (`$0`) y conexión directa con la cola de video MP4 de **Venice.ai** (*MiniMax H3 Chili*, *Kling*, etc.) con soporte de imagen de referencia y relación de aspecto (`16:9`, `9:16`, `1:1`).
- **Audio Studio**: síntesis y utilidades de audio integradas en el workspace.

### 4. Minds (Personajes Persistentes)
- Crea perfiles con avatar, *System Prompt*, temperatura, modelo recomendado y primer mensaje automático. Incluye arquetipos iniciales listos para usar (*Escritor Sin Filtros*, *Arquitecto Full-Stack*, *Alquimista de Prompts*).

---

## Arquitectura de Privacidad

```mermaid
flowchart LR
    A["NODO 01 · Tu Dispositivo<br/>IndexedDB local o RAM (Incógnito)<br/>Historial · Galería · Minds · Claves BYOK"]
    B["NODO 02 · Puente Stateless<br/>0 KB en disco · Sin BD · Sin logs<br/>Anti-SSRF · Same-Origin · Rate-Limit"]
    C["NODO 03 · Inferencia Directa<br/>Venice Private / E2EE · OpenRouter<br/>RunPod · vLLM · Ollama"]

    A -- "TLS 1.3 · Petición" --> B
    B -- "Cabeceras anonimizadas" --> C
    C -- "Stream SSE directo" --> B
    B -- "Sin almacenamiento intermedio" --> A
```

| Garantía | Implementación |
| --- | --- |
| **Base de datos en servidor** | **Ninguna (`0 KB`)**. Tus prompts jamás se escriben en disco ni en logs. |
| **Modo Incógnito** | Toda la sesión vive únicamente en RAM; al cerrar o recargar desaparece sin rastro. |
| **Portabilidad local** | Exportación e importación de respaldos en JSON validado (nunca exporta tus API Keys ni tokens). |
| **Borrado de emergencia** | Limpieza en 1 clic: solo historial/galería o borrado total incluyendo claves BYOK. |

> [!IMPORTANT]
> Cuando activas el **Modo Incógnito**, tus mensajes y archivos adjuntos residen exclusivamente en memoria RAM del navegador y nunca se escriben en `IndexedDB`. Al cerrar o recargar la pestaña, la sesión desaparece de forma irreversible.

---

## Seguridad en Profundidad

UnboundAI aplica múltiples capas defensivas tanto en el borde (Cloudflare / Proxy) como en el servidor y el navegador:

| Capa | Medidas implementadas | Archivos clave |
| --- | --- | --- |
| **Cabeceras HTTP & CSP** | `Content-Security-Policy` estricta, `HSTS` (2 años + preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `COOP`/`CORP: same-origin`, `Permissions-Policy`, `Cache-Control: no-store` en `/api/*`. | [next.config.ts](next.config.ts), [public/_headers](public/_headers) |
| **Proxy, Auth & Rate-Limit** | Guardia **Same-Origin / Anti-CSRF** (`Origin` + `Sec-Fetch-Site`), autenticación opcional mediante `UNBOUND_ACCESS_TOKEN` con comparación en tiempo constante, pre-validación de `Content-Length` y rate-limiting diferenciado por coste (`video`: 10/m, `images`: 15/m, `search`: 25/m, `chat`: 35/m). | [src/proxy.ts](src/proxy.ts) |
| **Anti-SSRF profundo** | Bloqueo completo de IPv4/IPv6 privadas y reservadas (RFC 1918, loopback, CGNAT, link-local, metadatos cloud, ULA, IPv4-mapeado en IPv6), resolución DNS vía **Cloudflare DoH**, bloqueo de credenciales en URL, validación manual de redirecciones (máx. 2 saltos), límite de 512 KB en scraping y flag `global_fetch_strictly_public` en Workers. | [src/lib/security.ts](src/lib/security.ts), [src/lib/scrape.ts](src/lib/scrape.ts), [wrangler.jsonc](wrangler.jsonc) |
| **Endurecimiento de APIs** | Límite estricto de tamaño de JSON (`readJsonBodyWithLimit`), sanitización de roles/mensajes/adjuntos, validación de `data:image/*` (rechaza SVG), timeouts con `AbortSignal.timeout`, redacción de claves en errores upstream (`sanitizeUpstreamError`) y 100% Web Standard APIs (sin `node:dns`, `node:net` ni `Buffer`). | [src/app/api/](src/app/api/) |
| **Sandbox & Cliente** | `iframe` con `sandbox`, `referrerPolicy="no-referrer"`, **CSP inyectada** que bloquea exfiltración de red, `securityLevel: 'strict'` en Mermaid, toggle para desactivar JS en artefactos HTML, enlaces Markdown restringidos a `http:`/`https:`/`mailto:`, límites de caracteres por prompt y validación de adjuntos/backups. | [ArtifactPreviewModal.tsx](src/components/ArtifactPreviewModal.tsx), [ChatView.tsx](src/components/ChatView.tsx), [SettingsModal.tsx](src/components/SettingsModal.tsx), [src/lib/db.ts](src/lib/db.ts) |

> [!CAUTION]
> En despliegues públicos, mantén siempre `UNBOUND_ALLOW_LOCAL_CUSTOM_ENDPOINT=false` para impedir que usuarios externos apunten endpoints personalizados a direcciones locales o de red privada (SSRF). Si configuras claves de servidor (`OPENROUTER_API_KEY` / `VENICE_API_KEY`), protege tu instancia definiendo `UNBOUND_ACCESS_TOKEN`.

---

## Proveedores y Modelos Soportados

| Proveedor | Privacidad | Coste | Uso principal |
| --- | --- | --- | --- |
| **Unbound Demo** | Local | Gratis (`$0`) | Pruebas inmediatas de chat, `<think>`, búsqueda web e imágenes sin API Key |
| **OpenRouter** | Anonimizado | Modelos `:free` (`$0`) y de pago | Catálogo vivo de modelos open-weight (Gemma 4, Nemotron, DeepSeek, etc.) |
| **Venice.ai** | Private / E2EE | API Key BYOK | Modelos sin censura (Venice Uncensored, Dolphin, Lustify SDXL, MiniMax Video) |
| **Pollinations** | Anonimizado | Gratis (`$0`) | Generación rápida de imágenes FLUX y storyboards de video |
| **Custom OpenAI** | Propio / Local | Según tu host | RunPod, vLLM, Featherless, Novita u **Ollama** |

---

## Estructura del Proyecto

```text
UnboundAI/
├── public/
│   ├── _headers                      # Cabeceras de seguridad y caché en Cloudflare Edge
│   └── ...                           # Assets estáticos (logos, videos/imágenes de fondo)
├── src/
│   ├── proxy.ts                      # Same-Origin guard, Auth por token y Rate-Limiter por niveles
│   ├── App.tsx                       # Estado principal del workspace, IndexedDB y límites
│   ├── app/
│   │   ├── page.tsx                  # Landing page editorial interactiva
│   │   ├── chat/page.tsx             # Entrada al Workspace
│   │   └── api/
│   │       ├── chat/route.ts         # Streaming SSE + herramientas agénticas + límites
│   │       ├── images/generate/      # Generación de imágenes (FLUX / Venice)
│   │       ├── video/generate/       # Storyboard preview y Venice Video API
│   │       ├── models/route.ts       # Catálogo vivo (Venice + OpenRouter :free)
│   │       ├── search/route.ts       # Búsqueda web privada (DuckDuckGo)
│   │       └── health/route.ts       # Healthcheck mínimo sin fingerprinting
│   ├── components/
│   │   ├── LandingPage.tsx           # Landing con inspector interactivo de privacidad
│   │   ├── ChatView.tsx              # Chat, composer con límites y panel de parámetros
│   │   ├── SettingsModal.tsx         # Modal en 3 pestañas (Claves, Seguridad/Límites, Respaldo)
│   │   ├── ArtifactPreviewModal.tsx  # Vista previa sandboxed con CSP interna
│   │   ├── ImageStudio.tsx           # Estudio de generación de imágenes
│   │   ├── VideoStudio.tsx           # Estudio de generación de video
│   │   ├── AudioStudio.tsx           # Estudio de audio
│   │   ├── CharactersView.tsx        # Gestor de Minds (personajes)
│   │   └── ...
│   ├── lib/
│   │   ├── security.ts               # Anti-SSRF (CIDR + DoH), límites JSON, redacción y Base64 Web
│   │   ├── scrape.ts                 # Lector de URLs seguro (redirect manual + tope 512 KB)
│   │   ├── search.ts                 # Búsqueda web privada sin API key
│   │   ├── api.ts                    # Cliente streaming SSE con X-Unbound-Token
│   │   └── db.ts                     # Dexie IndexedDB local + validación de backups
│   └── shared/models.ts              # Definición y resolución de modelos base
├── next.config.ts                    # CSP, HSTS y cabeceras HTTP
├── open-next.config.ts               # Adaptador @opennextjs/cloudflare
├── wrangler.jsonc                    # Configuración Cloudflare Workers + observabilidad
└── .env.example                      # Plantilla de variables de entorno
```

---

## Inicio Rápido (Local)

### Requisitos
- **Node.js 20+** (probado en Node 24)
- **pnpm**

### Instalación y desarrollo

```bash
# 1. Instalar dependencias
pnpm install

# 2. (Opcional) Crear archivo de variables de entorno
cp .env.example .env.local

# 3. Iniciar servidor de desarrollo
pnpm dev
```

Abre `http://localhost:3000` para la landing o `http://localhost:3000/chat` para entrar directo al workspace.

> [!TIP]
> El archivo `.env.local` es completamente opcional. Si prefieres trabajar 100% en modo **BYOK**, inicia directamente con `pnpm dev` y pega tus claves de OpenRouter, Venice o tu endpoint personalizado en **Ajustes (⚙️) → Claves & Acceso**.

---

## Variables de Entorno

Todas las variables son **opcionales** si utilizas el modo **BYOK** desde **Ajustes (⚙️)** en el navegador:

| Variable | Descripción | Por defecto |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Clave de servidor para OpenRouter (fallback si el usuario no ingresa una propia) | — |
| `VENICE_API_KEY` | Clave de servidor para Venice.ai (texto, imagen y video) | — |
| `CUSTOM_API_BASE_URL` | URL base por defecto para un endpoint compatible con OpenAI | — |
| `CUSTOM_API_KEY` | Clave del endpoint personalizado | — |
| `UNBOUND_ACCESS_TOKEN` | **Seguridad opcional**: si se define, exige cabecera `X-Unbound-Token` en todas las rutas `/api/*` | — |
| `UNBOUND_ALLOW_LOCAL_CUSTOM_ENDPOINT` | Permite endpoints privados/loopback (ej. Ollama en LAN) en producción | `false` |

---

## Despliegue en Cloudflare (Workers / OpenNext)

UnboundAI está preparado para desplegarse en el borde global de **Cloudflare** usando **`@opennextjs/cloudflare`**, con `wrangler.jsonc`, `open-next.config.ts` y `public/_headers` preconfigurados.

### Opción 1: Cloudflare Workers Builds (CI/CD desde GitHub — Recomendado)
1. Sube este repositorio a GitHub.
2. En **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**, selecciona el repo.
3. Configura:
   - **Build command**: `pnpm cf:build`
   - **Deploy command**: `npx wrangler deploy`
4. Añade tus secretos opcionales (`UNBOUND_ACCESS_TOKEN`, `OPENROUTER_API_KEY`, `VENICE_API_KEY`) en **Settings → Variables and Secrets**.

> [!TIP]
> Como los *isolates* de Cloudflare se distribuyen globalmente, añade una regla gratuita de **WAF Rate Limiting** sobre `/api/*` (por ejemplo, 40 req/min por IP) en el panel de Cloudflare para complementar el rate-limiter por instancia de `src/proxy.ts` con bloqueo global en toda la red.

### Opción 2: Despliegue manual desde CLI (Linux / macOS / WSL / Windows con Modo Desarrollador)
```bash
pnpm cf:deploy
```

> [!WARNING]
> Al compilar con `@opennextjs/cloudflare` en **Windows** (especialmente dentro de carpetas sincronizadas con OneDrive), `pnpm` puede lanzar `EPERM: operation not permitted, symlink` si no está activado el **Modo para desarrolladores** de Windows. Para evitarlo, usa **Cloudflare Workers Builds** (compila en Linux) o ejecuta el build desde **WSL**.

---

## Scripts Disponibles

| Comando | Acción |
| --- | --- |
| `pnpm dev` | Inicia el entorno local con Next.js + Turbopack |
| `pnpm build` | Compila la aplicación para producción |
| `pnpm start` | Inicia el servidor Next.js compilado |
| `pnpm typecheck` | Ejecuta validación estricta de TypeScript (`tsc --noEmit`) |
| `pnpm cf:build` | Compila y empaqueta el bundle `.open-next` para Cloudflare |
| `pnpm cf:preview` | Compila y previsualiza localmente en `workerd` |
| `pnpm cf:deploy` | Compila y despliega a Cloudflare Workers |
| `pnpm cf:types` | Regenera `cloudflare-env.d.ts` desde `wrangler.jsonc` |
