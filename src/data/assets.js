/* ------------------------------------------------------------------
   Único lugar donde se definen las rutas multimedia de toda la web.
   Si un archivo todavía no existe, la web muestra un hueco discreto;
   en cuanto lo copies en su carpeta aparece solo, sin tocar código.
   ------------------------------------------------------------------ */
export const ASSETS = {
  foto: './assets/foto-izan.jpg',
  lnaPortada: './assets/lna-space-portada.jpg',

  videos: {
    xplorer1: './assets/videos/xplorer-1.mp4',
    beta1: './assets/videos/beta-1.mp4',
    beta2: './assets/videos/beta-2.mp4',
  },

  portadas: {
    xplorer1: './assets/videos/xplorer-1.jpg',
    beta1: './assets/videos/beta-1.jpg',
    beta2: './assets/videos/beta-2.jpg',
  },

  audio: {
    entrevista: './assets/audio/entrevista-apunt.mp3',
    /* Sonido de la escotilla.
       null  -> se genera con la Web Audio API (src/sound.js).
       Para usar uno propio: copia el MP3 en assets/audio/ y escribe
       './assets/audio/escotilla.mp3' en lugar de null. */
    escotilla: null,
  },

  logos: {
    huntington: './assets/logos/huntington-high-school.png',
    peris: './assets/logos/ies-miquel-peris-i-segarra.png',
    apunt: './assets/logos/a-punt.svg',
    elmundo: './assets/logos/el-mundo.png',
    mediterraneo: './assets/logos/el-periodico-mediterraneo.png',
  },

  news: {
    noticia1: './assets/news/noticia-1.jpg',
    noticia2: './assets/news/noticia-2.jpg',
  },
};

/* Ancho y alto reales: reservan el espacio antes de que cargue la imagen. */
export const SIZES = {
  foto: [1000, 1333], lnaPortada: [1400, 1050],
  huntington: [560, 359], peris: [270, 270], apunt: [182, 55], elmundo: [621, 87], mediterraneo: [689, 98],
  noticia1: [1280, 720], noticia2: [580, 420],
};

export const LINKS = {
  lna: 'https://www.lnaspace.com',
  spacecamp: 'https://spacecampvalencia.es/',
  vilaciencia: 'https://vilaciencia.es/guanyadors-del-concurs-vilaciencia-2026/',
  noticia1: 'https://share.google/gNoPT1YLhaYyWYyh3',
  noticia2: 'https://share.google/hbpqoNC4ChCO2Mpti',
};
