// Inside the parts of the computer: the RAM, the disk, the screen, the keyboard. Each drawing takes from the
// step what passes through that part, and shows its way.
import {LOCALE,both,it} from '../../i18n.mjs';
import {s,colour,line,plane,prism,round} from '../draw.mjs';
import {Sketch} from '../lens/sketch.mjs';
import {FIELDS} from './dram.mjs';
import {dots} from './font.mjs';

const TINT={riga:'Legge',banco:'Chiama',colonna:'Crea',canale:'Assegna',byte:'Stampa'},SHORT=both({colonna:'col.'},{riga:'row',banco:'bank',colonna:'col.',canale:'channel'});
const cell=(x,y,width,height,name='')=>s('rect',{x:round(x),y:round(y),width,height,class:'cell '+name});

// ---- The RAM: from the address to the row, from the row to the column.
export class RamDrawing extends Sketch{
  constructor(){super('inside');this.pace=6500;}
  // view: {place, row, tag, small, live}. live: the step itself reads or writes this block.
  show(view,said){this.set(view,said);}
  draw(){
    const {place,row,small,live}=this.view,at=(from,node,phase)=>live&&this.lights.push([from,node,'lit',colour(phase)]);this.size(400,396);
    // The address, divided in its fields.
    let x=4;for(const [name,,bits] of FIELDS){
      const w={riga:102,banco:70,colonna:70,canale:70,byte:62}[name],group=this.sheet([x,18,w,42],SHORT[name]??name);group.append(s('text',{x:x+11,y:52,class:'row-text'},place[name].toLocaleString(LOCALE)));
      group.classList.add('field',colour(TINT[name]));this.label(x+w/2,13,it`${bits} bit`,{'text-anchor':'middle',class:'road-note tiny'});if(name!=='byte')at({canale:.04,banco:.16,riga:.28,colonna:.52}[name],group.firstChild,TINT[name]);x+=w+5;
    }
    // The module, or the chip beside the processor.
    const ground=small?plane(84,82,.62):plane(140,102,.62),half=place.canale%2,board=s('g',{class:'solid module'},...(small?prism(ground,0,0,0,130,130,14):prism(ground,30,0,0,8,250,60)));this.svg.append(board);
    if(!small)for(let k=0;k<8;k++){const y0=8+k*30+(k>3?4:0),chip=s('path',{class:'chip',d:line([[38,y0,10],[38,y0+22,10],[38,y0+22,46],[38,y0,46]].map(p=>ground(...p)))+'Z'});board.append(chip);if((k>3)===Boolean(half))at(.08,chip,'Assegna');}
    else at(.08,board,'Assegna');
    this.label(4,202,small?it`canale ${place.canale}`:it`canale ${place.canale}, modulo ${place.canale>1?2:1}`);
    // The banks of the chosen channel.
    const bx=196,by=92;this.label(bx,by-9,it`32 banchi, numero ${place.banco}`);
    for(let k=0;k<32;k++){const node=cell(bx+(k%8)*24,by+Math.floor(k/8)*22,20,18);this.svg.append(node);if(k===place.banco)at(.18,node,'Chiama');}
    const cx=bx+(place.banco%8)*24+10,cy=by+Math.floor(place.banco/8)*22+18;this.lane([cx,cy],[cx,194],[300,194],[300,212]);
    // The bank: rows of cells, and the amplifiers that hold one.
    const gx=130,gw=262,top=212,rows=9,mid=4,open=row==='aperta';this.svg.append(s('rect',{x:gx-6,y:top-4,width:gw+12,height:rows*10+7,class:'frame'}));
    for(let k=0;k<rows;k++){const node=cell(gx,top+k*10,gw,7,'thin');this.svg.append(node);if(k===mid&&!open)at(.3,node,'Legge');}
    this.label(gx-14,top+mid*10+7,both('riga ','row ')+place.riga.toLocaleString(LOCALE),{'text-anchor':'end'});
    const ay=top+rows*10+16,held=s('g',{});this.svg.append(held);const columns=32,step=gw/columns,chosen=Math.floor(place.colonna/2);
    for(let k=0;k<columns;k++){const node=cell(gx+k*step,ay,round(step-1.4),17);held.append(node);at(open?.1:.46,node,k===chosen&&!open?'Legge':'Legge');if(k===chosen)this.lights.push([.58,node,'chosen']);}
    this.label(gx-14,ay+13,it`amplificatori`,{'text-anchor':'end'});
    if(!open&&live)this.send([[gx+gw/2,top+mid*10+3],[gx+gw/2,ay+8]],'Legge',[.32,.46],it`4096 byte`);
    const out=gx+(chosen+.5)*step;this.lane([out,ay+17],[out,ay+46],[48,ay+46]);
    const cpu=this.cube(26,ay+36,20);this.label(56,ay+66,it`al processore`);
    if(live){this.send([[out,ay+17],[out,ay+46],[48,ay+46]],'Crea',[.62,.92],it`64 byte`);at(.92,cpu,'Assegna');}
  }
}

