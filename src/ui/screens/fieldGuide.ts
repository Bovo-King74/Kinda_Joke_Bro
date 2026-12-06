import { quests } from "../../domain/content";

export function fieldGuide() {
  const relics = quests.map(q => `<img src="/assets/horcrox/${q.asset}/icon_128.png" alt="">`).join("");
  return `<article class="field-guide">
    <header><div class="guide-relics" aria-hidden="true">${relics}</div>
      <h3>Come si apre il portone?</h3>
      <p>Recupera i tre HorcRox nascosti nella Oikia. Ognuno custodisce una parola. Ti serviranno tutte e tre per aprire la serratura e affrontare la Gara di Pulizie.</p></header>
    <ol>
      <li><strong>Parti dall’Ingresso.</strong> Apri <b>Esplora</b> e scegli «Esamina il poster». Il personaggio raggiunge il poster da solo. Leggilo per scoprire che cosa cerca la serratura.</li>
      <li><strong>Scegli una pista.</strong> Cerca il chiodo sulle Scale, leggi la lavagnetta in Salotto oppure parla con Ori in Cucina. Puoi cambiare pista quando vuoi. La <b>Mappa (M)</b> ti aiuta a raggiungere le stanze.</li>
      <li><strong>Raccogli e decifra.</strong> Conserva gli oggetti nello <b>Zaino (I)</b>. I tre HorcRox hanno una cintura separata. Quando ne trovi uno, esaminalo per ricavare la parola. Il <b>Diario (R)</b> tiene traccia dei prossimi passi.</li>
    </ol>
    <details><summary>Movimento, interazioni e pausa</summary><p>Cammina con WASD, con le frecce o con i pulsanti direzionali sul telefono. Vicino a una persona, un oggetto o una porta, premi E, Spazio o Interagisci. Puoi anche fare clic sul bersaglio o sceglierlo da Esplora.</p><p>Usa Tab e Invio nei menu. Esc chiude il pannello aperto o mette in pausa. In pausa puoi salvare, regolare il volume e scegliere le assistenze. Il tempo della storia si ferma mentre leggi.</p></details>
  </article>`;
}
