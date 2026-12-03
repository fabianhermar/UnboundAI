<div align="center">

<br />

<a href="#recorrido-visual">
  <img src="public/logo.svg" alt="UnboundAI Logo" width="112" height="112" />
</a>

# UnboundAI

### **Tus ideas, sin restricciones.**
*Workspace multimodal de IA local-first, arquitectura Zero-Retention (0 KB en servidor) y seguridad de grado producción.*

<p>
  <a href="https://nextjs.org/"><img src="https://img.shields.io/badge/Next.js-16.5-050507?style=for-the-badge&logo=next.js&logoColor=FAF0DA" alt="Next.js 16.5" /></a>
  <a href="https://react.dev/"><img src="https://img.shields.io/badge/React-19.3-050507?style=for-the-badge&logo=react&logoColor=DEC08A" alt="React 19.3" /></a>
  <a href="https://www.typescriptlang.org/"><img src="https://img.shields.io/badge/TypeScript-7.0-050507?style=for-the-badge&logo=typescript&logoColor=DEC08A" alt="TypeScript" /></a>
  <a href="https://developers.cloudflare.com/workers/"><img src="https://img.shields.io/badge/Cloudflare-Workers%20%2F%20OpenNext-050507?style=for-the-badge&logo=cloudflare&logoColor=F38020" alt="Cloudflare Workers" /></a>
  <a href="#arquitectura-de-privacidad"><img src="https://img.shields.io/badge/Privacidad-0%20KB%20Server%20Log-7C5C2C?style=for-the-badge" alt="Zero Retention" /></a>
</p>

<p>
  <a href="#recorrido-visual"><strong>Recorrido Visual</strong></a> ·
  <a href="#capacidades-principales"><strong>Capacidades</strong></a> ·
  <a href="#arquitectura-de-privacidad"><strong>Privacidad</strong></a> ·
  <a href="#seguridad-en-profundidad"><strong>Seguridad</strong></a> ·
  <a href="#catalogo-de-12-minds-especialistas"><strong>12 Minds</strong></a> ·
  <a href="#kit-de-marca-oficial"><strong>Kit de Marca</strong></a> ·
  <a href="#despliegue-en-cloudflare"><strong>Cloudflare</strong></a>
</p>

<br />

<img src="docs/screenshots/landing-hero.png" alt="UnboundAI — Landing Editorial y Workbench Interactivo" width="100%" />

<sub><em>Experiencia editorial en Obsidiana &amp; Champagne Gold con Workbench interactivo, arquitectura Zero-Retention y transiciones nativas View Transitions.</em></sub>

</div>

---

## ¿Qué es UnboundAI?

**UnboundAI** es un estudio unificado de inteligencia artificial creado para ingenieros, diseñadores, estudiantes y creadores que exigen **privacidad verificable, libertad creativa y control técnico absoluto**. Reúne chat agéntico, generación de imágenes, video, audio, 12 *Minds* especialistas y un kit de marca corporativo dentro de una plataforma **local-first** sin bases de datos de prompts ni moderadores ocultos.

- **0 KB en servidor**: no existe base de datos remota de usuarios ni historial. Tus conversaciones, galería, personajes y claves BYOK viven exclusivamente en el `IndexedDB` de tu navegador — o únicamente en memoria **RAM** al activar el **Modo Incógnito**.
- **BYOK + Modelos Gratis (`$0`)**: operativo desde el primer segundo en modo Demo y modelos `:free`, y escalable al instante con tus propias claves de **OpenRouter**, **Venice.ai** o endpoints OpenAI-compatible (**RunPod, vLLM, Featherless, Novita u Ollama**).
- **Ingeniería de seguridad de grado producción**: CSP estricta, anti-SSRF profundo con DNS-over-HTTPS, sandbox aislado para artefactos HTML/SVG/Mermaid, rate-limiting por niveles, protección Same-Origin/CSRF y autenticación opcional por token.

> [!NOTE]
> UnboundAI no requiere registro, cuentas ni suscripción obligatoria. Puedes probar el Chat Agéntico, la búsqueda web privada y la generación de imágenes gratis (`$0`) de inmediato, y conectar tus claves BYOK cuando desees inferencia privada o sin censura.

---