// ---- The disk: a queue of commands, a controller, memory that stays written without current.
export class DiskDrawing extends Sketch{
  constructor(){super('inside');this.pace=8000;}
  // view: {asks: 'leggi' | 'scrivi' | '', name, small, seed}
  show(view,said){this.set(view,said);}
  draw(){
    const {asks,name,small,seed}=this.view,at=(from,node,phase)=>asks&&this.lights.push([from,node,'lit',colour(phase)]),writing=asks==='scrivi';this.size(400,340);
    const ram=[4,18,142,84],queue=[4,142,142,46],control=[196,18,198,64];
    const memory=this.sheet(ram,'RAM'),pages=Array.from({length:12},(_,k)=>{const node=cell(15+(k%6)*20.5,46+Math.floor(k/6)*24,16,18);memory.append(node);return node;}),page=pages[2+seed%4];this.label(4,118,it`copia tenuta dal kernel`);
    const list=this.sheet(queue,it`Coda dei comandi`);this.write(list,queue,asks?`${both(asks,{scrivi:'write',leggi:'read'}[asks])} ${name}`:it`vuota`);
    const head=this.sheet(control,small?it`Controllore nella scheda`:it`Controllore del disco`);head.append(s('text',{x:207,y:58,class:'road-note'},it`tabella: dove sta`),s('text',{x:207,y:73,class:'road-note'},it`ogni blocco`));
    this.lane([146,165],[172,165],[172,50],[196,50]);this.lane([146,34],[196,34]);
    // The chips, each with its blocks of pages.
    const chips=small?1:4,wide=small?198:44,gap=(198-wide*chips)/Math.max(1,chips-1),chip=seed%chips,columns=small?14:3,rows=10,slot=(seed*7)%(columns*rows);let target=null,centre=0;
    for(let c=0;c<chips;c++){
      const x=196+c*(wide+(chips>1?gap:0)),frame=s('rect',{x,y:118,width:wide,height:168,class:'frame'});this.svg.append(frame);this.lane([x+wide/2,82],[x+wide/2,118]);
      for(let k=0;k<columns*rows;k++){const cellAt=cell(x+5+(k%columns)*((wide-8)/columns),125+Math.floor(k/columns)*15.6,round((wide-8)/columns-2),12.6,(k*7+c*5+seed)%5<2?'full':'');this.svg.append(cellAt);if(c===chip&&k===slot){target=cellAt;centre=x+wide/2;}}
    }
    this.label(196,306,small?it`un chip di memoria flash`:it`chip di memoria flash`);this.label(196,322,it`una pagina: 16 KiB`,{class:'road-note tiny'});
    if(!asks)return;
    const route=[[172,165],[172,50],[196,50]];
    if(writing){
      at(0,page,'Assegna');at(.2,list.firstChild,'Chiama');this.send([[146,165],...route],'Chiama',[.2,.36],it`scrivi`,'address');at(.36,head.firstChild,'Chiama');
      this.send([[146,34],[196,34]],'Crea',[.42,.58],it`4096 byte`);this.send([[centre,82],[centre,190]],'Crea',[.64,.88],'',undefined,true);at(.88,target,'Crea');
    }else{
      at(0,list.firstChild,'Chiama');this.send([[146,165],...route],'Chiama',[.04,.2],it`leggi`,'address');at(.2,head.firstChild,'Chiama');
      this.send([[centre,82],[centre,190]],'Legge',[.24,.38],'','address',true);at(.4,target,'Legge');this.send([[centre,190],[centre,82]],'Crea',[.5,.64]);
      this.send([[196,34],[146,34]],'Crea',[.66,.84],'DMA');at(.84,page,'Crea');this.send([[196,50],[172,50],[172,165],[146,165]],'Errore',[.86,.97],it`fatto`,'address');
    }
  }
}

