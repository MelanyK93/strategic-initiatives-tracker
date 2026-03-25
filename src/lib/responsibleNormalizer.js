const RESPONSIBLE_MAP = {
  "Leo": "Leo Buque",
  "Gary": "Gary Byrne",
  "GT": "Gavin Tierney",
  "CP": "Carlos Porragas",
  "LB": "Leticia Berton",
  "L Berton": "Leticia Berton",
  "LBerton": "Leticia Berton",
  "Leticia B": "Leticia Berton",
  "MJ": "Marco Jasso",
  "AL": "Alfonso Lozano",
  "JAF": "Jose Angel de la Fuente",
  "Jose": "Jose Angel de la Fuente",
  "Lucas": "Lucas Ferreira",
  "LF": "Lucas Ferreira",
  "AA": "Alexandre Arrelaro",
  "NO": "Nelson Oliveira",
  "JMB": "Jose Mauro Bertolini",
  "Vitor": "Vitor Semensato",
  "Victor": "Vitor Semensato",
  "VS": "Vitor Semensato",
  "GR": "Gonzalo Rivero",
  "CK": "Carla Krauss",
  "FP": "Flor Porragas",
  "Flor": "Flor Porragas",
  "PJ": "Pat Jennings",
  "Let": "Leticia Oliveira",
  "LO": "Leticia Oliveira",
  "RG": "Rikson Guerrero",
  "GC": "German Carrillo",
  "German": "German Carrillo",
  "Marco": "Marco Jasso",
  "Carlos": "Carlos Porragas",
  "Alfonso": "Alfonso Lozano",
  "Melany": "Melany Enriquez",
  "ME": "Melany Enriquez",
};

export function normalizeResponsible(responsible) {
  if (!responsible) return responsible;
  // Split by "/" or "," separators, normalize each part, rejoin
  return responsible
    .split(/\s*[\/,]\s*/)
    .map((part) => {
      const trimmed = part.trim();
      return RESPONSIBLE_MAP[trimmed] || trimmed;
    })
    .join(" / ");
}