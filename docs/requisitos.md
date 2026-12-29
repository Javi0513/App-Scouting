# Requisitos acordados (2026-12-29)

| Tema | Decisión |
|---|---|
| Modalidades | Fútbol 11, fútbol 7 y fútbol sala |
| Usuarios | Scouts y dirección deportiva, con permisos distintos |
| Funciones v1 | Fichas e informes, seguimiento y plantilla sombra, partidos y agenda, comparador e informes PDF |
| Dispositivos | Web instalable en móvil y ordenador |
| Sin conexión | Los informes se guardan sin red y se sincronizan después |
| Datos | Alta manual por los scouts e importación Excel/CSV |
| Edades | Senior y base (hay menores) |
| Valoración | Plantilla por posición, nota 1-10 y texto |
| Idiomas | Español e inglés |
| Imagen | Basada en el logo de JAVI AI (negro, verde lima, plata); nombre, escudo y color configurables para el club |
| Modo campo | Tema claro de alto contraste, con botón en la cabecera |
| Guía inicial | Recorrido de 6 pasos la primera vez y desde el botón «?» |
| Alojamiento | Supabase y Netlify, planes gratuitos |
| Entrega | Primero demo navegable con datos ficticios; después la app completa |

## Qué es la demo (carpeta `demo/`)

Maqueta para validar diseño y flujos. No tiene usuarios ni servidor: los datos son ficticios y se guardan en el navegador.
El cambio de rol y el modo sin conexión son simulados. La importación admite CSV, no Excel.

## Pendiente para la app real

- Acceso con usuario y permisos aplicados en la base de datos (RLS de Supabase).
- Sincronización real y aplicación instalable (PWA).
- Importación de Excel.
- Plantillas de informe revisadas por el club (los atributos actuales son una propuesta).
- Protección de datos de menores (RGPD): responsable, base legal, consentimiento, plazos de borrado y región UE. Debe revisarlo el delegado de protección de datos del club.
- Copias de seguridad: valorar plan de pago antes del uso real.
