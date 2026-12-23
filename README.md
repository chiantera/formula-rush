# Formula Rush

**[Gioca a Formula Rush su Vercel](https://formula-rush-gules.vercel.app/)**

Gioco di corse arcade per browser in italiano. Le tre piste, le otto scuderie e le livree sono originali. Grafica generata su Canvas 2D a 640 × 360, simulazione a 60 Hz e suoni sintetizzati con Web Audio.

| Menu principale | In gara sulla Costa Azzurra |
| :---: | :---: |
| [![Selezione della modalità, del circuito e della scuderia](docs/screenshots/menu.png)](docs/screenshots/menu.png) | [![La monoposto della Scuderia Falco in quinta posizione alla prima curva](docs/screenshots/gameplay.png)](docs/screenshots/gameplay.png) |

<p align="center">
  <img src="docs/screenshots/gameplay.gif" alt="La Scuderia Falco passa dalla sesta alla prima posizione sulla Costa Azzurra in sei secondi" width="640">
</p>

## Avvio locale

Con Node.js 24 e npm, esegui `npm ci` e poi `npm run dev`. Apri l’indirizzo indicato da Vite.

## Come giocare

Seleziona modalità, circuito e scuderia con le frecce del menu. Premi **Parti** e accelera allo spegnimento delle cinque luci rosse. Il cambio è automatico. Rallenta prima delle curve strette e resta sui cordoli per evitare di perdere velocità sull’erba.

| Comando | Tastiera |
| --- | --- |
| Accelera | ↑ o W |
| Frena | ↓ o S |
| Sterza | ← e → oppure A e D |
| Freno rapido | Spazio |
| Pausa e ripresa | Esc |

Su touchscreen usa i pulsanti a schermo. Puoi accelerare e sterzare contemporaneamente. Il gioco va in pausa quando cambi scheda.

- **Gara** da 3 o 5 giri contro 7 avversari. I distacchi in pista sono in metri. La classifica finale indica il tempo del primo e i secondi di distacco degli altri piloti.
- **Giro veloce** di un giro in solitaria con partenza da fermo. Il miglior giro di ogni circuito, in entrambe le modalità, rimane nel browser tramite localStorage.

## Verifica e distribuzione

- `npm test` esegue i test Vitest.
- `npm run build` genera il sito statico in `dist/`.
- `npm run preview` avvia una verifica locale del sito compilato.
- `vercel.json` configura Vite e la cartella di output per Vercel. Il progetto non richiede chiavi API o altre variabili d’ambiente.
