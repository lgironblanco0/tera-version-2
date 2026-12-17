/* El Balcón de Tera · interacciones y animaciones (sin librerías) */
(()=>{
const d=document,root=d.documentElement;
root.classList.add('js');
const reduce=window.matchMedia('(prefers-reduced-motion: reduce)').matches;

/* --- Texto que rueda en botones y enlaces del menú --- */
d.querySelectorAll('[data-roll]').forEach(el=>{
  const text=el.textContent.trim();
  const wrap=d.createElement('span');wrap.className='roll';wrap.setAttribute('aria-hidden','true');
  [...text].forEach((c,i)=>{const s=d.createElement('span');s.textContent=c;s.style.setProperty('--i',i);wrap.appendChild(s)});
  const sr=d.createElement('span');sr.className='sr';sr.textContent=text;el.textContent='';el.append(sr,wrap);
});

/* --- Marca de la portada: letra a letra --- */
d.querySelectorAll('.wordmark').forEach(w=>{
  let n=0;
  w.querySelectorAll('.w').forEach(word=>{
    const t=word.textContent;word.textContent='';
    [...t].forEach(c=>{const s=d.createElement('span');s.className='ch';s.textContent=c;s.style.setProperty('--i',n++);word.appendChild(s)});
  });
});

/* --- Titulares: línea a línea (cada <br> crea una línea) --- */
d.querySelectorAll('.split-lines').forEach(h=>{
  const parts=h.innerHTML.split(/<br\s*\/?>/i);
  h.innerHTML=parts.map((p,i)=>`<span class="line"><span style="--i:${i}">${p}</span></span>`).join('');
});

/* --- Manifiesto: palabra a palabra --- */
const mani=d.querySelector('.manifesto p:not(.tag)');let words=[];
if(mani){
  mani.innerHTML=mani.textContent.trim().split(/\s+/).map(w=>`<span class="wd">${w}</span>`).join(' ');
  words=[...mani.querySelectorAll('.wd')];
}

/* --- Entradas al aparecer en pantalla --- */
const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('is-in');io.unobserve(e.target)}}),{threshold:.15,rootMargin:'0px 0px -6% 0px'});
d.querySelectorAll('.split-lines,.reveal,.unveil').forEach(el=>io.observe(el));

/* --- Marca gigante: ocupa todo el ancho disponible --- */
const fits=[...d.querySelectorAll('.wordmark,.footer-word')];
const fit=()=>fits.forEach(el=>{el.style.fontSize='';const base=parseFloat(getComputedStyle(el).fontSize);
  const r=d.createRange();r.selectNodeContents(el);const w=r.getBoundingClientRect().width;const avail=el.clientWidth;
  if(w>0&&avail>0)el.style.fontSize=(base*avail/w*.985).toFixed(2)+'px'});
fit();window.addEventListener('resize',fit);if(d.fonts&&d.fonts.ready)d.fonts.ready.then(fit);

/* Portada: arranca la secuencia de carga */
const start=()=>requestAnimationFrame(()=>d.body.classList.add('is-loaded'));
if(d.fonts&&d.fonts.ready){Promise.race([d.fonts.ready,new Promise(r=>setTimeout(r,900))]).then(start)}else start();

