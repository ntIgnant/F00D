/** Si el menú lateral quedó contraído. Va aparte del resto porque app/layout.tsx lo lee antes de mostrar la página. */
export const CLAVE_MENU = "f00d:menu";

/** Se ejecuta antes del primer dibujo, para que el menú contraído no aparezca abierto un instante. */
export const GUION_MENU = `try{if(localStorage.getItem("${CLAVE_MENU}")==="contraido")document.documentElement.dataset.menu="contraido"}catch{}`;
