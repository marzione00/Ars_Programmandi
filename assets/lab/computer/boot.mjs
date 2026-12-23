// From the button to the program, a leg at a time, over the same board as the steps of the program. A desktop
// computer and one with a single board do it in the same order, with different parts.
const START={python:['python3 programma.py','Il file che si apre è l’interprete: sarà lui a leggere il tuo script, una riga alla volta.'],r:['Rscript script.R','Il file che si apre è l’interprete: sarà lui a leggere il tuo script, una riga alla volta.'],java:['java Main','Il file che si apre è la macchina virtuale: sarà lei a leggere il bytecode del tuo programma.'],cpp:['./programma','Il file contiene già istruzioni del processore: il nucleo comincia a eseguire le tue.'],processore:['./programma','Il file contiene già istruzioni del processore: il nucleo comincia a eseguire le tue.']};
const on=[[0,'psu','Valuta'],[0,'vrm','Valuta']];

export function boot(small,language){
  const [command,why]=START[language]??START.processore,shell=['$ '+command],legs=[
    {title:'Le tensioni',time:'meno di un secondo',frame:'corrente',opens:'corrente',screen:[[0,[]]],
      words:small?'L’alimentatore fornisce 5 volt. Sulla scheda un regolatore ne ricava altre tensioni, più basse, e le accende in un ordine preciso: prima i nuclei, poi la memoria, poi i connettori. Soltanto quando sono tutte stabili il processore viene liberato.':'Il pulsante chiede all’alimentatore di partire. I 12 volt arrivano ai regolatori, che li abbassano a poco più di uno per i nuclei. Quando le tensioni sono stabili un segnale libera il processore, che fino a quel momento era tenuto fermo.',
      lights:[[0,'psu','Valuta'],[.45,'c-power','Valuta'],[.5,'vrm','Valuta'],[.72,'c-vrm','Valuta'],[.94,'core','Valuta']],moves:[[.05,.48,'mains','Valuta',small?'5 V':'12 V'],[.62,.92,'vrmCpu','Valuta',small?'0,9 V':'1,1 V']]},
    {title:'La prima istruzione',time:'millesimi di secondo',frame:'firmware',opens:'nucleo',
      words:small?'La RAM è vuota. La prima istruzione viene da una memoria permanente dentro il processore, scritta in fabbrica: il suo compito è leggere il programma di avvio da un piccolo chip della scheda.':'La RAM è vuota e nemmeno utilizzabile. Il processore preleva la prima istruzione a un indirizzo stabilito da chi lo ha progettato: lì risponde il chip del firmware, un programma scritto da chi ha costruito la scheda.',
      lights:[...on,[0,'flash','Legge'],[.12,'c-spi','Legge'],[.78,'core','Chiama']],moves:[[.1,.76,'flashCpu','Legge','firmware']]},
    {title:'La memoria',time:'da pochi decimi a qualche secondo',frame:'memoria',opens:'ram',
      words:'Il firmware interroga la RAM, misura i ritardi di ogni collegamento e regola il controllore di memoria finché le letture restituiscono ciò che è stato scritto. Da questo momento c’è una memoria di lavoro.',
      lights:[...on,[0,'core','Chiama'],[.1,'mc','Chiama'],[.2,'c-ram','Crea'],[.42,'ram','Crea']],moves:[[.08,.4,'mcRam','Chiama','prova','address'],[.55,.88,'ramMc','Assegna','risposta']]},
    {title:'I dispositivi',time:'qualche secondo',frame:'schermo',opens:'schermo',screen:[[.9,['avvio…']]],
      words:small?'I componenti di questa scheda non si presentano da soli: un elenco, scritto da chi l’ha costruita, dice quali sono e a quale indirizzo rispondono. Il programma di avvio accende lo schermo e la scheda di memoria.':'Il firmware percorre i collegamenti PCI Express e USB e chiede a chi risponde che cosa sia: scheda grafica, disco, tastiera. Poi accende lo schermo e sceglie il disco da cui partire.',
      lights:[...on,[0,'core','Chiama'],[.2,small?'c-hdmi':'c-pcie','Chiama'],[.4,'gpu','Crea'],[.5,'chipset','Chiama'],[.9,'monitor','Stampa']],moves:[[.05,.38,'cpuGpu','Chiama','chi sei?','address'],[.55,.88,'gpuMon','Stampa','immagine']]},
    {title:'Il kernel entra in memoria',time:'un secondo circa',frame:'disco',opens:'disco',
      words:small?'Il programma di avvio copia il kernel dalla scheda microSD alla RAM, insieme all’elenco dei componenti, e salta alla sua prima istruzione.':'Il firmware copia dal disco un piccolo programma di avvio, che a sua volta copia il kernel nella RAM e gli cede il controllo. Con l’avvio protetto ogni passaggio controlla prima la firma del successivo.',
      lights:[...on,[0,'core','Chiama'],[.1,'c-ssd','Chiama'],[.22,'ssd','Legge'],[.72,'ram','Crea']],moves:[[.04,.2,'cpuDisk','Chiama','leggi','address'],[.32,.72,'diskRam','Crea','kernel'],[.78,.95,'ramL3','Assegna','istruzioni']]},
    {title:'Il kernel si prepara',time:'qualche secondo',frame:'tastiera',opens:'sistema',screen:[[.92,['$']]],
      words:'Il kernel compila le tabelle delle pagine e quella delle interruzioni, accende gli altri nuclei, carica i driver e avvia il primo processo, da cui discendono tutti gli altri. Alla fine compare qualcosa che aspetta i tuoi comandi.',
      lights:[...on,[0,'core','Chiama'],[.2,'ram','Crea'],[.45,'chipset','Chiama'],[.7,'keyboard','Stampa'],[.92,'monitor','Stampa']],moves:[[.05,.2,'ioRam','Crea','tabelle'],[.28,.45,'cpuUsb','Chiama','driver','address'],[.62,.9,'usbCpu','Stampa','pronta']]},
    {title:'Il tuo programma',time:'millesimi di secondo',frame:'disco',opens:'disco',screen:[[0,shell]],
      words:`Al comando ${command} il kernel crea un processo e porta nella RAM le pagine che servono. ${why}`,
      lights:[...on,[0,'core','Chiama'],[.08,'c-ssd','Chiama'],[.2,'ssd','Legge'],[.6,'ram','Crea'],[.94,'core','Assegna']],moves:[[.03,.18,'cpuDisk','Chiama','leggi','address'],[.28,.6,'diskRam','Crea','istruzioni'],[.7,.86,'ramL3','Legge','istruzioni'],[.88,.95,'l3Core','Assegna']]},
  ];
  return legs;
}
