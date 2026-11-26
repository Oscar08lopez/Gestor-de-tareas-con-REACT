/* Aquí se guardan los nombres internos de cada estado posible de una tarea.
   Usar estas palabras ayuda a que todo el proyecto trabaje con los mismos estados. */
export const ESTADOS = {
  POR_HACER: 'por_hacer',
  EN_PROGRESO: 'en_progreso',
  COMPLETADA: 'completada',
}

/* Estas son las palabras que ve la persona en pantalla.
   El código usa el nombre interno, como "por_hacer", y esta lista lo convierte
   en texto más fácil de leer, como "Por hacer". */
export const ETIQUETAS_ESTADO = {
  por_hacer: 'Por hacer',
  en_progreso: 'En progreso',
  completada: 'Completada',
}