## Recorrido Visual

<table>
  <tr>
    <td width="50%" valign="top">
      <img src="docs/screenshots/chat-workspace.png" alt="UnboundAI — Chat Agéntico y Workspace" width="100%" />
      <br />
      <strong>⚡ Chat Agéntico &amp; Workspace (<code>/chat</code>)</strong><br />
      <sub>Streaming SSE en tiempo real, razonamiento <code>&lt;think&gt;</code>, búsqueda web privada, lectura de URLs anti-SSRF, imágenes inline, artefactos interactivos en sandbox y panel avanzado de límites por conversación.</sub>
    </td>
    <td width="50%" valign="top">
      <img src="docs/screenshots/minds-catalog.png" alt="UnboundAI — Catálogo de 12 Minds Especialistas" width="100%" />
      <br />
      <strong>✦ 12 Minds Especialistas (<code>/chat?tab=characters</code>)</strong><br />
      <sub>Identidades calibradas a nivel Principal/Director/PhD en Ingeniería, Diseño, Estudio &amp; Ciencia, Negocios &amp; Vida y Creatividad, con filtros por categoría, exportación JSON y generación de avatar IA.</sub>
    </td>
  </tr>
  <tr>
    <td colspan="2" valign="top">
      <img src="docs/screenshots/brand-kit.png" alt="UnboundAI — Kit de Marca Oficial (/brand)" width="100%" />
      <br />
      <strong>💎 Kit de Marca Corporativo (<code>/brand</code>)</strong><br />
      <sub>Activos vectoriales SVG y PNG (1024px+), selector de superficies en vivo, anatomía del emblema, ejemplos visuales de usos permitidos/prohibidos, matriz de contraste WCAG 2.2, probador tipográfico, badges y descarga directa de <code>DESIGN.md</code>.</sub>
    </td>
  </tr>
</table>

---

## Capacidades Principales

| Módulo | Qué incluye |
| --- | --- |
| **Chat Agéntico & Clásico** | Streaming SSE, bloques `<think>`, búsqueda web privada (DuckDuckGo sin API key), lectura de URLs, generación de imágenes inline, vista previa de artefactos (`HTML`, `SVG`, `Mermaid`), perfiles (*Calidad / Velocidad / Coste*), dictado y lectura por voz, carpetas, chats fijados y `Ctrl+K`. |
| **Control de Límites en Chat** | Panel dedicado por conversación: *System Prompt*, *Temperatura* (`0–2`), *Top-P*, *Penalización de repetición*, *Límite de salida `max_tokens`* (`1K`–`16K`), *Ventana de historial* (`4–60 msgs`), contador/límite de caracteres y toggles de seguridad al vuelo (*Lectura de URLs* y *Auto-Imagen*). |
| **Image Studio** | Generación gratuita con **FLUX** (Pollinations) o modelos sin censura en **Venice.ai** (*Lustify*, *SDXL*, *Chroma*), control de resolución, `steps`, `seed` fija, *Negative Prompt*, *Safe Mode* y galería local. |
| **Video & Audio Studio** | *Storyboard Preview* gratuito (`$0`), cola de video MP4 real con imagen de referencia (`16:9`, `9:16`, `1:1`) en Venice Video API y utilidades de audio integradas. |
| **Transiciones Fluidas** | **View Transitions nativas de React 19.3 + Next.js 16** (`nav-forward`, `nav-back`, `tab-crossfade` y *morph* compartido del logotipo entre `/`, `/chat` y `/brand`) con soporte para `prefers-reduced-motion`. |

---

## Catálogo de 12 Minds Especialistas

Cada Mind cuenta con un *system prompt* estructurado con protocolo de razonamiento profundo, estándares anti-relleno y temperatura calibrada a su disciplina:

| Categoría | Minds incluidos |
| --- | --- |
| **Ingeniería (3)** | ⚡ **Arquitecto Full-Stack** · 🧩 **Ingeniero Frontend & UI** · 🛡️ **Ingeniero Backend & Seguridad** |
| **Diseño & Arte (2)** | 💎 **Director de Diseño UI/UX** · 🎬 **Alquimista de Prompts** *(FLUX / SDXL / Video IA)* |
| **Estudio & Ciencia (3)** | 🎓 **Estudio Profundo & Feynman** *(síntesis con citas, mapas Mermaid, flashcards y guión de audio)* · 🔬 **Analista de Investigación** · 🌐 **Tutor de Idiomas Nativo** |
| **Negocios & Vida (3)** | 🧭 **Estratega de Vida & Finanzas** · 📣 **Estratega de Marca & Copy** · 🍳 **Chef & Nutrición Práctica** |
| **Creatividad (1)** | ✒️ **Escritor Sin Filtros** *(novela, guion, worldbuilding y edición literaria)* |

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

| Garantía | Implementación real |
| --- | --- |
| **Base de datos en servidor** | **Ninguna (`0 KB`)**. Tus prompts jamás se escriben en disco ni en logs. |
| **Portabilidad local** | Exportación e importación de respaldos JSON validados (nunca incluye API Keys ni tokens). |
| **Borrado de emergencia** | Limpieza en 1 clic desde Ajustes: *solo historial/galería* o *borrado total incluyendo claves BYOK*. |

> [!IMPORTANT]
> Cuando activas el **Modo Incógnito**, tus mensajes y archivos adjuntos residen exclusivamente en la memoria RAM del navegador y nunca se escriben en `IndexedDB`. Al cerrar o recargar la pestaña, la sesión desaparece de forma irreversible.

---

## Seguridad en Profundidad

