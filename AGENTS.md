<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->

## Contexto del proyecto

Antes de cambiar código, lee `agent/especificaciones.md`; prevalece sobre los demás documentos de `agent/`. Para el resto, empieza por `agent/contexto.md`.

## Qué plugin usar

Por defecto, **mattpocock-skills**. **pstack**, cuando el dueño lo pida o la tarea necesite más rigor.

| Situación | Usar | Quién la inicia |
|---|---|---|
| Aclarar una idea o un plan | `/mattpocock-skills:grill-me` | Dueño |
| Función nueva o cambio en los cálculos | `mattpocock-skills:tdd` | Agente |
| Error difícil o lentitud | `mattpocock-skills:diagnosing-bugs` | Agente |
| Revisar la rama contra las especificaciones | `mattpocock-skills:code-review` | Agente |
| Probar una idea con código desechable | `mattpocock-skills:prototype` | Agente |
| Tarea grande o delicada, de principio a fin | `/pstack:poteto-mode` | Dueño |
| Entender cómo funciona una parte | `/pstack:how` | Dueño |
| Ver qué más podría romper un cambio | `/pstack:blast-radius` | Dueño |
| Poner a prueba un cambio importante | `/pstack:interrogate` | Dueño |
| Quitar tono de IA a un texto | `/pstack:unslop` | Dueño |

- Las skills marcadas "Dueño" solo se activan si el dueño escribe el comando. Si una conviene, sugiérela en una línea y sigue con la tarea.
- No combines skills de distintos plugins para lo mismo. Si superpowers u otro plugin ofrece una equivalente, prevalece esta tabla.
- En cambios pequeños (textos, estilos, una línea) no hace falta ninguna.
- Las especificaciones van en `agent/especificaciones.md`, no en issues ni en archivos nuevos, aunque la skill lo indique.
- Ninguna skill autoriza a subir código, abrir o fusionar PRs, ni desplegar. Eso requiere permiso del dueño.
