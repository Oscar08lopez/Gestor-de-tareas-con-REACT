import { TextDecoder, TextEncoder } from 'node:util'
import '@testing-library/jest-dom'

/* Prepara herramientas adicionales que necesita el navegador simulado de las pruebas.
   TextDecoder y TextEncoder permiten interpretar texto correctamente en ese entorno.
   jest-dom agrega verificaciones fáciles para comprobar contenido y elementos visibles. */
globalThis.TextDecoder = TextDecoder
globalThis.TextEncoder = TextEncoder
