const byId=id=>document.getElementById(id);
const photo=byId('photo'),mount=byId('viewport'),message=byId('status');
const shots={
  flight:['Full flight pose','The complete Memory Splicer with two trails of amber film.'],
  helmet:['Iris helmet','Close view of the camera housing and layered mechanical shutter.'],
  reel:['Film magazine','The perforated metal reel, wound stock and magazine assembly.'],
  suit:['Silver pressure suit','The flight suit with red seam tape, woven fabric and the MONUMENTAL patch.'],
  film:['Archive film','Amber film frames and the perforated edges of the two trailing strips.']
};
let chosen='flight',mode='studio',runtime=null,loading=null,automatic=false,running=false;
const small=matchMedia('(max-width:560px)');
function setPhoto(){const mobile=chosen==='flight'?'flight-mobile':chosen;byId('phonePhoto').srcset='./assets/'+mobile+'-stage.webp';photo.src='./assets/'+chosen+'-stage.webp';photo.alt=shots[chosen][1];byId('fullImage').href='./assets/'+(small.matches?mobile:chosen)+'.webp';}
small.addEventListener('change',setPhoto);setPhoto();
function note(label){message.textContent=label;message.hidden=!label;}
function paint(){
  const orbit=mode==='orbit';
  byId('studio').setAttribute('aria-pressed',String(!orbit));
  byId('orbit').setAttribute('aria-pressed',String(orbit));
  byId('studio').classList.toggle('active',!orbit);byId('orbit').classList.toggle('active',orbit);
  photo.hidden=orbit&&!!runtime;mount.hidden=!orbit||!runtime;
  byId('fullImage').hidden=orbit&&!!runtime;byId('spin').hidden=byId('reset').hidden=!orbit||!runtime;
  byId('transport').hidden=!orbit||!runtime?.hasTransport;
  byId('hint').textContent=orbit?'Drag to rotate · Scroll or pinch to zoom':'Studio photograph of the 3D model';
  byId('caption').textContent=shots[chosen][0];
}
function pick(id,animate=true){
  chosen=id;
  document.querySelectorAll('[data-shot]').forEach(b=>{const active=b.dataset.shot===id;b.classList.toggle('active',active);b.setAttribute('aria-pressed',String(active));});
  setPhoto();
  if(runtime&&mode==='orbit')runtime.setShot(chosen,animate);
  paint();
}
function still(){mode='studio';note('');runtime?.show(false);paint();}
async function orbit(){
  mode='orbit';paint();
  if(runtime){runtime.show(true);runtime.setShot(chosen,false);return;}
  note('Opening 3D model…');
  try{
    if(!loading)loading=import('./assets/orbit.js').then(({createStudio})=>createStudio(mount,p=>{if(mode==='orbit')note('Opening 3D model · '+p+'%');},()=>{
      still();byId('orbit').disabled=true;note('3D graphics paused. The studio photographs are available. Reload to restart 3D.');
    }));
    runtime=await loading;
    if(mode==='orbit'){note('');paint();runtime.show(true);runtime.setShot(chosen,false);}
    else runtime.show(false);
  }catch(error){loading=null;still();note('This browser could not open the 3D model. You can inspect every studio photograph or download the model below.');console.warn(error);}
}
byId('transport').addEventListener('click',()=>{running=!running;runtime?.runFilm(running);byId('transport').setAttribute('aria-pressed',String(running));byId('transport').textContent=running?'Pause film':'Run film';});
if(location.hash==='#orbit')orbit();
byId('studio').addEventListener('click',still);
byId('orbit').addEventListener('click',orbit);
for(const b of document.querySelectorAll('[data-shot]'))b.addEventListener('click',()=>pick(b.dataset.shot));
byId('spin').addEventListener('click',()=>{automatic=!automatic;byId('spin').setAttribute('aria-pressed',String(automatic));runtime?.spin(automatic);});
byId('reset').addEventListener('click',()=>{automatic=false;byId('spin').setAttribute('aria-pressed','false');runtime?.spin(false);runtime?.setShot(chosen,false);runtime?.focus();});
