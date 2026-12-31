/* TODO lo que dice Giro vive aquí. Para cambiar una frase, edita el texto.
   Para agregar un idioma, suma su código en "idiomas" y en cada línea.
   "grabadas": ids que ya tienen audio en voz/<idioma>/<id>.mp3.
   Si un idioma tiene grabaciones, sus líneas sin audio salen solo escritas, para no
   mezclar voces. Si no tiene ninguna, lee la voz del navegador.
   Pendientes de grabar en español: crear, mandar, cuidar (ver voz/GUION.md).
   Guardadas y sin uso hoy: soltar, ventas. */
window.GUIA = {
  idiomas: { es: "Español", en: "English" },
  grabadas: { es: ["inicio", "todo", "ordenar", "conectar", "soltar", "areas", "marketing", "ventas", "cotizaciones", "cobros", "clientes", "reportes", "trabajo", "quien", "contacto"], en: [] },
  lineas: {
    inicio:       { es: "Hola, soy Giro. Te acompaño en esta vuelta. Es cortita.",
                    en: "Hi, I'm Giro. I'll walk you around. It's a short loop." },
    todo:         { es: "Así es un día normal: todo pasa por ti. Hasta lo que no debería.",
                    en: "This is a normal day: everything goes through you. Even what shouldn't." },
    ordenar:      { es: "Primero ordenamos. Automatizar un desorden solo lo hace más rápido.",
                    en: "First we tidy up. Automating a mess just makes it a faster mess." },
    conectar:     { es: "Ahora las áreas se hablan entre ellas. Nadie copia y pega a las once de la noche.",
                    en: "Now the areas talk to each other. Nobody copies and pastes at eleven at night." },
    crear:        { es: "Yo hago el borrador. El ojo lo pones tú.",
                    en: "I write the draft. You bring the eye." },
    mandar:       { es: "Nada importante sale sin tu sí. Yo tampoco.",
                    en: "Nothing important goes out without your yes. Neither do I." },
    cuidar:       { es: "El que ya te compró no es un desconocido. Salúdalo.",
                    en: "Someone who already bought from you isn't a stranger. Say hi." },
    soltar:       { es: "Y esta es la gracia: sales tú, y sigue girando.",
                    en: "And here's the point: you step out, and it keeps turning." },
    areas:        { es: "Elige la que más tiempo te quita. No le cuento a nadie.",
                    en: "Pick the one that eats most of your time. I won't tell anyone." },
    marketing:    { es: "Publicar cuando te acuerdas no es un plan. Eso se arregla.",
                    en: "Posting when you remember isn't a plan. We can fix that." },
    ventas:       { es: "Que la tienda atienda de noche. Tú, a dormir.",
                    en: "Let the store work the night shift. You go to sleep." },
    cotizaciones: { es: "Una cotización que llega mañana, muchas veces llega tarde.",
                    en: "A quote that arrives tomorrow often arrives too late." },
    cobros:       { es: "Cobrar da pudor. A un recordatorio automático, no.",
                    en: "Chasing payments is awkward. For an automatic reminder, it isn't." },
    clientes:     { es: "La misma pregunta, veinte veces al día. Yo no me canso.",
                    en: "The same question, twenty times a day. I don't get tired." },
    reportes:     { es: "Si para saber cómo vas hay que armar una planilla, no sabes cómo vas.",
                    en: "If you need to build a spreadsheet to know how you're doing, you don't know." },
    trabajo:      { es: "Todo esto está publicado. Haz clic con confianza.",
                    en: "All of this is live. Go ahead, click." },
    quien:        { es: "Iván es diseñador y programa. Por eso me hizo redondo, y por eso funciono.",
                    en: "Iván designs and codes. That's why I'm round, and why I work." },
    contacto:     { es: "Hasta aquí llego yo. En treinta minutos con Iván sabes por dónde partir.",
                    en: "This is my stop. Thirty minutes with Iván and you'll know where to start." }
  }
};
