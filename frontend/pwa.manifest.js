export const manifest = {
  id: '/',                                   
  name: 'SmartPrint — Comandas',             
  short_name: 'SmartPrint',                 
  description: 'Emissão e gestão de comandas com impressão térmica via ESP32.',
  lang: 'pt-BR',
  dir: 'ltr',

  start_url: '/',                           
  scope: '/',
  display: 'standalone',               
  orientation: 'any',                      
  categories: ['business', 'food', 'productivity'],

  theme_color: '#C44E20',                    
  background_color: '#B5BA94',         

  icons: [
    { src: '/icons/icon-192.png',          sizes: '192x192', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-512.png',          sizes: '512x512', type: 'image/png', purpose: 'any' },
    { src: '/icons/icon-maskable-512.png', sizes: '512x512', type: 'image/png', purpose: 'maskable' }
  ]
};