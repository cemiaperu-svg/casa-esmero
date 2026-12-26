{
const WHATSAPP = '51941987041';
const $ = id => document.getElementById(id);
const all = q => [...document.querySelectorAll(q)];
const names = {};
all('.svc').forEach(d => { names[d.id] = d.querySelector('h3').textContent; });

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
all('[data-pick]').forEach(a => a.addEventListener('click', () => check(a.dataset.pick)));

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

// Menú en pantallas pequeñas.
const menu = $('menu'), nav = $('nav');
function abrir(si) { menu.setAttribute('aria-expanded', si); nav.classList.toggle('open', si); }
menu.addEventListener('click', () => abrir(menu.getAttribute('aria-expanded') !== 'true'));
nav.addEventListener('click', e => { if (e.target.closest('a')) abrir(false); });
document.addEventListener('click', e => { if (!e.target.closest('.top')) abrir(false); });
document.addEventListener('keydown', e => { if (e.key === 'Escape' && nav.classList.contains('open')) { abrir(false); menu.focus(); } });
}