/* --- Cabecera: se oculta al bajar y aparece al subir --- */
const header=d.querySelector('.site-header');let lastY=window.scrollY;
const heroPhoto=d.querySelector('.hero-photo');
const parallax=[...d.querySelectorAll('[data-parallax]')];
const vh=()=>window.innerHeight;
let ticking=false;
function onScroll(){
  const y=window.scrollY;
  if(header){
    header.classList.toggle('is-solid',y>40);
    const hide=y>lastY&&y>300&&!d.body.classList.contains('menu-open');
    header.classList.toggle('is-hidden',hide);
  }
  lastY=y;
  if(!reduce){
    if(heroPhoto){ // la foto de portada se abre y se acerca al hacer scroll
      const r=heroPhoto.getBoundingClientRect();
      const p=Math.min(Math.max(1-(r.top/(vh()*.75)),0),1);
      heroPhoto.style.setProperty('--hx',(6*(1-p)).toFixed(2)+'%');
      heroPhoto.style.setProperty('--hs',(1.12-.12*p).toFixed(3));
    }
    parallax.forEach(m=>{
      const r=m.getBoundingClientRect();if(r.bottom<0||r.top>vh())return;
      const c=(r.top+r.height/2-vh()/2)/vh();
      m.querySelector('img').style.transform=`translate3d(0,${(c*-7).toFixed(2)}%,0)`;
    });
  }
  if(words.length){
    const r=mani.getBoundingClientRect();
    const p=reduce?1:Math.min(Math.max((vh()*.85-r.top)/(r.height+vh()*.35),0),1);
    const n=Math.round(p*words.length);
    words.forEach((w,i)=>w.classList.toggle('on',i<n));
  }
  ticking=false;
}
window.addEventListener('scroll',()=>{if(!ticking){ticking=true;requestAnimationFrame(onScroll)}},{passive:true});
window.addEventListener('resize',onScroll);onScroll();

/* --- Menú móvil a pantalla completa --- */
const toggle=d.querySelector('.menu-toggle'),nav=d.querySelector('.site-nav');
if(toggle&&nav){
  nav.querySelectorAll('a').forEach((a,i)=>a.style.setProperty('--i',i));
  const label=toggle.querySelector('.menu-label');
  const isOpen=()=>nav.classList.contains('is-open');
  const set=open=>{nav.classList.toggle('is-open',open);toggle.setAttribute('aria-expanded',String(open));d.body.classList.toggle('menu-open',open);if(label)label.textContent=open?'Cerrar':'Menú';if(open){header.classList.remove('is-hidden');const first=nav.querySelector('a');if(first)setTimeout(()=>first.focus({preventScroll:true}),60)}};
  toggle.addEventListener('click',()=>set(!isOpen()));
  nav.querySelectorAll('a').forEach(a=>a.addEventListener('click',()=>set(false)));
  // con el menú abierto, el tabulador se queda dentro del menú; Esc lo cierra y devuelve el foco al botón
  d.addEventListener('keydown',e=>{
    if(!isOpen())return;
    if(e.key==='Escape'){set(false);toggle.focus();return}
    if(e.key!=='Tab')return;
    const items=[...nav.querySelectorAll('a'),toggle];const i=items.indexOf(d.activeElement);
    if(e.shiftKey&&i<=0){e.preventDefault();items[items.length-1].focus()}
    else if(!e.shiftKey&&(i===-1||i===items.length-1)){e.preventDefault();items[0].focus()}
  });
  window.matchMedia('(min-width:1081px)').addEventListener('change',e=>{if(e.matches)set(false)});
}