| Capa | Medidas implementadas | Archivos clave |
| --- | --- | --- |
| **Cabeceras HTTP & CSP** | `Content-Security-Policy` estricta, `HSTS` (2 años + preload), `X-Frame-Options: DENY`, `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `COOP`/`CORP: same-origin`, `Permissions-Policy` y `Cache-Control: no-store` en `/api/*`. | [next.config.ts](next.config.ts), [public/_headers](public/_headers) |
| **Proxy, Auth & Rate-Limit** | Guardia **Same-Origin / Anti-CSRF** (`Origin` + `Sec-Fetch-Site`), autenticación opcional `UNBOUND_ACCESS_TOKEN` en tiempo constante, pre-validación de `Content-Length` y rate-limiting por coste (`video`: 10/m, `images`: 15/m, `search`: 25/m, `chat`: 35/m). | [src/proxy.ts](src/proxy.ts) |
| **Anti-SSRF profundo** | Bloqueo completo de IPv4/IPv6 privadas y reservadas (RFC 1918, loopback, CGNAT, metadatos cloud, ULA, IPv4-mapeado en IPv6), resolución DNS vía **Cloudflare DoH**, bloqueo de credenciales en URL, validación manual de redirecciones (máx. 2 saltos), límite de 512 KB en scraping y `global_fetch_strictly_public` en Workers. | [src/lib/security.ts](src/lib/security.ts), [src/lib/scrape.ts](src/lib/scrape.ts), [wrangler.jsonc](wrangler.jsonc) |
| **Endurecimiento de APIs** | Límite estricto de body JSON (`readJsonBodyWithLimit`), sanitización de mensajes/adjuntos, validación `data:image/*` (rechaza SVG), `AbortSignal.timeout`, redacción de claves en errores upstream (`sanitizeUpstreamError`) y 100% Web Standard APIs (sin `node:dns`, `node:net` ni `Buffer`). | [src/app/api/](src/app/api/) |
| **Sandbox & Cliente** | `iframe` sandboxed con **CSP inyectada** (bloquea exfiltración de red), `securityLevel: 'strict'` en Mermaid, toggle para desactivar JS en artefactos HTML, enlaces Markdown restringidos a `http:`/`https:`/`mailto:` y validación de backups/adjuntos. | [ArtifactPreviewModal.tsx](src/components/ArtifactPreviewModal.tsx), [SettingsModal.tsx](src/components/SettingsModal.tsx), [src/lib/db.ts](src/lib/db.ts) |

> [!CAUTION]
> En despliegues públicos, mantén siempre `UNBOUND_ALLOW_LOCAL_CUSTOM_ENDPOINT=false` para impedir que terceros apunten endpoints personalizados a direcciones locales o de red privada (SSRF). Si defines claves de servidor (`OPENROUTER_API_KEY` / `VENICE_API_KEY`), protege tu instancia activando `UNBOUND_ACCESS_TOKEN`.

---

## Kit de Marca Oficial

El manual interactivo de identidad está integrado directamente en **`/brand`** ([BrandKitPage.tsx](src/components/BrandKitPage.tsx)) e incluye:
- Descarga en 1 clic de **Emblema**, **App Icon**, **Lockup Horizontal** y **Wordmark** en **SVG y PNG de alta resolución**.
- Anatomía de 3 capas, zona de exclusión (`1×`) y **6 tarjetas visuales reales de usos permitidos vs. prohibidos**.
- Paleta **Obsidiana & Champagne Gold** con copia HEX/CSS, **Matriz de Contraste WCAG 2.2**, probador tipográfico en vivo, guía de voz/escritura, badges SVG y descarga de **`DESIGN.md`**.

---

## Inicio Rápido (Local)

```bash
# 1. Instalar dependencias
pnpm install

# 2. (Opcional) Configurar variables de entorno
cp .env.example .env.local

# 3. Iniciar servidor de desarrollo
pnpm dev
```

Abre `http://localhost:3000` (Landing), `http://localhost:3000/chat` (Workspace) o `http://localhost:3000/brand` (Kit de Marca).

> [!TIP]
> El archivo `.env.local` es completamente opcional. Si prefieres trabajar 100% en modo **BYOK**, inicia directamente con `pnpm dev` y pega tus claves en **Ajustes (⚙️) → Claves & Acceso**.

### Variables de Entorno

| Variable | Descripción | Por defecto |
| --- | --- | --- |
| `OPENROUTER_API_KEY` | Clave de servidor para OpenRouter (fallback si no se usa BYOK) | — |
| `VENICE_API_KEY` | Clave de servidor para Venice.ai (texto, imagen y video) | — |
| `CUSTOM_API_BASE_URL` | URL base por defecto para un endpoint compatible con OpenAI | — |
| `CUSTOM_API_KEY` | Clave del endpoint personalizado | — |
| `UNBOUND_ACCESS_TOKEN` | **Seguridad opcional**: exige cabecera `X-Unbound-Token` en todas las rutas `/api/*` | — |
| `UNBOUND_ALLOW_LOCAL_CUSTOM_ENDPOINT` | Permite endpoints privados/loopback (ej. Ollama en LAN) en producción | `false` |

---

## Despliegue en Cloudflare

UnboundAI está configurado para desplegarse en el borde global de **Cloudflare Workers** mediante **`@opennextjs/cloudflare`** ([wrangler.jsonc](wrangler.jsonc), [open-next.config.ts](open-next.config.ts) y [public/_headers](public/_headers)).

### Opción 1: Cloudflare Workers Builds (CI/CD desde GitHub — Recomendado)
1. Sube este repositorio a GitHub.
2. En **Cloudflare Dashboard → Workers & Pages → Create → Import a repository**, conecta el repositorio.
3. Configura:
   - **Build command**: `pnpm cf:build`
   - **Deploy command**: `npx wrangler deploy`
4. Configura tus secretos opcionales (`UNBOUND_ACCESS_TOKEN`, `OPENROUTER_API_KEY`, `VENICE_API_KEY`) en **Settings → Variables and Secrets**.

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
| `pnpm dev` | Inicia el entorno local con Next.js 16 + Turbopack |
| `pnpm build` | Compila la aplicación para producción |
| `pnpm start` | Inicia el servidor Next.js compilado |
| `pnpm typecheck` | Ejecuta validación estricta de TypeScript (`tsc --noEmit`) |
| `pnpm cf:build` | Compila y empaqueta el bundle `.open-next` para Cloudflare |
| `pnpm cf:preview` | Compila y previsualiza localmente en `workerd` |
| `pnpm cf:deploy` | Compila y despliega a Cloudflare Workers |
| `pnpm cf:types` | Regenera `cloudflare-env.d.ts` desde `wrangler.jsonc` |

---

<div align="center">
  <br />
  <img src="public/logo.svg" alt="UnboundAI" width="36" height="36" />
  <p><sub><strong>UnboundAI</strong> · Local-First · Stateless Zero-Retention · Built for Sovereign Intelligence</sub></p>
</div>
