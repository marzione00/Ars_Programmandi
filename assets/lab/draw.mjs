// What the drawings of the laboratories have in common: solids seen from above in the style of the symbols
// of the site, the colours of the phases, and the packets that carry a value along a path.
const NS='http://www.w3.org/2000/svg';
export const COS=Math.sqrt(3)/2;
export const SLOPE=.5/COS,MONO=.602;
export function s(tag,attributes={},...children){
  const node=document.createElementNS(NS,tag);
  for(const [key,value] of Object.entries(attributes))if(value!==undefined&&value!==null)node.setAttribute(key,value);
  node.append(...children.filter(child=>child!==null&&child!==undefined&&child!==false));return node;
}
export const round=value=>Math.round(value*10)/10,line=points=>points.map(([x,y],i)=>(i?'L':'M')+round(x)+' '+round(y)).join('');
// A plane seen from above: x goes down to the right, y down to the left, z up.
export const plane=(ox,oy,k=1)=>(x,y,z=0)=>[ox+(x-y)*COS*k,oy+((x+y)/2-z)*k];
export const face=(name,points)=>s('path',{class:name,d:line(points)+'Z'});
export const prism=(at,x,y,z,w,d,h)=>[face('side-l',[at(x,y+d,z+h),at(x+w,y+d,z+h),at(x+w,y+d,z),at(x,y+d,z)]),face('side-r',[at(x+w,y,z+h),at(x+w,y+d,z+h),at(x+w,y+d,z),at(x+w,y,z)]),face('top',[at(x,y,z+h),at(x+w,y,z+h),at(x+w,y+d,z+h),at(x,y+d,z+h)])];
export const cut=(text,length)=>text.length>length?text.slice(0,length-1)+'…':text;
// A flat label, where a value must be read: two opposite corners are cut, as in the frames of the site.
export const plate=(x,y,w,h)=>s('path',{class:'plate',d:line([[x,y],[x+w-10,y],[x+w,y+10],[x+w,y+h],[x+10,y+h],[x,y+h-10]])+'Z'});

// Each phase has its colour, in the drawing and in the names above it. Those of the processor give theirs to
// what they resemble in the other languages: a value that is read, computed, created, written.
const OF={
  Fetch:'fetch',Decode:'decode',Execute:'execute',Memory:'memory','Write back':'write',PC:'pc',Errore:'error',
  Legge:'fetch',Valuta:'execute',Chiama:'decode',Ritorna:'decode',Cambia:'decode',Crea:'memory',Libera:'memory',Assegna:'write',Stampa:'pc',
  Ricicla:'decode',Filtra:'memory',Disegna:'pc',
};
export const colour=phase=>'ph-'+OF[phase];
export const COLOURS=[...new Set(Object.values(OF))].map(name=>'ph-'+name);

// A value on its way: the path that lights up behind it, and a cube with its text. at: when it leaves and
// when it arrives, in the time of the scene, from 0 to 1.
export class Packet{
  constructor({points,phase,kind='value',tag='',at,below=false}){
    this.points=points;this.at=at;this.below=below;
    this.lengths=points.slice(1).map((point,i)=>Math.hypot(point[0]-points[i][0],point[1]-points[i][1]));this.total=this.lengths.reduce((sum,n)=>sum+n,0);
    // Of two values on the same way, one has its label below.
    const text=cut(tag,16),y=below?10:-37;this.width=text.length*13*MONO+12;
    this.flow=s('path',{class:`flow ${kind} ${colour(phase)}`,d:line(points),pathLength:100});
    this.node=s('g',{class:`packet ${kind} ${colour(phase)}`},...prism(plane(0,2),-6,-6,0,12,12,12),...(text?[s('rect',{x:-this.width/2,y,width:this.width,height:20}),s('text',{x:0,y:y+14.5,'text-anchor':'middle'},text)]:[]));
  }
  // width: the one of the drawing, which the label does not leave.
  pass(time,width){
    const {points,lengths,total,node,flow,width:label,at:[start,end]}=this,part=Math.min(1,Math.max(0,(time-start)/(end-start))),eased=part<.5?2*part*part:1-2*(1-part)**2;
    let left=eased*total,i=0;while(i<lengths.length-1&&left>lengths[i])left-=lengths[i++];
    const share=lengths[i]?Math.min(1,left/lengths[i]):1,x=points[i][0]+(points[i+1][0]-points[i][0])*share,y=points[i][1]+(points[i+1][1]-points[i][1])*share;
    const shift=Math.max(label/2+2-x,0)+Math.min(width-2-label/2-x,0),drop=y<42&&!this.below?58:0,arrived=time>end+.04&&end<.6;
    node.setAttribute('transform',`translate(${round(x)} ${round(y)})`);node.setAttribute('opacity',time<start||arrived?0:1);flow.classList.toggle('over',arrived);flow.classList.toggle('waiting',time<=start);
    for(const child of [...node.children].slice(3))child.setAttribute('transform',`translate(${round(shift)} ${drop})`);
    flow.setAttribute('stroke-dasharray',`${round(eased*100)} 200`);
  }
}
