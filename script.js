const KEY='frk-recipes-v1';
const CATS=['Breakfast','Lunch','Dinner','Dessert','Snack','Drink'];
const SAMPLE=[
{id:'s1',title:"Nani's Chicken Biryani",cat:'Dinner',author:'Ayesha',servings:4,
ing:"500 g basmati rice\n750 g chicken\n2 onions, sliced\n1 cup yogurt\n2 tbsp biryani masala",
steps:"Marinate the chicken in yogurt and masala for 1 hour.\nFry the onions until golden.\nLayer chicken and parboiled rice in a pot.\nCook on low heat (dum) for 25 minutes.",
story:"Nani made this for every Eid. She never measured anything; we wrote down what she did while she cooked.",photo:''},
{id:'s2',title:"Grandma's Apple Cake",cat:'Dessert',author:'Tom',servings:8,
ing:"3 apples\n2 cups flour\n1 cup sugar\n2 eggs\n1/2 cup oil\n1 tsp cinnamon",
steps:"Heat the oven to 180°C.\nMix eggs, sugar and oil.\nFold in flour, cinnamon and chopped apples.\nBake for 45 minutes.",
story:"The cake that always appeared when someone came to visit.",photo:''}];
let recipes=[],view={name:'list'},q='',cat='';
function load(){try{const r=localStorage.getItem(KEY);if(r)return JSON.parse(r)}catch(e){}return SAMPLE.slice()}
function save(){try{localStorage.setItem(KEY,JSON.stringify(recipes))}catch(e){}}
recipes=load();
const $=s=>document.querySelector(s);
const app=$('#app');
function el(tag,attrs={},...kids){const e=document.createElement(tag);
 for(const k in attrs){if(k==='class')e.className=attrs[k];else if(k.startsWith('on'))e.addEventListener(k.slice(2),attrs[k]);else e.setAttribute(k,attrs[k])}
 kids.flat().forEach(c=>e.append(c instanceof Node?c:document.createTextNode(c)));return e}
function lines(t){return t.split('\n').map(s=>s.trim()).filter(Boolean)}
function parseNum(s){const m=s.match(/^(\d+)\s+(\d+)\/(\d+)|^(\d+)\/(\d+)|^(\d+(?:\.\d+)?)/);if(!m)return null;
 let v;if(m[1])v=+m[1]+m[2]/m[3];else if(m[4])v=m[4]/m[5];else v=+m[6];return{v,len:m[0].length}}
function scale(line,f){if(f===1)return line;const p=parseNum(line);if(!p)return line;
 const n=Math.round(p.v*f*100)/100;return n+line.slice(p.len)}

