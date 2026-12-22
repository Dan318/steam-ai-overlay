# steam-ai-overlay

Overlay Chat for ChatGPT v0.1.1

PoC indipendente per Windows, overlay desktop di Steam e Millennium 3.8.0. Licenza MIT. Nessuna affiliazione con Valve o OpenAI.

**Stato sperimentale.** La versione 0.1.0 è stata provata in White Knuckle con apertura, ridimensionamento e riapertura. La 0.1.1 introduce il pulsante quadrato con logo SVG di [Lobe Icons](https://github.com/lobehub/lobe-icons/blob/master/packages/static-svg/icons/openai.svg) sotto licenza MIT (ICON-LICENSE.txt). Icona verificata nei test e confermata in gioco. Il pulsante è previsto fra i comandi della barra e Impostazioni. Il primo clic monta il browser sulla pagina iniziale di ChatGPT. Un secondo clic lo smonta. Il sito potrebbe rifiutare il browser incorporato. Non fare affidamento sul salvataggio delle bozze.

## Uso rapido

Con il plugin abilitato, premi Shift+Tab in gioco e seleziona il logo di ChatGPT fra i comandi della barra, prima di Impostazioni. La finestra usa il browser integrato di Steam. Il plugin non richiede chiavi API e non legge credenziali, cookie o conversazioni. La sessione web può essere condivisa con il browser Steam. Il pin può rendere visibili contenuti personali durante il gioco.

## Prima della prova

Il PoC è vincolato a steamui/chunk~5ad53110ba.js di Steam per Windows (steam.exe 11.34.72.15). Per controllare la build senza installare nulla, in PowerShell esegui

    $steam = 'C:\Program Files (x86)\Steam'
    $env:STEAMUI = Join-Path $steam 'steamui'
    Get-FileHash (Join-Path $env:STEAMUI 'chunk~5ad53110ba.js')

SHA-256 atteso 3478474B3BEA5268FA431B36C25E0413620F718A33A7A20BF860484FA3DCF737. Se manca o differisce, fermati e aggiorna l'adattatore seguendo RICERCA.md. Il controllo completo dell'hash avviene nel test, a runtime si controllano nome del file e struttura del codice.

## Compilazione riproducibile dai sorgenti

Dalla radice estratta, con Node.js 25 e npm, mantenendo STEAMUI impostata nella stessa sessione

    npm ci
    npm run lsp
    npx tsc --noEmit
    npm test
    npm run build
    npx starlight inspect org.overlaychat.poc.star

Senza STEAMUI il test sul client viene saltato. Le dipendenze React servono ai test e ai tipi. Starlight collega il frontend a Steam. Il template preferisce Bun. Per questa versione la build è stata verificata con npm e package-lock.json. Il pacchetto npm Starlight è 1.1.7, il campo interno starlight_version indica 1.1.6.

## Installazione manuale e rimozione

1. Chiudi completamente Steam. Usa Millennium già installato. Copia il file .star compilato dalla cartella del progetto con

       Copy-Item .\org.overlaychat.poc.star -Destination (Join-Path $steam 'millennium\plugins\org.overlaychat.poc.star') -ErrorAction Stop

2. Avvia Steam e abilita Overlay Chat for ChatGPT nelle impostazioni plugin di Millennium. Riavvia Steam completamente per riprocessare il JS. Il pacchetto locale è debug e senza firma. Se viene rifiutato, registra il messaggio e interrompi la prova.
3. Per rimuoverlo disabilitalo, esci da Steam, elimina soltanto org.overlaychat.poc.star dalla cartella dei plugin e riavvia. Questo non cancella la sessione web di Steam né le preferenze delle finestre. Se serve, esci da ChatGPT dal sito prima di rimuovere il plugin.

## Collaudo manuale in ordine

- Usa un gioco di prova con overlay attivo. Controlla che il desktop sia invariato. Apri Shift+Tab e verifica un solo pulsante ChatGPT. Apri prima il browser standard con due schede, poi ChatGPT. Devono restare due schede e una finestra separata.
- Senza login verifica caricamento, focus, tastiera, chiusura con X e riapertura. Sposta e ridimensiona. Prova il pin e l'opacità con contenuti innocui, chiudi l'overlay e riaprilo. Verifica che il gioco riprenda il focus e che la finestra rimanga visibile quando fissata. Togli il pin prima di inserire dati personali.
- Riavvia il gioco e confronta dimensioni e posizione. Ripeti cambiando risoluzione. La riapertura automatica non è prevista.
- Verifica la destinazione ufficiale prima del login. Se non puoi verificarla, se compare un errore di sicurezza o se serve un popup bloccato, interrompi la prova. Prova una sessione di test, cronologia e persistenza al riavvio. Verifica Ctrl+V con testo, poi una piccola immagine senza dati personali e il selettore file. L'allegato può iniziare il caricamento sul sito già alla selezione.
- Confronta frame time, RAM e GPU nella stessa scena con plugin disattivato, caricato, finestra aperta e fissata. Nessuna misura è ancora disponibile.

## Debug

Controlla i log in Steam/millennium/logs e la console SharedJSContext se disponibile. Cerca org.overlaychat.poc, no_match e [OverlayChat]. Frontend loaded conferma solo l'inizializzazione. Se la barra è assente controlla prima hash e patch, poi il caricamento del modulo e il rendering della toolbar. Una pagina vuota con finestra visibile richiede invece una verifica del CEF, della rete e dei flussi di accesso. Ripeti con gli altri plugin disattivati per isolare conflitti. Per i bug riporta build, fase, comportamento e messaggio redatto. Non condividere cookie, token, dump, URL di autenticazione o chat.

Vedi [ricerca e limiti](RICERCA.md).


