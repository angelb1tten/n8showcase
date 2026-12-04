/*
  ✏️  EDIT THIS FILE to add your photos.

  1. Put your pictures inside the /photos folder.
  2. Add one line per photo below, in the order you want them shown.
     Only "src" is required — caption, date and place are optional.
  3. Lots of photos from one day/trip? Put them in a subfolder
     (e.g. photos/penang/) and group them as an album — see the example.
*/
window.GALLERY = {
  // What the "Call" button opens (Instagram, email, etc). Leave "" to hide it.
  contact: "https://instagram.com/yourusername",

  // Text shown in Options → About
  about: "Photos taken on my Nokia N8 — 12MP, Carl Zeiss lens, xenon flash.",

  photos: [
    // A single photo:
    // { src: "photos/IMG_0001.jpg", caption: "Sunset at the beach", date: "2010-11-02", place: "Port Dickson" },

    // An album (folder): shows as a stack and fans out on hover.
    // "cover" is optional — otherwise the first photo is on top.
    // {
    //   title: "Trip to Penang",
    //   cover: "photos/penang/01.jpg",
    //   photos: [
    //     { src: "photos/penang/01.jpg", caption: "Ferry", date: "2010-12-20" },
    //     { src: "photos/penang/02.jpg", caption: "Char kuey teow" },
    //     { src: "photos/penang/03.jpg", caption: "Street art" },
    //   ],
    // },
  ],
};