// ---- The screen: the picture is a table of numbers in the memory, read from the top sixty times a second.
const DOT=5.6,COLUMNS=11;
export class ScreenDrawing extends Sketch{
  constructor(){super('inside');this.pace=5500;}
  // view: {rows: [text above, text of the step], fresh: the second row is new, small: the graphics use the RAM}
  show(view,said){this.set(view,said);}
  draw(){
    const {rows,fresh,small}=this.view;this.size(400,322);this.beam=null;
    const x0=12,y0=26,w=376,h=118;this.svg.append(s('rect',{x:x0-6,y:y0-8,width:w+12,height:h+16,class:'frame glass'}));this.label(6,12,it`un angolo dello schermo, punto per punto`);
    this.lines=[];
    rows.forEach((text,r)=>{
      const found=Array(8).fill('');[...text].slice(0,COLUMNS).forEach((char,k)=>{for(const [x,y] of dots(char))found[y]+=`M${round(x0+(k*6+x)*DOT)} ${round(y0+(r*9+1+y)*DOT)}h4.6v4.6h-4.6z`;});
      found.forEach((d,y)=>{if(!d)return;const node=s('path',{class:'dots'+(r&&fresh?' fresh':''),d});this.svg.append(node);if(r&&fresh)this.lines.push([.42+.4*(r*9+1+y)/21,node]);});
    });
    this.beam=s('path',{class:'beam',d:`M${x0-4} 0H${x0+w+4}`});this.air.moving.append(this.beam);this.span=[y0,h];
    // One dot seen from near: three small lights, three numbers.
    const char=[...rows[1]||rows[0]||' '][0],on=dots(char)[0]??[0,0],px=x0+on[0]*DOT+2,py=y0+((rows[1]?9:0)+1+on[1])*DOT+4;
    this.lane([px,py],[px,176],[60,176],[60,192]);
    const point=[[242,it`rosso`,'red'],[182,it`verde`,'green'],[72,it`blu`,'blue']];
    point.forEach(([value,name,id],k)=>{const x=16+k*32;this.svg.append(s('rect',{x,y:192,width:28,height:62,class:'frame'}),s('rect',{x:x+3,y:195+56*(1-value/255),width:22,height:56*value/255,class:'light-'+id}));this.label(x+14,268,String(value),{'text-anchor':'middle'});this.label(x+14,282,name,{'text-anchor':'middle',class:'road-note tiny'});});
    // The memory of the picture, in the order of the dots.
    this.label(140,186,small?it`l’immagine nella RAM, per punti`:it`l’immagine nella memoria video`);
    const first=dots(char),lit=x=>first.some(([a,b])=>a===x&&b===on[1]);
    for(let k=0;k<4;k++){const x=140+k*65,bytes=lit(k)?['F2','B6','48']:['0A','12','14'],group=s('g',{class:'road-part'},s('rect',{x,y:196,width:59,height:26,class:'cell'+(lit(k)?' full':'')}),s('text',{x:x+29.5,y:213,'text-anchor':'middle',class:'road-note tiny'},bytes.join(' ')));this.svg.append(group);if(lit(k)&&fresh)this.lights.push([.3,group.firstChild,'lit',colour('Crea')]);}
    const card=this.cube(169,240,22);this.label(200,258,it`scritta dalla grafica`);this.lane([169,240],[169,222]);if(fresh){this.lights.push([.02,card,'lit',colour('Crea')]);this.send([[169,240],[169,222]],'Crea',[.08,.3]);}
    this.label(140,296,it`1920 × 1080 punti, 60 volte al`);this.label(140,311,it`secondo: 373 milioni di byte`);
  }
  move(time){
    super.move(time);const [y0,h]=this.span,still=this.time===null,along=Math.max(0,Math.min(1,(time-.42)/.4));
    for(const [from,node] of this.lines)node.toggleAttribute('hidden',time<from);
    this.beam.setAttribute('transform',`translate(0 ${round(y0+along*h)})`);this.beam.toggleAttribute('hidden',still||!along||along===1);
  }
}

