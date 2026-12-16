const menu=document.querySelector('.menu'),nav=document.querySelector('nav');
const setMenu=open=>{nav?.classList.toggle('open',open);menu?.setAttribute('aria-expanded',String(open));menu?.setAttribute('aria-label',open?'Cerrar menú':'Abrir menú');document.body.classList.toggle('menu-open',open&&!!document.querySelector('.page-header'))};
menu?.addEventListener('click',()=>setMenu(!nav.classList.contains('open')));
document.querySelectorAll('nav a').forEach(a=>a.addEventListener('click',()=>setMenu(false)));
document.addEventListener('keydown',e=>{if(e.key==='Escape')setMenu(false)});
// Índice de las páginas legales: plegado en móvil para no tapar el texto
const toc=document.querySelector('.legal-toc');if(toc&&window.matchMedia('(max-width:750px)').matches)toc.open=false;
const header=document.querySelector('.header');
const footer=document.querySelector('.grand-footer');
const updateChrome=()=>{header?.classList.toggle('is-scrolled',window.scrollY>70);if(footer&&footer.getBoundingClientRect().top<window.innerHeight*.88)footer.classList.add('is-visible')};
window.addEventListener('scroll',updateChrome,{passive:true});
updateChrome();
const observer=new IntersectionObserver(entries=>entries.forEach(e=>{if(e.isIntersecting)e.target.classList.add('visible')}),{threshold:.12});
document.querySelectorAll('section:not(.room-showcase):not(.legal-section):not(.legal-wrap),figure,.space-list article,.pillars article,.room-card').forEach(el=>{el.classList.add('reveal');observer.observe(el)});

const showcase=document.querySelector('.room-showcase');
if(showcase){
  const rooms=[
    ['assets/web/tera-134247.jpg','Habitaciónes<br><em>matrimoniales</em>','Habitaciónes cálidas y tranquilas, pensadas para descansar después de un dia descubriendo Tera y sus alrededores.'],
    ['assets/web/tera-134420.jpg','Habitaciónes<br><em>matrimoniales</em>','Luz natural, materiales sencillos y todo lo necesario para sentirse como en casa.'],
    ['assets/web/tera-134611.jpg','Habitación<br><em>doble</em>','Dos camas y un espacio sereno para descansar y compartir unos dias en el entorno del Tera.'],
    ['assets/web/tera-134753.jpg','Habitación<br><em>doble</em>','Un dormitorio acogedor para bajar el ritmo y dormir rodeado de la calma de Tera.']
  ];
  let current=0, locked=false, lastWheel=0, sectionActive=false, released=false;
  const image=document.querySelector('#room-image'),title=document.querySelector('#room-title'),description=document.querySelector('#room-description'),counter=document.querySelector('#room-current');
  function changeRoom(next){if(next<0||next>=rooms.length||locked)return;locked=true;showcase.classList.add('is-changing');setTimeout(()=>{current=next;image.src=rooms[current][0];title.innerHTML=rooms[current][1];description.textContent=rooms[current][2];counter.textContent=String(current+1).padStart(2,'0');image.alt=rooms[current][1].replace(/<[^>]*>/g,'')+' en El Balcón de Tera';showcase.classList.remove('is-changing');setTimeout(()=>locked=false,450)},350)}
  const sectionObserver=new IntersectionObserver(entries=>{const ratio=entries[0].intersectionRatio;if(ratio>.72){released=false;showcase.classList.remove('released');sectionActive=true}else if(ratio<.2){sectionActive=false}},{threshold:[0,.2,.72,1]});
  sectionObserver.observe(showcase);
  window.addEventListener('wheel',event=>{if(!sectionActive)return;const direction=event.deltaY>0?1:-1;const canMove=(direction>0&&current<rooms.length-1)||(direction<0&&current>0);if(canMove){event.preventDefault();event.stopPropagation();changeRoom(current+direction)}else{sectionActive=false;released=true;showcase.classList.add('released')}},{passive:false,capture:true});
  showcase.addEventListener('wheel',event=>{const now=Date.now();if(now-lastWheel<650)return;const direction=event.deltaY>0?1:-1;if((direction>0&&current<rooms.length-1)||(direction<0&&current>0)){event.preventDefault();lastWheel=now;changeRoom(current+direction)}},{passive:false});
  let startY=0;showcase.addEventListener('touchstart',e=>startY=e.touches[0].clientY,{passive:true});showcase.addEventListener('touchend',e=>{const delta=startY-e.changedTouches[0].clientY;if(Math.abs(delta)>40)changeRoom(current+(delta>0?1:-1))},{passive:true});
}

// Formulario de contacto: abre el correo del visitante con el mensaje ya escrito.
// (El envío directo "mailto" con method=post no funciona en la mayoría de navegadores.)
document.querySelectorAll('form[action^="mailto:"]').forEach(form=>form.addEventListener('submit',event=>{
  event.preventDefault();
  const to=form.getAttribute('action').replace('mailto:','');
  const d=new FormData(form);
  const subject=`Consulta web de ${d.get('nombre')}`;
  const body=`${d.get('mensaje')}\n\n${d.get('nombre')}\n${d.get('email')}`;
  window.location.href=`mailto:${to}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(body)}`;
}));

// Aviso legal y cookies: ventana en la primera visita. Solo guarda que se ha aceptado (dato técnico, sin seguimiento).
(()=>{const KEY='balcon-aviso-aceptado';let ok=false;try{ok=localStorage.getItem(KEY)==='1'}catch(e){}
if(ok)return;
const box=document.createElement('div');box.className='aviso-legal-popup';box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');box.setAttribute('aria-labelledby','aviso-titulo');
box.innerHTML='<p class="aviso-kicker">Antes de seguir</p><h2 id="aviso-titulo">Bienvenido a <em>El Balcón de Tera</em></h2><p>Al navegar por esta web aceptas nuestro <a href="aviso-legal.html">aviso legal</a>. No usamos cookies de seguimiento ni publicidad: solo recordamos que has leído este aviso. Más detalles en la <a href="politica-cookies.html">política de cookies</a>.</p><div class="aviso-actions"><a class="aviso-more" href="politica-privacidad.html">Privacidad</a><button type="button">Aceptar</button></div>';
document.body.appendChild(box);requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('is-visible')));
box.querySelector('button').addEventListener('click',()=>{try{localStorage.setItem(KEY,'1')}catch(e){}box.classList.remove('is-visible');setTimeout(()=>box.remove(),450)});})();
