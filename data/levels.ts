import { levelSchema } from "./schemas";

function emptyModules(count: number) {
  return Array.from({ length: count }, (_, index) => ({ number: index + 1 }));
}

function emptyModulesAfterFirst(count: number) {
  return emptyModules(count).slice(1);
}

export const levels = levelSchema.array().parse([
  {
    slug: "nivel-1",
    name: "Nivel 1",
    description: "Los primeros pasos para entender y crear con inteligencia artificial.",
    accent: "level-1",
    modules: emptyModules(5),
  },
  {
    slug: "nivel-2",
    name: "Nivel 2",
    description: "Proyectos más complejos, con herramientas y lógica de programación.",
    accent: "level-2",
    modules: emptyModules(5),
  },
  {
    slug: "nivel-3",
    name: "Nivel 3",
    description: "Ideas propias convertidas en proyectos completos de tecnología.",
    accent: "level-3",
    modules: [
      {
        number: 1,
        classes: [
          {
            number: 1,
            title: "Las tres preguntas",
            summary:
              "Un juego para clasificar casos reales: ¿tiene cuerpo?, ¿sigue reglas? ¿o aprende de datos? Descubrí qué es un robot, qué es un programa y qué es una IA.",
            game: {
              title: "Las tres preguntas",
              path: "/juegos/las-tres-preguntas.html",
            },
          },
        ],
      },
      ...emptyModulesAfterFirst(5),
    ],
  },
  {
    slug: "adultos",
    name: "Adultos",
    description: "Inteligencia artificial aplicada a tu trabajo y a tu día a día.",
    accent: "level-4",
    modules: emptyModules(2),
  },
  {
    slug: "docentes",
    name: "Docentes",
    description: "Formación para docentes que quieren llevar la inteligencia artificial al aula.",
    accent: "level-5",
    modules: emptyModules(1),
  },
]);
