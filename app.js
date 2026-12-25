{
const WHATSAPP = '51941987041';
const $ = id => document.getElementById(id);
const all = q => [...document.querySelectorAll(q)];
const calm = matchMedia('(prefers-reduced-motion: reduce)').matches;
const names = {}, first = {};
all('.svc').forEach(a => {
  names[a.id] = a.querySelector('h3').textContent;
  first[a.id] = { text: a.querySelector('.lead').textContent, job: a.querySelector('li').textContent };
});
names.otro = 'Otro trabajo';
first.otro = { text: 'Jardín, terraza o lo que haga falta. Descríbelo con tus palabras.', job: 'El que nos describas' };

// La casa: al tocar una habitación se enciende la luz y se marca el servicio.
const rooms = all('.room');
function light(key) {
  rooms.forEach(r => r.setAttribute('aria-pressed', r.dataset.s === key));
  document.querySelector('.house').classList.add('chosen');
  $('f-serv').textContent = names[key];
  $('f-det').textContent = first[key].job;
  $('f-use').setAttribute('href', '#r-' + (key === 'otro' ? 'terraza' : key));
}
const ayudas = {
  limpieza: 'número de ambientes, materiales delicados y si hay mascotas',
  electricidad: 'qué falla, desde cuándo y si afecta a toda la casa',
  gasfiteria: 'dónde está el problema y si el agua sigue saliendo',
  pintura: 'ambientes o metros aproximados y estado de las paredes',
  reparaciones: 'la lista de pendientes'
};
const avisos = {
  electricidad: 'Si ves chispas o hueles a quemado, corta la llave general si puedes hacerlo sin riesgo. Si hay fuego, sal y llama a los bomberos al 116.',
  gasfiteria: 'Si hay una fuga, cierra la llave general de agua y no uses tomacorrientes cerca de la zona mojada.'
};
const chosen = () => all('input[name=s]:checked').map(i => i.value);
function hints() {
  const c = chosen(), ay = c.map(k => ayudas[k]).filter(Boolean), av = c.map(k => avisos[k]).filter(Boolean);
  $('ayuda').textContent = (ay.length ? 'Nos ayuda saber: ' + ay.join('; ') + '.' : 'Una frase basta.') + ' Puedes agregar fotos en el chat.';
  $('aviso').textContent = av.join(' ');
  $('aviso').hidden = !av.length;
}
function check(key) {
  $('s-' + key).checked = true;
  $('done').hidden = true;
  hints();
}
rooms.forEach(r => r.addEventListener('click', () => {
  const key = r.dataset.s;
  light(key);
  const p = $('pick');
  p.replaceChildren(first[key].text + ' ');
  const a = document.createElement('a');
  a.href = key === 'otro' ? '#pedir' : '#' + key;
  a.textContent = key === 'otro' ? 'Contar qué necesito' : 'Ver ' + names[key].toLowerCase();
  if (key === 'otro') a.addEventListener('click', () => check(key));
  p.append(a);
}));
all('[data-pick]').forEach(a => a.addEventListener('click', () => { check(a.dataset.pick); light(a.dataset.pick); }));

// La solicitud: arma el mensaje y lo abre en WhatsApp. La página no guarda datos.
$('form').addEventListener('submit', e => {
  e.preventDefault();
  const val = id => $(id).value.trim();
  const falta = !chosen().length ? ['Elige al menos un servicio para continuar.', 's-limpieza']
    : !val('detalle') ? ['Cuéntanos en una frase qué necesitas.', 'detalle']
    : !val('zona') ? ['Indica tu distrito.', 'zona']
    : !val('nombre') ? ['Escribe tu nombre.', 'nombre']
    : !$('acepto').checked ? ['Acepta el uso de tus datos para continuar.', 'acepto'] : null;
  $('err').textContent = falta ? falta[0] : '';
  if (falta) { $('done').hidden = true; $(falta[1]).focus(); return; }
  const text = ['Hola, quiero solicitar un servicio.',
    'Servicio: ' + chosen().map(k => names[k]).join(', '),
    'Detalle: ' + val('detalle'),
    'Urgencia: ' + document.querySelector('input[name=u]:checked').value,
    `Distrito: ${val('zona')} (${val('tipo')})`,
    'Nombre: ' + val('nombre')].join('\n');
  $('msg').textContent = text;
  $('wa').href = `https://wa.me/${WHATSAPP}?text=${encodeURIComponent(text)}`;
  $('done').hidden = false;
  $('done').focus();
});
$('form').addEventListener('input', () => { $('done').hidden = true; $('err').textContent = ''; hints(); });
hints();

// Entradas al desplazarse. Sin script o con movimiento reducido, todo se ve igual.
if (!calm && 'IntersectionObserver' in window) {
  const items = all('.sechead>*,.svc .pic,.svc .txt>*,.other>*,.visit .two>div>*,.ficha,.process h2,.process li,.faq h2,.faq details,.ask .two>div>*,.ask form>*:not(.done):not(.err),footer .wrap>*');
  const seen = new IntersectionObserver(es => {
    let n = 0;
    es.forEach(x => { if (x.isIntersecting) { x.target.style.transitionDelay = Math.min(n++ * 70, 350) + 'ms'; x.target.classList.add('in'); seen.unobserve(x.target); } });
  }, { rootMargin: '0px 0px -6% 0px' });
  items.forEach(i => { i.classList.add('rise'); seen.observe(i); });
}
}