function render(){
 if(view.name==='list')renderList();else if(view.name==='detail')renderDetail();else renderForm();
}
function renderList(){
 $('#addBtn').classList.remove('hidden');
 app.replaceChildren();
 const search=el('input',{type:'search',placeholder:'Search by recipe name','aria-label':'Search recipes',value:q,oninput:e=>{q=e.target.value;drawGrid()}});
 const sel=el('select',{'aria-label':'Filter by category',onchange:e=>{cat=e.target.value;drawGrid()}},
  el('option',{value:''},'All categories'),CATS.map(c=>el('option',{value:c},c)));
 sel.value=cat;
 app.append(el('div',{class:'bar'},search,sel),el('div',{id:'grid'}));
 drawGrid();
}
function drawGrid(){
 const g=$('#grid');g.replaceChildren();
 const list=recipes.filter(r=>r.title.toLowerCase().includes(q.trim().toLowerCase())&&(!cat||r.cat===cat));
 if(!list.length){
  g.append(el('div',{class:'empty'},recipes.length?'No recipes found. Clear the search or pick another category.':'No recipes yet. Add the first one.'));return}
 g.className='grid';
 list.forEach(r=>g.append(el('button',{class:'card',onclick:()=>{view={name:'detail',id:r.id,f:1};render()}},
  el('h3',{},r.title),el('span',{class:'tag'},r.cat+(r.author?' · by '+r.author:'')),
  r.story?el('p',{},r.story.length>90?r.story.slice(0,90)+'…':r.story):'')));
}
function renderDetail(){
 const r=recipes.find(x=>x.id===view.id);if(!r){view={name:'list'};return render()}
 $('#addBtn').classList.add('hidden');
 const base=r.servings||1,cur=Math.max(1,Math.round(base*view.f));
 const setS=n=>{if(n<1)return;view.f=n/base;renderDetail()};
 const ingUl=el('ul',{class:'ing'},lines(r.ing).map(l=>el('li',{},scale(l,view.f))));
 const p=el('div',{class:'panel'},
  el('div',{class:'row noprint'},
   el('button',{onclick:()=>{view={name:'list'};render()}},'Back to recipes'),el('span',{class:'sp'}),
   el('button',{onclick:()=>window.print()},'Print or save as PDF'),
   el('button',{onclick:()=>{view={name:'form',id:r.id};render()}},'Edit'),
   el('button',{class:'danger',onclick:()=>{if(confirm('Delete "'+r.title+'"? This cannot be undone.')){recipes=recipes.filter(x=>x.id!==r.id);save();view={name:'list'};render()}}},'Delete')),
  el('h2',{},r.title),
  el('p',{class:'sub'},r.cat+(r.author?' · added by '+r.author:'')),
  r.photo?el('img',{class:'photo',src:r.photo,alt:r.title}):'',
  r.story?el('div',{class:'story'},r.story):'',
  el('h3',{style:'margin-top:18px'},'Ingredients'),
  el('div',{class:'row serv noprint',style:'margin-top:10px'},'Servings',
   el('button',{'aria-label':'Fewer servings',onclick:()=>setS(cur-1)},'−'),el('strong',{},String(cur)),
   el('button',{'aria-label':'More servings',onclick:()=>setS(cur+1)},'+')),
  ingUl,
  el('h3',{style:'margin-top:18px'},'Steps'),
  el('ol',{class:'steps'},lines(r.steps).map(l=>el('li',{},l))));
 app.replaceChildren(p);
}
function renderForm(){
 const r=recipes.find(x=>x.id===view.id)||{title:'',cat:'Dinner',author:'',servings:4,ing:'',steps:'',story:'',photo:''};
 const isEdit=!!view.id;
 $('#addBtn').classList.add('hidden');
 let photo=r.photo||'';
 const f={};
 const field=(k,label,node,hint)=>{f[k]=node;return el('div',{},el('label',{for:'f-'+k},label),node,hint?el('div',{class:'hint'},hint):'',el('div',{class:'err',id:'e-'+k}))};
 const mk=(tag,id,val,extra={})=>{const n=el(tag,Object.assign({id:'f-'+id},extra));n.value=val;return n};
 const catSel=el('select',{id:'f-cat'},CATS.map(c=>el('option',{value:c},c)));catSel.value=r.cat;
 const photoIn=el('input',{type:'file',id:'f-photo',accept:'image/jpeg,image/png',onchange:e=>{
  const file=e.target.files[0];$('#e-photo').textContent='';if(!file)return;
  if(!['image/jpeg','image/png'].includes(file.type)||file.size>5*1024*1024){$('#e-photo').textContent='Choose a JPG or PNG image under 5 MB.';e.target.value='';return}
  const rd=new FileReader();rd.onload=()=>{photo=rd.result;prev.src=photo;prev.classList.remove('hidden')};rd.readAsDataURL(file)}});
 const prev=el('img',{class:'photo'+(photo?'':' hidden'),alt:'Photo preview'});if(photo)prev.src=photo;
 const form=el('div',{class:'panel'},
  el('h2',{},isEdit?'Edit recipe':'Add a recipe'),
  field('title','Recipe name',mk('input','title',r.title,{type:'text'})),
  field('cat','Category',catSel),
  field('author','Added by',mk('input','author',r.author,{type:'text'})),
  field('servings','Servings this recipe makes',mk('input','servings',r.servings,{type:'number',min:'1'})),
  field('ing','Ingredients',mk('textarea','ing',r.ing),'One per line, with the amount first (for example: 2 cups flour). Amounts can be scaled.'),
  field('steps','Steps',mk('textarea','steps',r.steps),'One step per line.'),
  field('story','Family story (optional)',mk('textarea','story',r.story),'Who made it, and why it matters.'),
  el('label',{for:'f-photo'},'Photo (optional)'),photoIn,el('div',{class:'err',id:'e-photo'}),prev,
  el('div',{class:'row',style:'margin-top:20px'},
   el('button',{class:'primary',onclick:()=>{
    const v={title:f.title.value.trim(),ing:f.ing.value.trim(),steps:f.steps.value.trim(),servings:Math.floor(+f.servings.value)};
    let bad=false;
    [['title','Enter a recipe name.'],['ing','Add at least one ingredient.'],['steps','Add at least one step.']].forEach(([k,m])=>{
     $('#e-'+k).textContent=v[k]?'':m;if(!v[k])bad=true});
    $('#e-servings').textContent=v.servings>=1?'':'Enter a whole number, 1 or more.';if(!(v.servings>=1))bad=true;
    if(bad)return;
    const rec={id:r.id||('r'+Date.now()),title:v.title,cat:catSel.value,author:f.author.value.trim(),servings:v.servings,ing:v.ing,steps:v.steps,story:f.story.value.trim(),photo};
    if(isEdit)recipes=recipes.map(x=>x.id===rec.id?rec:x);else recipes.unshift(rec);
    save();view={name:'detail',id:rec.id,f:1};render()}},'Save recipe'),
   el('button',{onclick:()=>{view=isEdit?{name:'detail',id:r.id,f:1}:{name:'list'};render()}},'Cancel')));
 app.replaceChildren(form);
}
$('#addBtn').addEventListener('click',()=>{view={name:'form'};render()});
render();
