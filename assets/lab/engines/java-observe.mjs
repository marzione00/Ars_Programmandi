// Prepares a Java program to be followed one step at a time. A small parser finds statements and expressions
// with their positions; calls to labtrace.LabTrace (observe.java) go between the characters of the source, without
// adding lines, so that the program does the same things and also tells them.
import {parser} from '../../../vendor/java/lezer-java.mjs';

const T='labtrace.LabTrace.';
const BINARY={ArithOp:'BinOp',BitOp:'BinOp',CompareOp:'Compare',LogicOp:'BoolOp'},LITERAL=/Literal$|^null$|^TextBlock$/;
// Values that would say nothing in the drawing, and that no line of the program changes.
const TOOLS=/^(?:java\.util\.)?(?:Scanner|Random|Logger|BufferedReader|DecimalFormat|DateTimeFormatter)$/;
// Programs whose calls are not one inside the other.
export const PARALLEL=/\b(?:Thread|Runnable\s*\[|Executors?|ExecutorService|CompletableFuture|ForkJoinPool|parallelStream|parallel)\b/;

const children=node=>{const out=[];for(let child=node.firstChild;child;child=child.nextSibling)out.push(child);return out;};
const statementsOf=block=>children(block).filter(({name})=>!/^[{}]$/.test(name));

// sources: Map of path and text. main: the simple name of the class where the program starts. Returns the
// prepared texts and what is needed to read the recording.
export function instrument(sources,{main='',expressions=true}={}){
  const statements=[],nodes=[],changes=[],scopes=[],inner=[],tests=[],methods=[],files=new Map(),classes=new Map(),trees=new Map();
  for(const [path,text] of sources){const tree=parser.parse(text).topNode;trees.set(path,tree);collect(tree,text,classes);}
  for(const [path,text] of sources)files.set(path,new Writer(path,text).file(trees.get(path)));
  return {files,statements,nodes,changes,scopes,inner,tests,methods,main:methods.findIndex(({name,owner})=>name==='main()'&&(!main||owner===main))};

  // The classes of the program with the names of their fields.
  function collect(node,text,found){
    if(/^(?:Class|Record|Enum|Interface)Declaration$/.test(node.name)){
      const name=text.slice(...span(node.getChild('Definition'))),parent=node.getChild('Superclass')?.lastChild,fields=new Set(),common=new Set(),constants=new Set();
      for(const part of node.getChild('RecordHeader')?.getChildren('RecordComponent')??[])fields.add(text.slice(...span(part.getChild('Definition'))));
      const body=bodyOf(node);for(const holder of [body,body?.getChild('EnumBodyDeclarations')])for(const field of holder?.getChildren('FieldDeclaration')??[])for(const one of field.getChildren('VariableDeclarator')){const label=text.slice(...span(one.getChild('Definition')));fields.add(label);if(/\bfinal\b/.test(text.slice(...span(field.getChild('Modifiers'))))&&LITERAL.test(children(one).at(-1).name))constants.add(label);if(/\bstatic\b/.test(text.slice(...span(field.getChild('Modifiers')))))common.add(label);}
      found.set(name,{fields,common,constants,parent:parent?text.slice(...span(parent)).replace(/<[\s\S]*$/,'').split('.').at(-1):'',shown:/^(?:Class|Record)/.test(node.name)});
    }
    for(const child of children(node))collect(child,text,found);
  }
  function span(node){return node?[node.from,node.to]:[0,0];}
  function bodyOf(node){return children(node).find(({name})=>/Body$/.test(name));}

  function Writer(path,text){
    const edits=[],starts=[0];for(let i=0;i<text.length;i++)if(text[i]==='\n')starts.push(i+1);
    let order=0;
    const at=offset=>{let low=0,high=starts.length-1;while(low<high){const middle=low+high+1>>1;if(starts[middle]<=offset)low=middle;else high=middle-1;}return [low+1,[...text.slice(starts[low],offset)].length];};
    const said=node=>text.slice(node.from,node.to),opens=(offset,code)=>{edits.push([offset,1,order++,code]);},closes=(offset,code)=>{edits.push([offset,0,order++,code]);};
    const statement=(from,to,kind,names=[],more='')=>{statements.push([path,...at(from),...at(to),kind,[names,more]]);changes.push([]);scopes.push([]);inner.push(null);return statements.length-1;};
    const context=(method,owner,values=[])=>({method,owner,scope:[...values],now:-1,constants:new Set()});
    const declare=(ctx,name)=>{const {names}=methods[ctx.method];names.push(name);ctx.scope=[...ctx.scope,[name,names.length-1]];return names.length-1;};
    const local=(ctx,name)=>ctx.scope.findLast(([label])=>label===name)?.[1]??-1;
    // The class that has a field with this name, and how the drawing calls a variable of a class.
    const holder=(ctx,name)=>{for(let owner=ctx.owner;owner;owner=owner.outer)for(let type=owner.name;type&&classes.has(type);type=classes.get(type).parent)if(classes.get(type).fields.has(name))return type;return '';};
    const field=(ctx,name)=>holder(ctx,name)!=='',shared=(ctx,name)=>{const type=local(ctx,name)<0?holder(ctx,name):'';return type&&type!==main&&classes.get(type).common.has(name)?type+'.'+name:name;};
    const node=(ctx,from,to,kind,detail=[])=>nodes.push([ctx.now,...at(from),...at(to),kind,detail])-1;
    // A name whose value the compiler knows: in some places Java wants exactly that, and not a function.
    const fixed=(ctx,name)=>local(ctx,name)>=0?ctx.constants.has(name):classes.get(holder(ctx,name))?.constants.has(name)??false;
    // A statement begins here. first: where the call goes, before the label of a loop.
    const begins=(ctx,item,kind,names,more,{first=item.from,to=item.to,call='s'}={})=>{ctx.now=statement(item.from,text[to-1]===';'?to-1:to,kind,names,more);scopes[ctx.now]=ctx.scope.map(([,index])=>index);if(call)opens(first,`${T}${call}(${ctx.now});`);return ctx.now;};

    this.file=tree=>{members(tree,null);edits.sort((a,b)=>a[0]-b[0]||a[1]-b[1]||a[2]-b[2]);let out='',last=0;for(const [offset,,,code] of edits){out+=text.slice(last,offset)+code;last=offset;}return out+text.slice(last);};

    // ---- Classes and methods
    function members(holder,owner){
      for(const item of children(holder)){
        if(/^(?:Class|Record|Enum|Interface)Declaration$/.test(item.name))type(item,owner);
        else if(item.name==='MethodDeclaration'&&owner)method(item,owner);
        else if(item.name==='ConstructorDeclaration'&&owner)body(item.getChild('ConstructorBody'),owner,{name:`new ${owner.name}()`,header:item,own:true});
        else if(item.name==='CompactConstructorDeclaration'&&owner)body(item.getChild('Block'),owner,{name:`new ${owner.name}()`,header:item,parameters:owner.components});
        else if(item.name==='StaticInitializer'&&owner)body(item.getChild('Block'),owner,{name:`inizio di ${owner.name}`,header:item});
        else if(item.name==='FieldDeclaration'&&owner)for(const one of item.getChildren('VariableDeclarator'))for(const value of children(one))inside(value,owner);
        else if(/^(?:EnumBodyDeclarations|EnumConstant)$/.test(item.name))members(item,owner);
        else if(/Body$/.test(item.name))members(item,owner);
      }
    }
    // Classes and functions written inside the value of a field.
    function inside(value,owner){if(value.name==='ObjectCreationExpression'&&value.getChild('ClassBody'))members(value.getChild('ClassBody'),{name:'',outer:owner});else for(const child of children(value))inside(child,owner);}
    function type(item,outer){
      const name=said(item.getChild('Definition')),made=bodyOf(item),components=(item.getChild('RecordHeader')?.getChildren('RecordComponent')??[]).map(part=>said(part.getChild('Definition'))),owner={name,outer,components};
      if(!made)return;
      members(made,owner);
      const {parent,shown}=classes.get(name)??{},fields=made.getChildren('FieldDeclaration').flatMap(part=>{
        const words=part.getChild('Modifiers')?said(part.getChild('Modifiers')):'',kind=said(children(part).find(({name})=>name!=='Modifiers'));
        return part.getChildren('VariableDeclarator').map(one=>{const value=children(one).at(-1);return {label:said(one.getChild('Definition')),fixed:/\bstatic\b/.test(words),constant:/\bfinal\b/.test(words)&&(LITERAL.test(value.name)||TOOLS.test(kind))};});
      });
      if(!shown)return;
      // The object lists its fields; the class, once it is ready, its variables.
      const clause=item.getChild('SuperInterfaces');
      if(clause)opens(clause.firstChild.to,' labtrace.LabShown,');else opens(item.getChild('Permits')?.from??made.from,' implements labtrace.LabShown ');
      opens(made.from+1,`public void lab$show(){${classes.get(parent)?.shown?'super.lab$show();':''}${[...components,...fields.filter(({fixed})=>!fixed).map(({label})=>label)].map(label=>`${T}f("${label}",this.${label});`).join('')}}`);
      const common=fields.filter(({fixed,constant})=>fixed&&!constant);
      if(common.length)closes(made.to-1,`static{${T}known(()->{${common.map(({label})=>`${T}f("${name===main?'':name+'.'}${label}",${label});`).join('')}});}`);
    }
    function method(item,owner){
      const block=item.getChild('Block');if(!block)return;
      const words=item.getChild('Modifiers')?said(item.getChild('Modifiers')):'',name=said(item.getChild('Definition')),fixed=/\bstatic\b/.test(words),result=item.getChild('PrimitiveType');
      body(block,owner,{name:(fixed&&owner.name===main||!owner.name||name==='main'?'':owner.name+'.')+name+'()',header:item,own:!fixed,result:result?said(result):'',apart:leavesResources(block)?{fixed,item}:null});
    }
    function parametersOf(item){return (item?.getChild('FormalParameters')?children(item.getChild('FormalParameters')):[]).filter(({name})=>/Parameter$|^Definition$|^Identifier$/.test(name)).map(part=>said(part.name==='SpreadParameter'?part.getChild('VariableDeclarator').getChild('Definition'):part.getChild('Definition')??part));}
    // Whether a return is inside a try that closes something by itself: the compiler cannot put another try
    // around it.
    function leavesResources(item,within=false){
      if(within&&item.name==='ReturnStatement')return true;if(/^(?:LambdaExpression|ClassBody)$/.test(item.name))return false;
      return children(item).some(child=>leavesResources(child,within||item.name==='TryWithResourcesStatement'));
    }
    // The code of a method, between its arrival and its end, however it ends. apart: the code goes in a method of
    // its own, called from there.
    function body(block,owner,{name,header,own=false,result='',parameters=null,outer=null,apart=null}){
      const declared=statement(header.from,block.from,'FunctionDecl',[name]),index=methods.push({name,owner:owner.name,statement:declared,names:[],first:0})-1,ctx=context(index,owner,outer?.scope.map(([label])=>[label,-1])??[]);ctx.result=result;
      const given=[...(own&&owner.name?['this']:[]),...(parameters??parametersOf(header))].map(label=>`${T}l(${declare(ctx,label)},${label});`).join('');methods[index].first=methods[index].names.length;
      const list=statementsOf(block),skip=list[0]?.name==='ExplicitConstructorInvocation'?list.shift():null;
      const begin=`${T}enter(${index});try{${given}`,end=`}catch(Throwable lab$t){${T}fail(lab$t);throw lab$t;}finally{${T}leave();}`;
      if(apart){
        const {item,fixed}=apart,word=item.getChild('Definition'),kind=text.slice(item.getChild('Modifiers')?.to??item.from,word.from);
        opens(block.from+1,`${begin}${/\bvoid\s*$/.test(kind)?'':'return '}lab$${index}(${parametersOf(item).join(',')});${end}}private ${fixed?'static ':''}${kind}lab$${index}${text.slice(word.to,block.from)}{`);
      }else{opens(skip?skip.to:block.from+1,begin);closes(block.to-1,end);}
      for(const item of list)run(item,ctx);
    }

    // ---- Statements
    function block(item,ctx,before=''){const inside={...ctx};if(before)opens(item.from+1,before);for(const part of statementsOf(item))run(part,inside);}
    // The statement that a condition or a loop governs: with braces, so that something can come before it.
    function governed(item,ctx,before=''){if(!item)return;if(item.name==='Block'){block(item,ctx,before);return;}opens(item.from,'{'+before);run(item,{...ctx});closes(item.to,'}');}
    function targets(value,ctx){
      // What an assignment writes: the name of a variable, or a part of an object.
      const target=value.firstChild,update=value.name==='UpdateExpression'?children(value).find(({name})=>name!=='UpdateOp'):target;
      return update.name==='Identifier'?[shared(ctx,said(update))]:[];
    }
    function run(item,ctx,first=item.from){
      const parts=children(item),where={first};
      switch(item.name){
        case ';':return;
        case 'Block':block(item,ctx);return;
        case 'ClassDeclaration':case 'RecordDeclaration':case 'EnumDeclaration':case 'InterfaceDeclaration':type(item,ctx.owner);return;
        case 'LabeledStatement':run(parts.find(({name})=>!/^(?:Label|:)$/.test(name)),ctx,first);return;
        case 'LocalVariableDeclaration':{
          const made=item.getChildren('VariableDeclarator'),ready=made.filter(one=>one.getChild('AssignOp'));
          if(ready.length)begins(ctx,item,'Decl',ready.map(one=>said(one.getChild('Definition'))),'',where);
          const lasting=item.getChild('Modifiers')&&/\bfinal\b/.test(said(item.getChild('Modifiers')));
          for(const one of made){const given=children(one).at(-1),name=said(one.getChild('Definition'));if(one.getChild('AssignOp'))value(given,ctx);if(lasting&&one.getChild('AssignOp')&&constant(given,ctx))ctx.constants.add(name);else ctx.constants.delete(name);declare(ctx,name);}
          if(ready.length)closes(item.to,ready.map(one=>said(one.getChild('Definition'))).map(name=>`${T}l(${local(ctx,name)},${name});`).join(''));
          return;
        }
        case 'ExpressionStatement':{
          const what=parts[0];
          if(what.name==='AssignmentExpression'){begins(ctx,item,said(what.getChild('AssignOp'))==='='?'Assign':'AugAssign',targets(what,ctx),'',where);assignment(what,ctx,true);}
          else if(what.name==='UpdateExpression'){begins(ctx,item,'AugAssign',targets(what,ctx),'',where);update(what,ctx,true);}
          else{begins(ctx,item,'Expr',[],'',where);value(what,ctx,{wrap:false});}
          return;
        }
        case 'IfStatement':{
          const condition=item.getChild('ParenthesizedExpression'),[yes,no]=parts.slice(parts.findIndex(({from})=>from===condition.from)+1).filter(({name})=>name!=='else');
          begins(ctx,item,'If',[],no?'else':'',where);const found=bindings(condition,true);value(condition,ctx);
          // A test that gives a name to its object cannot pass through a function: its answer is the branch taken.
          const inside={...ctx},told=patterned(condition)&&expressions?tests[ctx.now]=node(ctx,condition.from+1,condition.to-1,'Compare'):-1,before=(told<0?'':`${T}v(${told},true);`)+found.map(name=>`${T}l(${declare(inside,name)},${name});`).join('');
          governed(yes,inside,before);if(no)governed(no,ctx);
          return;
        }
        case 'WhileStatement':case 'DoStatement':{
          const condition=item.getChild('ParenthesizedExpression'),tested=children(condition).find(({name})=>!/^[()]$/.test(name)),made=parts.find(({name,from})=>name!=='while'&&name!=='do'&&name!==';'&&from!==condition.from),endless=said(tested)==='true';
          if(item.name==='DoStatement'){
            const inside={...ctx};governed(made,inside);
            if(!endless){begins(ctx,{from:condition.from,to:condition.to},'While',[],'',{call:''});opens(tested.from,`${T}w(${ctx.now})&&(`);value(tested,ctx);closes(tested.to,')');}
            return;
          }
          begins(ctx,item,'While',[],'',{call:''});const k=ctx.now;
          if(endless){governed(made,ctx,`${T}s(${k});${T}v(${node(ctx,tested.from,tested.to,'Compare')},true);`);return;}
          opens(tested.from,`${T}w(${k})&&(`);const found=bindings(condition,true);value(tested,ctx);closes(tested.to,')');
          const inside={...ctx};governed(made,inside,found.map(name=>`${T}l(${declare(inside,name)},${name});`).join(''));
          return;
        }
        case 'ForStatement':loop(item,ctx,first);return;
        case 'EnhancedForStatement':{
          const spec=item.getChild('ForSpec'),name=said(spec.getChild('Definition')),source=children(spec).filter(({name})=>name!==')').at(-1);
          begins(ctx,item,'ForRange',[name],'',where);const k=ctx.now;value(source,ctx);
          const inside={...ctx},index=declare(inside,name);inner[k]=inside.scope.map(([,i])=>i);
          governed(parts.at(-1),inside,`${T}g(${k});${T}l(${index},${name});`);
          return;
        }
        case 'SwitchStatement':begins(ctx,item,'Switch',[],'',where);value(item.getChild('ParenthesizedExpression'),ctx);cases(item.getChild('SwitchBlock'),ctx,false);return;
        case 'TryStatement':case 'TryWithResourcesStatement':{
          const inside={...ctx},resources=item.getChild('ResourceSpecification')?.getChildren('Resource')??[],made=resources.filter(one=>one.getChild('AssignOp'));let before='';
          if(resources.length){
            begins(ctx,item,'Decl',made.map(one=>said(one.getChild('Definition'))),'',{...where,to:item.getChild('ResourceSpecification').to});inside.now=ctx.now;
            for(const one of made){value(children(one).at(-1),inside);const name=said(one.getChild('Definition'));before+=`${T}l(${declare(inside,name)},${name});`;}
          }
          block(item.getChild('Block'),inside,before);
          for(const clause of item.getChildren('CatchClause')){
            const held={...ctx},name=said(clause.getChild('CatchFormalParameter').getChild('Definition'));
            begins(held,clause,'Except',[name],'',{call:'',to:clause.getChild('Block').from});
            block(clause.getChild('Block'),held,`${T}x(${held.now},${name});${T}l(${declare(held,name)},${name});`);
          }
          const last=item.getChild('FinallyClause');if(last)block(last.getChild('Block'),ctx);
          return;
        }
        case 'ReturnStatement':{
          begins(ctx,item,'Return',[],'',where);const given=parts.find(({name})=>name!=='return'&&name!==';');if(!given)return;
          if(!free(given)){value(given,ctx,{wrap:false});return;}
          opens(given.from,`${T}r(${ctx.result?`(${ctx.result})(`:''}`);value(given,ctx);closes(given.to,(ctx.result?')':'')+')');
          return;
        }
        case 'ThrowStatement':begins(ctx,item,'Raise',[],'',where);value(parts[1],ctx,{wrap:false});return;
        case 'YieldStatement':begins(ctx,item,'Expr',[],'',where);value(parts[1],ctx);return;
        case 'SynchronizedStatement':block(item.getChild('Block'),ctx);return;
        case 'BreakStatement':case 'ContinueStatement':begins(ctx,item,item.name.replace('Statement',''),[],'',where);return;
        case 'AssertStatement':begins(ctx,item,'Expr',[],'',where);return;
      }
    }
    function loop(item,ctx,first){
      const spec=item.getChild('ForSpec'),stages=[[],[],[]];let stage=0;
      for(const part of children(spec)){if(/^[(),]$/.test(part.name))continue;if(part.name===';'){stage++;continue;}stages[stage].push(part);if(part.name==='LocalVariableDeclaration'&&said(part).endsWith(';'))stage++;}
      const [starts,[condition],updates]=stages,inside={...ctx},declared=starts.filter(({name})=>name==='LocalVariableDeclaration').flatMap(part=>part.getChildren('VariableDeclarator')),names=declared.length?declared.map(one=>said(one.getChild('Definition'))):starts.flatMap(part=>part.name==='AssignmentExpression'?targets(part,ctx):[]);
      begins(ctx,item,'For',names,'',{first});const k=inside.now=ctx.now,indexes=[];
      for(const one of declared){if(one.getChild('AssignOp'))value(children(one).at(-1),inside);const index=declare(inside,said(one.getChild('Definition')));if(one.getChild('AssignOp'))indexes.push([index,said(one.getChild('Definition'))]);}
      for(const part of starts)if(part.name!=='LocalVariableDeclaration')value(part,inside,{wrap:false});
      inner[k]=inside.scope.map(([,index])=>index);
      const endless=!condition||said(condition)==='true';
      if(!endless){opens(condition.from,indexes.map(([index,name])=>`${T}h(${index},${name})&&`).join('')+`${T}c(${k},`);value(condition,inside);closes(condition.to,')');}
      if(!endless||updates.length)opens(updates[0]?.from??spec.to-1,`${T}g(${k})${updates.length?',':''}`);
      for(const part of updates)value(part,inside,{wrap:false});
      governed(children(item).at(-1),inside,endless?indexes.map(([index,name])=>`${T}l(${index},${name});`).join(''):'');
    }
    function cases(list,ctx,gives){
      const inside={...ctx};
      for(const part of children(list)){
        if(/^(?:SwitchLabel|[{}:]|->)$/.test(part.name))continue;
        if(part.name!=='SwitchRule'){run(part,inside);continue;}
        const held={...ctx},what=children(part).at(-1),said_=bindings(part.getChild('SwitchLabel'),true),before=said_.map(name=>`${T}l(${declare(held,name)},${name});`).join('');
        if(what.name==='Block')block(what,held,before);else if(gives){if(what.name==='ExpressionStatement')value(what.firstChild,held);}else governed(what,held,before);
      }
    }

    // ---- Expressions. Returns the number of the node, or -1 when its value is not told.
    // The value passes through a function that gives it back: with the types of the call, it stays the same.
    function told(item,ctx,kind,make){
      if(!expressions){make?.();return -1;}
      const slot=edits.length;opens(item.from,'');const detail=make?.()??[],n=node(ctx,item.from,item.to,kind,detail);edits[slot][3]=`${T}v(${n},`;closes(item.to,')');return n;
    }
    // Names that a pattern gives to a value: they live where the test is true.
    function bindings(item,only=false){
      const out=[],look=part=>{if(/^(?:LambdaExpression|SwitchExpression|ClassBody)$/.test(part.name)||only&&(part.name==='UnaryExpression'||part.name==='BinaryExpression'&&said(part.getChild('LogicOp')??part).startsWith('||')))return;if(part.name==='TypePattern'&&part.getChild('Definition'))out.push(said(part.getChild('Definition')));for(const child of children(part))look(child);};
      look(item);return out;
    }
    const patterned=item=>/Pattern$/.test(item.name)||!/^(?:LambdaExpression|SwitchExpression|ClassBody)$/.test(item.name)&&children(item).some(patterned);
    // Whether an expression keeps its type when it becomes the argument of a function.
    const free=item=>!/^(?:LambdaExpression|MethodReference|SwitchExpression|ArrayInitializer|null)$/.test(item.name)&&(!/^(?:TernaryExpression|ParenthesizedExpression|CastExpression)$/.test(item.name)||children(item).every(free));
    const constant=(item,ctx)=>LITERAL.test(item.name)||item.name==='Identifier'&&fixed(ctx,said(item))||/^(?:ParenthesizedExpression|UnaryExpression|BinaryExpression)$/.test(item.name)&&children(item).every(part=>/^[()]$|Op$/.test(part.name)||constant(part,ctx));
    function assignment(item,ctx,top=false){
      const [target,,given]=children(item),index=target.name==='Identifier'?local(ctx,said(target)):-1,slot=index>=0;
      if(slot)opens(item.from,`${T}l(${index},`);
      if(target.name!=='Identifier')part(target,ctx,top);
      value(given,ctx);if(slot)closes(item.to,')');return -1;
    }
    function update(item,ctx,top=false){
      const target=children(item).find(({name})=>name!=='UpdateOp'),index=target.name==='Identifier'?local(ctx,said(target)):-1;
      if(index>=0){opens(item.from,`${T}u(${index},`);closes(item.to,`,${said(target)})`);}else if(target.name!=='Identifier')part(target,ctx,top);
      return -1;
    }
    // The place that receives a value: what comes before the last step is read.
    function part(target,ctx,top){
      const [base,...rest]=children(target);
      if(target.name==='ArrayAccess'){const holder=value(base,ctx),key=value(rest.find(({name})=>!/^[[\]]$/.test(name)),ctx);if(top&&holder>=0)changes[ctx.now]=[[holder,key]];}
      else if(target.name==='FieldAccess'){const holder=base.name==='this'?-1:value(base,ctx),key=said(target.lastChild);if(top&&holder>=0)changes[ctx.now]=[[holder,key]];else if(top&&base.name==='this'&&local(ctx,key)<0)statements[ctx.now][6][0].push(key);}
    }
    function value(item,ctx,{wrap=true}={}){
      if(!item)return -1;
      const parts=children(item);
      switch(item.name){
        case 'Identifier':{const name=said(item),known=!fixed(ctx,name)&&(local(ctx,name)>=0||ctx.scope.some(([label])=>label===name)||field(ctx,name));return known&&wrap?told(item,ctx,'Name',()=>shared(ctx,name)===name?[]:[shared(ctx,name)]):-1;}
        case 'ParenthesizedExpression':return value(parts.find(({name})=>!/^[()]$/.test(name)),ctx,{wrap});
        case 'BinaryExpression':{
          const [left,operation,right]=parts,kind=BINARY[operation.name]??'BinOp',chain=item.parent.name==='BinaryExpression'&&BINARY[children(item.parent)[1].name]==='BinOp'&&kind==='BinOp';
          const make=()=>{value(left,ctx);value(right,ctx);return [];};
          if(!wrap||chain||constant(item,ctx)||patterned(item)){make();return -1;}
          return told(item,ctx,kind,make);
        }
        case 'UnaryExpression':{if(constant(item,ctx))return -1;const make=()=>{value(parts[1],ctx);return [];};if(!wrap||patterned(item)){make();return -1;}return told(item,ctx,'UnaryOp',make);}
        case 'UpdateExpression':return update(item,ctx);
        case 'AssignmentExpression':return assignment(item,ctx);
        case 'InstanceofExpression':if(patterned(item)||!wrap){value(parts[0],ctx);return -1;}return told(item,ctx,'Compare',()=>{value(parts[0],ctx);return [];});
        case 'TernaryExpression':{const make=()=>{for(const one of parts)if(!/^[?:]$|Op$/.test(one.name))value(one,ctx);return [];};if(!wrap||!free(item)||patterned(item)){make();return -1;}return told(item,ctx,'IfExp',make);}
        case 'CastExpression':{const given=parts.at(-1);if(!wrap||!free(given)||constant(given,ctx)){value(given,ctx);return -1;}return told(item,ctx,'Cast',()=>{value(given,ctx);return [];});}
        case 'MethodInvocation':{
          const make=()=>{const base=parts[0];if(!/^(?:MethodName|this|super)$/.test(base.name))value(base,ctx,{wrap:base.name!=='MethodInvocation'&&base.name!=='ObjectCreationExpression'});for(const one of statementsOf(item.getChild('ArgumentList')))if(!/^[(),]$/.test(one.name))value(one,ctx);return [];};
          if(!wrap){make();return -1;}return told(item,ctx,'Call',make);
        }
        case 'FieldAccess':{
          const [base]=parts,name=said(item.lastChild);if(base.name==='super')return -1;
          if(base.name==='this')return wrap?told(item,ctx,'Attribute',()=>[-1,name]):-1;
          const own=!/^(?:Identifier|FieldAccess|ScopedTypeName|TypeName)$/.test(base.name)||readable(base,ctx);if(!own)return -1;
          if(!wrap){value(base,ctx);return -1;}return told(item,ctx,'Attribute',()=>[value(base,ctx),name]);
        }
        case 'ArrayAccess':{const key=parts.find(({name},i)=>i>1&&!/^[[\]]$/.test(name)),make=()=>[value(parts[0],ctx),value(key,ctx)];if(!wrap){make();return -1;}return told(item,ctx,'Subscript',make);}
        case 'ObjectCreationExpression':{
          const make=()=>{for(const one of children(item.getChild('ArgumentList')??item))if(!/^[(),]$/.test(one.name)&&one.name!=='ClassBody'&&one.name!=='new'&&!/Type|Name$/.test(one.name))value(one,ctx);const made=item.getChild('ClassBody');if(made)members(made,{name:'',outer:ctx.owner,values:ctx.scope});return [];};
          if(!wrap){make();return -1;}return told(item,ctx,'New',make);
        }
        case 'ArrayCreationExpression':{const make=()=>{for(const one of parts)if(one.name==='Dimension')for(const length of children(one))value(length,ctx);else if(one.name==='ArrayInitializer')value(one,ctx);return [];};if(!wrap){make();return -1;}return told(item,ctx,'New',make);}
        case 'ArrayInitializer':for(const one of parts)if(!/^[{},]$/.test(one.name))value(one,ctx);return -1;
        case 'SwitchExpression':value(item.getChild('ParenthesizedExpression'),ctx);{const now=ctx.now;cases(item.getChild('SwitchBlock'),{...ctx},true);ctx.now=now;}return -1;
        case 'LambdaExpression':{const made=item.getChild('Block');if(made)body(made,ctx.owner,{name:'lambda()',header:item,outer:ctx});return -1;}
      }
      return -1;
    }
    // Whether a dotted name starts from a variable, and not from a class or a package.
    function readable(item,ctx){if(item.name==='Identifier')return local(ctx,said(item))>=0||ctx.scope.some(([name])=>name===said(item))||field(ctx,said(item));if(item.name!=='FieldAccess')return !/Name$/.test(item.name);return item.firstChild.name==='this'||readable(item.firstChild,ctx);}
  }
}