/* --- Carrusel de habitaciones: flechas, arrastre y barra de progreso --- */
d.querySelectorAll('[data-carousel]').forEach(box=>{
  const track=box.querySelector('.track'),prev=box.querySelector('[data-prev]'),next=box.querySelector('[data-next]'),bar=box.querySelector('.progress');
  const step=()=>{const c=track.querySelector('.room');return c?c.getBoundingClientRect().width+parseFloat(getComputedStyle(track).columnGap||0):300};
  const update=()=>{const max=track.scrollWidth-track.clientWidth;const p=max>0?track.scrollLeft/max:1;
    if(bar)bar.style.setProperty('--p',(track.clientWidth/track.scrollWidth+(1-track.clientWidth/track.scrollWidth)*p).toFixed(3));
    if(prev)prev.disabled=track.scrollLeft<4;if(next)next.disabled=track.scrollLeft>max-4};
  // avanza o retrocede justo una habitación (calculado sobre la posición, para no saltarse ninguna)
  const go=dir=>{const s=step(),max=track.scrollWidth-track.clientWidth;let i=Math.round(track.scrollLeft/s);if(dir<0&&track.scrollLeft>=max-4)i=Math.ceil(max/s);
    track.scrollTo({left:Math.min(Math.max((i+dir)*s,0),max),behavior:reduce?'auto':'smooth'})};
  prev&&prev.addEventListener('click',()=>go(-1));
  next&&next.addEventListener('click',()=>go(1));
  track.addEventListener('scroll',update,{passive:true});window.addEventListener('resize',update);update();
  // arrastrar con el ratón (en táctil ya funciona el deslizamiento nativo)
  let down=false,sx=0,sl=0,moved=false;
  track.addEventListener('pointerdown',e=>{if(e.pointerType!=='mouse')return;down=true;moved=false;sx=e.clientX;sl=track.scrollLeft});
  window.addEventListener('pointermove',e=>{if(!down)return;const dx=e.clientX-sx;if(Math.abs(dx)>4){moved=true;track.classList.add('is-dragging')}track.scrollLeft=sl-dx});
  window.addEventListener('pointerup',()=>{if(!down)return;down=false;track.classList.remove('is-dragging');
    if(moved){const s=step();track.scrollTo({left:Math.round(track.scrollLeft/s)*s,behavior:'smooth'})}});
  track.addEventListener('dragstart',e=>e.preventDefault());
});

/* --- Tira de fotos: duplica el contenido para que el bucle no tenga cortes --- */
d.querySelectorAll('.marquee-track').forEach(t=>{const c=t.innerHTML;t.insertAdjacentHTML('beforeend',c);[...t.children].slice(t.children.length/2).forEach(n=>n.setAttribute('aria-hidden','true'))});

/* --- Formulario de contacto ---
   Los mensajes se envían al Gmail de la casa a través de FormSubmit (formsubmit.co).
   Para cambiar el destino basta con cambiar FORM_EMAIL. Si está vacío, el formulario
   abre el programa de correo del visitante con el mensaje ya escrito. */
const FORM_EMAIL='lgironblanco@gmail.com'; // PRUEBA. Tras activar FormSubmit, cambiar por el código alias que envían (así el email no queda a la vista)
d.querySelectorAll('form.form').forEach(form=>{
  const status=form.querySelector('.form-status'),btn=form.querySelector('button[type="submit"]');
  const show=(msg,type)=>{if(!status)return;status.hidden=false;status.className='form-status is-'+type;status.innerHTML=msg};
  const mailto=f=>{const to=(form.getAttribute('action')||'').replace('mailto:','')||'hola@elbalcondetera.com';
    window.location.href=`mailto:${to}?subject=${encodeURIComponent('Consulta web de '+f.get('nombre'))}&body=${encodeURIComponent(`${f.get('mensaje')}\n\n${f.get('nombre')}\n${f.get('email')}`)}`};
  form.addEventListener('submit',async e=>{
    e.preventDefault();const f=new FormData(form);
    if(f.get('_honey'))return; // trampa para robots de spam
    if(!FORM_EMAIL){mailto(f);show('Se abrirá tu programa de correo con el mensaje ya escrito: solo tienes que enviarlo. Si no se abre, escríbenos directamente a <a href="mailto:hola@elbalcondetera.com">hola@elbalcondetera.com</a>.','info');return}
    f.append('_subject',`Nueva consulta web de ${f.get('nombre')}`);f.append('_template','table');f.append('_captcha','false');f.append('_replyto',f.get('email'));
    btn.disabled=true;btn.classList.add('is-sending');show('Enviando tu mensaje…','sending');
    try{
      const r=await fetch(`https://formsubmit.co/ajax/${FORM_EMAIL}`,{method:'POST',headers:{Accept:'application/json'},body:f});
      const j=await r.json().catch(()=>({}));
      if(!r.ok||String(j.success)!=='true')throw new Error(j.message||('HTTP '+r.status));
      form.reset();show('<strong>¡Gracias! Hemos recibido tu mensaje.</strong> Te responderemos lo antes posible.','ok');
    }catch(err){
      const why=String(err&&err.message||err);console.warn('Formulario: FormSubmit respondió:',why);
      const esc=t=>t.replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
      show(`No hemos podido enviar el mensaje. <a href="#" data-mailto>Envíalo desde tu correo</a> (se abre ya escrito) o escríbenos a <a href="mailto:hola@elbalcondetera.com">hola@elbalcondetera.com</a>.<small class="form-why">Detalle técnico: ${esc(why)}</small>`,'error');
      status.querySelector('[data-mailto]')?.addEventListener('click',ev=>{ev.preventDefault();mailto(f)});
    }finally{btn.disabled=false;btn.classList.remove('is-sending')}
  });
});