// ---- The keyboard: a grid of wires. A key joins a row and a column.
const KEYS=['1234567890','qwertyuiop','asdfghjkl⏎','zxcvbnm,.␣'];
// The number of the key in the packet of a USB keyboard, that does not depend on what is printed on it.
export const usage=char=>{const c=char.toLowerCase();return /[a-z]/.test(c)?c.charCodeAt(0)-93:/[1-9]/.test(c)?c.charCodeAt(0)-19:{0:39,'⏎':40,'\n':40,'␣':44,' ':44,',':54,'.':55}[c]??null;};
export class KeyDrawing extends Sketch{
  constructor(){super('inside');this.pace=5000;}
  // view: {typed: text, or '' when nobody writes}
  show(view,said){this.set({...view,keys:[...[...view.typed].slice(0,3),...(view.typed?['⏎']:[])]},said);}
  get parts(){return Math.max(1,this.view?.keys.length??1);}
  draw(){
    const {keys}=this.view,char=keys[this.index]??'',wanted=char===' '?'␣':char.toLowerCase(),row=KEYS.findIndex(text=>wanted&&text.includes(wanted)),column=row<0?-1:KEYS[row].indexOf(wanted),busy=Boolean(char);this.size(400,322);
    this.label(4,12,it`la griglia dei tasti, letta mille volte al secondo`);
    const x=k=>30+k*30,y=r=>34+r*30;
    for(let r=0;r<4;r++){const wire=s('path',{class:'wire',d:`M12 ${y(r)+11}H336`});this.svg.append(wire);if(r===row)this.lights.push([.08,wire,'lit',colour('Legge')]);}
    for(let k=0;k<10;k++){const wire=s('path',{class:'wire',d:`M${x(k)+11} 24V158`});this.svg.append(wire);if(k===column)this.lights.push([.16,wire,'lit',colour('Chiama')]);}
    KEYS.forEach((text,r)=>[...text].forEach((name,k)=>{const group=s('g',{class:'road-part'},cell(x(k),y(r),23,23),s('text',{x:x(k)+11.5,y:y(r)+16,'text-anchor':'middle',class:'road-note'},name));this.svg.append(group);if(r===row&&k===column)this.lights.push([0,group.firstChild,'lit',colour('Stampa')]);}));
    const code=char?usage(char):null,said=code===null?'codice':it`codice `+code,boxes=[[4,186,186,46],[208,186,186,46],[208,262,186,46],[4,262,186,46]],[hand,usb,kernel,ram]=[this.sheet(boxes[0],it`Dentro la tastiera`),this.sheet(boxes[1],it`Controllore USB`),this.sheet(boxes[2],'Kernel'),this.sheet(boxes[3],busy&&char!=='⏎'?it`Riga tenuta dal kernel`:it`Memoria del programma`)];
    this.lane([350,45],[372,45],[372,170],[97,170],[97,186]);this.lane([190,209],[208,209]);this.lane([301,232],[301,262]);this.lane([208,285],[190,285]);
    this.write(hand,boxes[0],busy?[[0,''],[.24,row<0?it`riga e colonna`:it`riga ${row+1}, colonna ${column+1}`]]:it`nessun tasto premuto`);
    this.write(usb,boxes[1],busy?[[0,''],[.46,said]]:it`chiede: novità?`);this.write(kernel,boxes[2],busy?[[0,''],[.68,char==='⏎'?it`riga completa`:`${said} → ${char}`]]:it`aspetta`);
    const before=keys.slice(0,this.index).join(''),shown=text=>text.replaceAll('⏎','↵');this.write(ram,boxes[3],busy?[[0,shown(before)],[.95,shown(before+char)]]:'');
    if(!busy)return;const at=(from,node,phase)=>this.lights.push([from,node.firstChild,'lit',colour(phase)]);at(.24,hand,'Legge');at(.46,usb,'Chiama');at(.66,kernel,'Errore');at(.95,ram,'Assegna');
    this.send([[190,209],[208,209]],'Stampa',[.3,.45],said,'value',true);this.send([[301,232],[301,262]],'Errore',[.52,.66],it`interruzione`,'address',false);this.send([[208,285],[190,285]],'Assegna',[.76,.94]);
  }
}
