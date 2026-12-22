/* Keep the same five Timer menu destinations, in the same order, in every locale. */
(() => {
  'use strict';
  const menus = {
  "en": [
    [
      "/timer",
      "Online Timer"
    ],
    [
      "/classroom-timer",
      "Classroom Timer"
    ],
    [
      "/timer-with-music",
      "Timer with Music"
    ],
    [
      "/timer#preset-timers",
      "Preset Timers"
    ],
    [
      "/time-calculator",
      "Time Calculator"
    ]
  ],
  "de": [
    [
      "/de/timer",
      "Online-Timer"
    ],
    [
      "/de/unterrichts-timer",
      "Unterrichts-Timer"
    ],
    [
      "/de/timer-mit-musik",
      "Timer mit Musik"
    ],
    [
      "/de/timer#preset-timers",
      "Timer-Vorlagen"
    ],
    [
      "/de/zeitrechner",
      "Zeitrechner"
    ]
  ],
  "es": [
    [
      "/es/temporizador",
      "Temporizador online"
    ],
    [
      "/es/temporizador-para-clases",
      "Temporizador para clases"
    ],
    [
      "/es/temporizador-con-musica",
      "Temporizador con música"
    ],
    [
      "/es/temporizador#preset-timers",
      "Temporizadores predefinidos"
    ],
    [
      "/es/calculadora-de-tiempo",
      "Calculadora de tiempo"
    ]
  ],
  "fr": [
    [
      "/fr/minuteur",
      "Minuteur en ligne"
    ],
    [
      "/fr/minuteur-pour-la-classe",
      "Minuteur pour la classe"
    ],
    [
      "/fr/minuteur-avec-musique",
      "Minuteur avec musique"
    ],
    [
      "/fr/minuteur#preset-timers",
      "Minuteurs prédéfinis"
    ],
    [
      "/fr/calculateur-de-temps",
      "Calculateur de temps"
    ]
  ],
  "pt": [
    [
      "/pt/temporizador",
      "Temporizador online"
    ],
    [
      "/pt/temporizador-para-sala-de-aula",
      "Temporizador para sala de aula"
    ],
    [
      "/pt/temporizador-com-musica",
      "Temporizador com música"
    ],
    [
      "/pt/temporizador#preset-timers",
      "Temporizadores predefinidos"
    ],
    [
      "/pt/calculadora-de-tempo",
      "Calculadora de tempo"
    ]
  ]
};
  const lang = document.documentElement.lang.toLowerCase().split('-')[0];
  const options = menus[lang] || menus.en;

  document.querySelectorAll('.timer-options').forEach(menu => {
    const links = Array.from(menu.children);
    const matches = links.length === options.length && options.every(([href, label], index) =>
      links[index].tagName === 'A' &&
      links[index].getAttribute('href') === href &&
      links[index].textContent === label
    );
    // Static menus already match. Repair older markup without inserting duplicate links.
    if (!matches) {
      menu.replaceChildren(...options.map(([href, label]) => {
        const a = document.createElement('a');
        a.href = href;
        a.textContent = label;
        return a;
      }));
    }
  });

  document.querySelectorAll('.timer-menu').forEach(menu => {
    if (menu.dataset.timerMenuReady) return;
    menu.dataset.timerMenuReady = 'true';
    menu.addEventListener('toggle', () => {
      if (menu.open) menu.style.setProperty('--timer-menu-top', Math.min(menu.getBoundingClientRect().bottom, innerHeight - 220) + 'px');
    });
    document.addEventListener('click', e => {
      if (!menu.contains(e.target)) menu.open = false;
    });
    menu.addEventListener('keydown', e => {
      if (e.key === 'Escape') {
        menu.open = false;
        menu.querySelector('summary').focus();
      }
    });
  });
})();