/* --- Botón flotante de WhatsApp ---
   Poner aquí el número con prefijo de país y sin espacios ni '+', p. ej. '34600111222'.
   Mientras esté vacío, el botón no aparece. */
const WHATSAPP='34643991757'; // número de Luis, de prueba
if(WHATSAPP){
  const wa=d.createElement('a');wa.className='wa-float';wa.target='_blank';wa.rel='noopener';
  wa.href=`https://wa.me/${WHATSAPP}?text=${encodeURIComponent('Hola, os escribo desde la web de El Balcón de Tera. ')}`;
  wa.setAttribute('aria-label','Escríbenos por WhatsApp');
  wa.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path fill="currentColor" d="M12 2a10 10 0 0 0-8.6 15.1L2 22l5-1.3A10 10 0 1 0 12 2zm0 18.2a8.2 8.2 0 0 1-4.2-1.2l-.3-.2-3 .8.8-2.9-.2-.3A8.2 8.2 0 1 1 12 20.2zm4.5-6.1c-.2-.1-1.5-.7-1.7-.8-.2-.1-.4-.1-.6.1l-.8 1c-.1.2-.3.2-.5.1a6.7 6.7 0 0 1-3.3-2.9c-.2-.4.2-.4.7-1.3.1-.2 0-.3 0-.4l-.8-1.8c-.2-.5-.4-.4-.6-.4h-.5a1 1 0 0 0-.7.3 3 3 0 0 0-.9 2.2 5.2 5.2 0 0 0 1.1 2.7 11.8 11.8 0 0 0 4.5 4c1.7.7 2.3.8 3.2.6.5-.1 1.5-.6 1.7-1.2.2-.6.2-1.1.2-1.2-.1-.1-.3-.2-.5-.3z"/></svg><span>WhatsApp</span>';
  d.body.appendChild(wa);
}

/* --- Índice de las páginas legales: plegado en móvil --- */
const toc=d.querySelector('.legal-toc');if(toc&&window.matchMedia('(max-width:700px)').matches)toc.open=false;

/* --- Aviso legal y cookies en la primera visita (solo guarda que se ha aceptado) --- */
(()=>{const KEY='balcon-aviso-aceptado';let ok=false;try{ok=localStorage.getItem(KEY)==='1'}catch(e){}
if(ok)return;
const box=d.createElement('div');box.className='aviso-legal-popup';box.setAttribute('role','dialog');box.setAttribute('aria-live','polite');box.setAttribute('aria-labelledby','aviso-titulo');
box.innerHTML='<h2 id="aviso-titulo">Antes de seguir</h2><p>Al navegar por esta web aceptas nuestro <a href="aviso-legal.html">aviso legal</a>. No usamos cookies de seguimiento ni publicidad: solo recordamos que has leído este aviso. Más detalles en la <a href="politica-cookies.html">política de cookies</a>.</p><div class="aviso-actions"><button type="button" class="btn btn-yellow">Aceptar</button><a class="aviso-more" href="politica-privacidad.html">Privacidad</a></div>';
d.body.appendChild(box);requestAnimationFrame(()=>requestAnimationFrame(()=>box.classList.add('is-visible')));
box.querySelector('button').addEventListener('click',()=>{try{localStorage.setItem(KEY,'1')}catch(e){}box.classList.remove('is-visible');setTimeout(()=>box.remove(),450)});})();
})();
