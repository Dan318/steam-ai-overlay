# Steam AI Overlay

[English](#english) · [Italiano](#italiano)

## English

**[Download v0.1.1 for Windows (.star)](https://github.com/Dan318/steam-ai-overlay/releases/download/v0.1.1/org.overlaychat.poc.star)** · [Release notes](https://github.com/Dan318/steam-ai-overlay/releases/tag/v0.1.1)

With Millennium installed, exit Steam completely. Copy the downloaded file to `Steam\millennium\plugins\`, start Steam, enable **Overlay Chat for ChatGPT** in Millennium and restart Steam. No build or extraction required. This unsigned experimental build targets Steam 11.34.72.15.

**Overlay Chat for ChatGPT v0.1.1** opens [ChatGPT](https://chatgpt.com/) in a dedicated window inside Steam’s in-game overlay on Windows. Press **Shift+Tab** and click the ChatGPT logo next to Settings. Click it again to close the window. Closing the window may discard unsent drafts.

The plugin uses Steam’s built-in browser and requires no API key. It does not read your credentials, cookies, or conversations. Steam’s browser may share your web session. Pinning the window can expose private content during gameplay.

**Experimental.** In White Knuckle, we verified that the window opens, resizes, and restores its size when reopened with an existing ChatGPT session. Version 0.1.1 adds a square toolbar button verified in-game. Signing in from scratch may be limited by embedded browser restrictions.

### Check compatibility

Tested with **Millennium 3.8.0** and **Steam for Windows 11.34.72.15** in desktop mode. The patch targets one Steam UI bundle. In PowerShell, adjust the Steam directory if needed and run

    $steam = 'C:\Program Files (x86)\Steam'
    $env:STEAMUI = Join-Path $steam 'steamui'
    Get-FileHash (Join-Path $env:STEAMUI 'chunk~5ad53110ba.js')

Expected SHA-256 is `3478474B3BEA5268FA431B36C25E0413620F718A33A7A20BF860484FA3DCF737`. If the file is missing or the hash differs, review the [adapter notes in Italian](RICERCA.md) before installing. The local test checks the full hash. At runtime, the patch checks the filename and code structure.

### Build from source

From the repository root, use Node.js 25 and npm in the same PowerShell session.

    npm ci
    npm run lsp
    npx tsc --noEmit
    npm test
    npm run build
    npx starlight inspect org.overlaychat.poc.star

Without `STEAMUI`, the local Steam bundle test is skipped. React packages provide test support and types. Starlight connects the frontend to Steam. The upstream template uses Bun, while this build was verified with npm and `package-lock.json`. The Starlight npm package is 1.1.7 and reports 1.1.6 in its internal metadata.

### Install and remove

1. Install Millennium if needed and exit Steam completely. Copy the compiled plugin from the repository root.

       Copy-Item .\org.overlaychat.poc.star -Destination (Join-Path $steam 'millennium\plugins\org.overlaychat.poc.star') -ErrorAction Stop

2. Start Steam, enable **Overlay Chat for ChatGPT** in Millennium’s plugin settings, then restart Steam completely to apply the patch. This is an unsigned debug build. If Millennium rejects it, record the error and stop.
3. To uninstall, sign out of ChatGPT first if desired. Disable the plugin, exit Steam, remove only `org.overlaychat.poc.star` from the plugins folder, and restart Steam. Removing the plugin leaves the web session and window preferences intact.

### Manual testing

- Launch a game with the overlay enabled. Confirm the desktop client is unchanged and the overlay shows one ChatGPT button. Open two tabs in Steam’s regular browser, then open ChatGPT. Both tabs should remain in place.
- Check keyboard focus, closing with **X**, reopening, moving, and resizing. Test pinning and opacity with harmless content. Close the overlay and check that the game regains focus and the pinned window stays visible. Unpin before entering personal information.
- Restart the game and reopen the window manually. Check position and size, then repeat at another resolution.
- Verify the official site before signing in. Stop if you cannot verify the destination, see a security warning, or encounter a required popup that is blocked. Test history and session persistence after restart. Try pasting text, then a non-sensitive image, and check the file picker. Selecting a file may start an upload immediately.
- Compare frame times, memory, and GPU usage in the same scene with the plugin disabled, enabled, open, and pinned. Performance has not yet been measured.

### Troubleshooting

Search `Steam/millennium/logs` and the SharedJSContext console, if available, for `org.overlaychat.poc`, `no_match`, and `[OverlayChat]`. The message `frontend loaded` confirms initialization only. If the button is missing, check the bundle hash and patch before checking module loading and toolbar rendering. For a blank window, check Steam’s embedded browser, connectivity, and sign-in flow. Disable other plugins temporarily to isolate conflicts.

When reporting a bug, include the build, steps to reproduce, observed behavior, and a redacted error message. Omit cookies, tokens, dumps, authentication URLs, and conversations.

### License and credits

Independent project under the [MIT license](LICENSE). No affiliation with Valve or OpenAI. The SVG logo comes from [Lobe Icons](https://github.com/lobehub/lobe-icons/blob/master/packages/static-svg/icons/openai.svg) under its [MIT license](ICON-LICENSE.txt).

---

## Italiano

**[Scarica v0.1.1 per Windows (.star)](https://github.com/Dan318/steam-ai-overlay/releases/download/v0.1.1/org.overlaychat.poc.star)** · [Note di rilascio](https://github.com/Dan318/steam-ai-overlay/releases/tag/v0.1.1)

Con Millennium installato, chiudi completamente Steam. Copia il file scaricato in `Steam\millennium\plugins\`, avvia Steam, attiva **Overlay Chat for ChatGPT** in Millennium e riavvia Steam. Il file è già pronto per l’uso. Questa build sperimentale senza firma è destinata a Steam 11.34.72.15.

**Overlay Chat for ChatGPT v0.1.1**

PoC indipendente per Windows, overlay desktop di Steam e Millennium 3.8.0. Licenza MIT. Nessuna affiliazione con Valve o OpenAI.

**Stato sperimentale.** La versione 0.1.0 è stata provata in White Knuckle con apertura, ridimensionamento e riapertura. La 0.1.1 introduce il pulsante quadrato con logo SVG di [Lobe Icons](https://github.com/lobehub/lobe-icons/blob/master/packages/static-svg/icons/openai.svg) sotto licenza MIT (ICON-LICENSE.txt). Icona verificata nei test e confermata in gioco. Il pulsante è previsto fra i comandi della barra e Impostazioni. Il primo clic monta il browser sulla pagina iniziale di ChatGPT. Un secondo clic lo smonta. Il sito potrebbe rifiutare il browser incorporato. Non fare affidamento sul salvataggio delle bozze.

### Uso rapido

Con il plugin abilitato, premi Shift+Tab in gioco e seleziona il logo di ChatGPT fra i comandi della barra, prima di Impostazioni. La finestra usa il browser integrato di Steam. Il plugin non richiede chiavi API e non legge credenziali, cookie o conversazioni. La sessione web può essere condivisa con il browser Steam. Il pin può rendere visibili contenuti personali durante il gioco.

### Prima della prova

Il PoC è vincolato a steamui/chunk~5ad53110ba.js di Steam per Windows (steam.exe 11.34.72.15). Per controllare la build senza installare nulla, in PowerShell esegui

    $steam = 'C:\Program Files (x86)\Steam'
    $env:STEAMUI = Join-Path $steam 'steamui'
    Get-FileHash (Join-Path $env:STEAMUI 'chunk~5ad53110ba.js')

SHA-256 atteso 3478474B3BEA5268FA431B36C25E0413620F718A33A7A20BF860484FA3DCF737. Se manca o differisce, fermati e aggiorna l'adattatore seguendo RICERCA.md. Il controllo completo dell'hash avviene nel test, a runtime si controllano nome del file e struttura del codice.

### Compilazione riproducibile dai sorgenti

Dalla radice estratta, con Node.js 25 e npm, mantenendo STEAMUI impostata nella stessa sessione

    npm ci
    npm run lsp
    npx tsc --noEmit
    npm test
    npm run build
    npx starlight inspect org.overlaychat.poc.star

Senza STEAMUI il test sul client viene saltato. Le dipendenze React servono ai test e ai tipi. Starlight collega il frontend a Steam. Il template preferisce Bun. Per questa versione la build è stata verificata con npm e package-lock.json. Il pacchetto npm Starlight è 1.1.7, il campo interno starlight_version indica 1.1.6.

### Installazione manuale e rimozione

1. Chiudi completamente Steam. Usa Millennium già installato. Copia il file .star compilato dalla cartella del progetto con

       Copy-Item .\org.overlaychat.poc.star -Destination (Join-Path $steam 'millennium\plugins\org.overlaychat.poc.star') -ErrorAction Stop

2. Avvia Steam e abilita Overlay Chat for ChatGPT nelle impostazioni plugin di Millennium. Riavvia Steam completamente per riprocessare il JS. Il pacchetto locale è debug e senza firma. Se viene rifiutato, registra il messaggio e interrompi la prova.
3. Per rimuoverlo disabilitalo, esci da Steam, elimina soltanto org.overlaychat.poc.star dalla cartella dei plugin e riavvia. Questo non cancella la sessione web di Steam né le preferenze delle finestre. Se serve, esci da ChatGPT dal sito prima di rimuovere il plugin.

### Collaudo manuale in ordine

- Usa un gioco di prova con overlay attivo. Controlla che il desktop sia invariato. Apri Shift+Tab e verifica un solo pulsante ChatGPT. Apri prima il browser standard con due schede, poi ChatGPT. Devono restare due schede e una finestra separata.
- Senza login verifica caricamento, focus, tastiera, chiusura con X e riapertura. Sposta e ridimensiona. Prova il pin e l'opacità con contenuti innocui, chiudi l'overlay e riaprilo. Verifica che il gioco riprenda il focus e che la finestra rimanga visibile quando fissata. Togli il pin prima di inserire dati personali.
- Riavvia il gioco e confronta dimensioni e posizione. Ripeti cambiando risoluzione. La riapertura automatica non è prevista.
- Verifica la destinazione ufficiale prima del login. Se non puoi verificarla, se compare un errore di sicurezza o se serve un popup bloccato, interrompi la prova. Prova una sessione di test, cronologia e persistenza al riavvio. Verifica Ctrl+V con testo, poi una piccola immagine senza dati personali e il selettore file. L'allegato può iniziare il caricamento sul sito già alla selezione.
- Confronta frame time, RAM e GPU nella stessa scena con plugin disattivato, caricato, finestra aperta e fissata. Nessuna misura è ancora disponibile.

### Debug

Controlla i log in Steam/millennium/logs e la console SharedJSContext se disponibile. Cerca org.overlaychat.poc, no_match e [OverlayChat]. Frontend loaded conferma solo l'inizializzazione. Se la barra è assente controlla prima hash e patch, poi il caricamento del modulo e il rendering della toolbar. Una pagina vuota con finestra visibile richiede invece una verifica del CEF, della rete e dei flussi di accesso. Ripeti con gli altri plugin disattivati per isolare conflitti. Per i bug riporta build, fase, comportamento e messaggio redatto. Non condividere cookie, token, dump, URL di autenticazione o chat.

Vedi [ricerca e limiti](RICERCA.md).
