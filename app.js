/* Agenda de citas · Versión de muestra · Koru Studio
   Los datos se guardan solo en este navegador (localStorage). Los correos son simulados. */
(function () {
  'use strict';

  const CLAVE = 'koru-agenda-demo-v1';
  const METODOS = ['Efectivo', 'Nequi', 'Daviplata', 'Transferencia', 'Tarjeta'];
  const DIAS = ['Domingo', 'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'];
  const MESES = ['Enero', 'Febrero', 'Marzo', 'Abril', 'Mayo', 'Junio', 'Julio', 'Agosto', 'Septiembre', 'Octubre', 'Noviembre', 'Diciembre'];
  const MAX_ESTILISTAS = 3;
  const PASO = 15; // minutos entre horarios posibles
  const H_INI = 7 * 60, H_FIN = 20 * 60, PX = 1.6; // calendario: 7 a. m. a 8 p. m., 1,3 px por minuto

  /* ---------- Utilidades ---------- */
  const $ = (s, el = document) => el.querySelector(s);
  const esc = (t) => String(t ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
  const plata = (n) => '$' + Math.round(n || 0).toLocaleString('es-CO');
  const uid = () => Math.random().toString(36).slice(2, 10) + Date.now().toString(36).slice(-4);
  function fechaISO(d) { const z = (n) => String(n).padStart(2, '0'); return `${d.getFullYear()}-${z(d.getMonth() + 1)}-${z(d.getDate())}`; }
  const hoyISO = () => fechaISO(new Date());
  const sumarDias = (iso, n) => { const d = new Date(iso + 'T12:00'); d.setDate(d.getDate() + n); return fechaISO(d); };
  const diaSemana = (iso) => new Date(iso + 'T12:00').getDay();
  const mayus = (t) => t.charAt(0).toUpperCase() + t.slice(1);
  const fechaLarga = (iso) => mayus(new Date(iso + 'T12:00').toLocaleDateString('es-CO', { weekday: 'long', day: 'numeric', month: 'long' }));
  const fechaCorta = (iso) => mayus(new Date(iso + 'T12:00').toLocaleDateString('es-CO', { weekday: 'short', day: 'numeric', month: 'short' }));
  const aMin = (h) => { const [a, b] = h.split(':').map(Number); return a * 60 + b; };
  const aHora = (m) => `${String(Math.floor(m / 60)).padStart(2, '0')}:${String(m % 60).padStart(2, '0')}`;
  const hora12 = (h) => { const m = typeof h === 'number' ? h : aMin(h); let H = Math.floor(m / 60); const M = m % 60; const s = H >= 12 ? 'p. m.' : 'a. m.'; H = H % 12 || 12; return `${H}:${String(M).padStart(2, '0')} ${s}`; };
  const ahoraMin = () => { const d = new Date(); return d.getHours() * 60 + d.getMinutes(); };
  const num = (v) => { const n = Number(String(v).replace(/[^\d.-]/g, '')); return isFinite(n) ? n : 0; };
  const duracionTxt = (m) => m < 60 ? `${m} min` : `${Math.floor(m / 60)} h${m % 60 ? ' ' + (m % 60) + ' min' : ''}`;

  const IC = {
    inicio: '<path d="M3 11l9-7 9 7"/><path d="M5 10v10h14V10"/>',
    agenda: '<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 3v4M16 3v4"/>',
    clientes: '<circle cx="9" cy="8" r="3.5"/><path d="M2.5 20c1-3.5 3.5-5 6.5-5s5.5 1.5 6.5 5"/><circle cx="17" cy="9" r="2.5"/><path d="M16 14.5c2.5 0 4.5 1.5 5.5 4"/>',
    caja: '<rect x="3" y="6" width="18" height="13" rx="2"/><path d="M3 10h18M7 15h3"/>',
    mas: '<circle cx="5" cy="12" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="19" cy="12" r="1.6"/>',
    servicios: '<path d="M6 3l5 9M18 3l-5 9"/><circle cx="7" cy="17" r="3"/><circle cx="17" cy="17" r="3"/>',
    equipo: '<circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/>',
    bloqueo: '<circle cx="12" cy="12" r="9"/><path d="M6 6l12 12"/>',
    correo: '<rect x="3" y="5" width="18" height="14" rx="2"/><path d="M3 7l9 6 9-6"/>',
    enlace: '<path d="M10 14a4 4 0 005.7 0l3-3a4 4 0 00-5.7-5.7l-1 1"/><path d="M14 10a4 4 0 00-5.7 0l-3 3a4 4 0 005.7 5.7l1-1"/>',
    salir: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
    reiniciar: '<path d="M4 12a8 8 0 0114-5.3L20 9M20 4v5h-5M20 12a8 8 0 01-14 5.3L4 15M4 20v-5h5"/>',
    cerrar: '<path d="M6 6l12 12M18 6L6 18"/>',
    mas2: '<path d="M12 5v14M5 12h14"/>',
    izq: '<path d="M15 6l-6 6 6 6"/>',
    der: '<path d="M9 6l6 6-6 6"/>',
    check: '<path d="M5 12.5l4.5 4.5L19 7.5"/>',
    reloj: '<circle cx="12" cy="12" r="9"/><path d="M12 7v5l3 2"/>',
    descarga: '<path d="M12 4v11M7 10l5 5 5-5M5 20h14"/>',
    whatsapp: '<path d="M21 11.5a8.4 8.4 0 01-12.4 7.4L3 21l2.1-5.4A8.4 8.4 0 1121 11.5z"/>',
    lugar: '<path d="M12 21s-7-6.2-7-11.5a7 7 0 0114 0C19 14.8 12 21 12 21z"/><circle cx="12" cy="9.5" r="2.5"/>',
    estrella: '<path d="M12 3l2.6 5.6 6.1.7-4.5 4.2 1.2 6L12 16.6 6.6 19.5l1.2-6L3.3 9.3l6.1-.7z"/>',
    tijera: '<circle cx="6" cy="6" r="3"/><circle cx="6" cy="18" r="3"/><path d="M8.1 8.1L20 20M8.1 15.9L20 4"/>',
    editar: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M14 6l4 4"/>',
  };
  const ic = (n) => `<svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${IC[n] || ''}</svg>`;

  /* ---------- Datos de muestra ---------- */
  function horarioBase(descanso, ini, fin) {
    const h = {};
    for (let d = 0; d < 7; d++) h[d] = { activo: d !== 0 && d !== descanso, ini, fin: d === 6 ? '16:00' : fin, almIni: '13:00', almFin: '14:00' };
    return h;
  }
  function semilla() {
    const negocio = { nombre: 'Salón Aurora', inicial: 'A', ciudad: 'Bogotá', direccion: 'Calle 72 # 15-30, Bogotá', whatsapp: '573001234567', correos: ['citas@salonaurora.co', 'paola@salonaurora.co'] };
    const equipo = [
      { id: 'e1', nombre: 'Valentina', color: '#2563eb', correo: 'valentina@salonaurora.co', horario: horarioBase(2, '09:00', '18:00') },
      { id: 'e2', nombre: 'Sebastián', color: '#0d9488', correo: 'sebastian@salonaurora.co', horario: horarioBase(1, '10:00', '19:00') },
      { id: 'e3', nombre: 'Daniela', color: '#c2410c', correo: 'daniela@salonaurora.co', horario: horarioBase(3, '08:00', '17:00') },
    ];
    const servicios = [
      { id: 's1', nombre: 'Corte de cabello mujer', duracion: 45, precio: 35000, estilistas: ['e1', 'e3'] },
      { id: 's2', nombre: 'Corte de cabello hombre', duracion: 30, precio: 20000, estilistas: ['e2'] },
      { id: 's3', nombre: 'Arreglo de barba', duracion: 20, precio: 12000, estilistas: ['e2'] },
      { id: 's4', nombre: 'Cepillado', duracion: 40, precio: 30000, estilistas: ['e1', 'e3'] },
      { id: 's5', nombre: 'Tinte completo', duracion: 120, precio: 120000, estilistas: ['e1'] },
      { id: 's6', nombre: 'Manicure', duracion: 45, precio: 25000, estilistas: ['e3'] },
      { id: 's7', nombre: 'Pedicure', duracion: 60, precio: 30000, estilistas: ['e3'] },
      { id: 's8', nombre: 'Diseño de cejas', duracion: 20, precio: 15000, estilistas: ['e1', 'e3'] },
    ];
    const nombres = ['Laura Gómez', 'Camilo Rojas', 'Natalia Pérez', 'Andrés Castro', 'Juliana Díaz', 'Felipe Moreno', 'Carolina Ruiz', 'Santiago López', 'Mariana Torres', 'Daniel Vargas', 'Paula Herrera', 'Juan Pablo Ortiz', 'Isabella Ramírez', 'Mateo Jiménez', 'Valeria Suárez', 'Sofía Quintero', 'Alejandro Peña', 'Gabriela Mejía', 'Nicolás Cárdenas', 'Manuela Ríos', 'Tatiana Silva', 'David Muñoz', 'Lorena Cruz', 'Esteban Navarro', 'Angélica Rincón', 'Kevin Gutiérrez', 'Diana Salazar', 'Sergio Medina', 'Catalina Parra', 'Jorge Molina'];
    const clientes = nombres.map((n, i) => ({ id: 'c' + (i + 1), nombre: n, tel: '3' + String(100000000 + i * 7919137).slice(0, 9), correo: n.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '').split(' ').join('.') + '@correo.com' }));
    let s = 7; const r = () => ((s = (s * 9301 + 49297) % 233280) / 233280);
    const citas = []; const hoy = hoyISO(); const ahora = ahoraMin();
    for (let d = -364; d <= 10; d++) {
      const fecha = sumarDias(hoy, d); const ds = diaSemana(fecha);
      equipo.forEach((e) => {
        const h = e.horario[ds]; if (!h.activo) return;
        const sus = servicios.filter((x) => x.estilistas.includes(e.id));
        const ocup = d > 0 ? 0.25 + r() * 0.25 : 0.45 + r() * 0.35;
        let t = aMin(h.ini); const fin = aMin(h.fin), a1 = aMin(h.almIni), a2 = aMin(h.almFin);
        while (t < fin) {
          if (t >= a1 && t < a2) { t = a2; continue; }
          if (r() > ocup) { t += 30; continue; }
          const sv = sus[Math.floor(r() * sus.length)];
          const tf = t + sv.duracion;
          if (tf > fin || (t < a1 && tf > a1)) { t += 15; continue; }
          const c = clientes[Math.floor(r() * clientes.length)];
          const cita = { id: uid(), eid: e.id, sid: sv.id, fecha, ini: aHora(t), fin: aHora(tf), cid: c.id, estado: 'reservada', origen: r() < 0.6 ? 'cliente' : 'local' };
          const pasada = d < 0 || (d === 0 && tf <= ahora);
          if (pasada) {
            const x = r();
            if (x < 0.88) { cita.estado = 'atendida'; cita.cobrado = sv.precio + (r() < 0.2 ? 5000 : 0); const y = r(); cita.metodo = y < 0.45 ? 'Efectivo' : y < 0.7 ? 'Nequi' : y < 0.82 ? 'Daviplata' : y < 0.93 ? 'Tarjeta' : 'Transferencia'; }
            else if (x < 0.94) cita.estado = 'novino'; else cita.estado = 'cancelada';
          }
          citas.push(cita);
          t = tf;
        }
      });
    }
    const bloqueos = [
      { id: 'b1', eid: 'e1', fecha: sumarDias(hoy, 3), ini: '', fin: '', motivo: 'Cita médica' },
      { id: 'b2', eid: 'e3', fecha: sumarDias(hoy, 1), ini: '15:00', fin: '17:00', motivo: 'Diligencia personal' },
    ];
    const correos = [];
    const ultimas = citas.filter((c) => c.estado === 'reservada' && c.origen === 'cliente').slice(0, 3);
    ultimas.forEach((c, i) => { const f = new Date(); f.setMinutes(f.getMinutes() - 40 * (i + 1)); registrarCorreos(c, { negocio, equipo, servicios, clientes, correos }, f.toISOString()); });
    return { negocio, equipo, servicios, clientes, citas, bloqueos, correos };
  }

  /* ---------- Correos (simulados) ---------- */
  function registrarCorreos(c, base, cuando) {
    const B = base || db;
    const sv = B.servicios.find((x) => x.id === c.sid), e = B.equipo.find((x) => x.id === c.eid), cl = B.clientes.find((x) => x.id === c.cid);
    const fecha = cuando || new Date().toISOString();
    const detalle = `${fechaLarga(c.fecha)} a las ${hora12(c.ini)}\nServicio: ${sv.nombre} (${duracionTxt(sv.duracion)})\nCon: ${e.nombre}\nPrecio aproximado: desde ${plata(sv.precio)}`;
    B.correos.unshift({ id: uid(), fecha, para: [cl.correo], asunto: `Tu cita en ${B.negocio.nombre} quedó reservada`, cuerpo: `Hola, ${cl.nombre.split(' ')[0]}:\n\nTu cita quedó reservada.\n\n${detalle}\nDirección: ${B.negocio.direccion}\n\nSi necesitas cambiarla, escríbenos por WhatsApp.\n\n${B.negocio.nombre}` });
    B.correos.unshift({ id: uid(), fecha, para: [...B.negocio.correos, e.correo], asunto: `Nueva cita: ${cl.nombre} · ${fechaCorta(c.fecha)} ${hora12(c.ini)}`, cuerpo: `Entró una nueva cita.\n\nCliente: ${cl.nombre}\nCelular: ${cl.tel}\nCorreo: ${cl.correo}\n\n${detalle}\n\nReservó: ${c.origen === 'cliente' ? 'el cliente, desde el link' : 'el salón'}` });
    B.correos = B.correos.slice(0, 60);
  }

  let db = cargar();
  function cargar() { try { const t = localStorage.getItem(CLAVE); if (t) return JSON.parse(t); } catch (e) {} const d = semilla(); try { localStorage.setItem(CLAVE, JSON.stringify(d)); } catch (e) {} return d; }
  function guardar() { cache = null; try { localStorage.setItem(CLAVE, JSON.stringify(db)); } catch (e) { toast('No se pudo guardar en este navegador', true); } }
  let sesion = null;
  try { sesion = JSON.parse(localStorage.getItem(CLAVE + '-sesion')); } catch (e) {}
  const esAdmin = () => sesion && sesion.rol === 'admin';

  /* ---------- Cálculos ---------- */
  const servicio = (id) => db.servicios.find((x) => x.id === id);
  const estilista = (id) => db.equipo.find((x) => x.id === id);
  const cliente = (id) => db.clientes.find((x) => x.id === id);
  let cache = null;
  function porDia() { if (cache) return cache; cache = {}; db.citas.forEach((c) => { (cache[c.fecha] = cache[c.fecha] || []).push(c); }); return cache; }
  const citasDe = (fecha, eid) => (porDia()[fecha] || []).filter((c) => !eid || c.eid === eid);
  const visibles = () => esAdmin() ? db.equipo : db.equipo.filter((e) => e.id === sesion.eid);
  const ESTADOS = { reservada: ['Reservada', 'etq--azul'], atendida: ['Atendida', 'etq--ok'], novino: ['No vino', 'etq--agotado'], cancelada: ['Cancelada', 'etq--bajo'] };
  const etqEstado = (c) => `<span class="etq ${ESTADOS[c.estado][1]}">${ESTADOS[c.estado][0]}</span>`;

  /* Tramos ocupados de un estilista en un día: fuera de horario, almuerzo, bloqueos y citas */
  function ocupado(eid, fecha, ignorar) {
    const e = estilista(eid); const h = e.horario[diaSemana(fecha)];
    if (!h.activo) return { cerrado: true, tramos: [] };
    const b = db.bloqueos.filter((x) => x.eid === eid && x.fecha === fecha);
    if (b.some((x) => !x.ini)) return { cerrado: true, bloqueado: b.find((x) => !x.ini).motivo, tramos: [] };
    const tramos = [[aMin(h.almIni), aMin(h.almFin)], ...b.map((x) => [aMin(x.ini), aMin(x.fin)]), ...citasDe(fecha, eid).filter((c) => c.estado !== 'cancelada' && c.id !== ignorar).map((c) => [aMin(c.ini), aMin(c.fin)])];
    return { cerrado: false, ini: aMin(h.ini), fin: aMin(h.fin), tramos };
  }
  function horasLibres(eid, fecha, dur, ignorar) {
    const o = ocupado(eid, fecha, ignorar); if (o.cerrado) return [];
    const out = []; const hoy = fecha === hoyISO(); const ya = ahoraMin();
    for (let t = o.ini; t + dur <= o.fin; t += PASO) {
      if (hoy && t <= ya) continue;
      if (o.tramos.some(([a, b]) => t < b && t + dur > a)) continue;
      out.push(t);
    }
    return out;
  }
  function resumenCitas(lista) {
    const at = lista.filter((c) => c.estado === 'atendida');
    const por = {}; METODOS.forEach((m) => (por[m] = 0)); at.forEach((c) => (por[c.metodo] = (por[c.metodo] || 0) + (c.cobrado || 0)));
    return { total: at.reduce((a, c) => a + (c.cobrado || 0), 0), atendidas: at.length, novino: lista.filter((c) => c.estado === 'novino').length, canceladas: lista.filter((c) => c.estado === 'cancelada').length, reservadas: lista.filter((c) => c.estado === 'reservada').length, por };
  }

  /* ---------- Estado de pantalla ---------- */
  let vistaAgenda = { fecha: hoyISO(), modo: 'dia', eid: '' };
  let cajaVista = { pestana: 'hoy', mes: hoyISO().slice(0, 7), anio: hoyISO().slice(0, 4) };
  let reserva = null; // pasos de la reserva pública
  let buscaCli = '';

  /* ---------- Render ---------- */
  const app = $('#app');
  const ruta = () => (location.hash.replace('#', '') || 'inicio').split('/');
  function render() {
    const [r] = ruta();
    if (r === 'reservar') { app.innerHTML = aviso() + vistaReservar(); return; }
    if (!sesion) { app.innerHTML = vistaIngreso(); return; }
    const vistas = { inicio: vistaInicio, agenda: vistaAgenda2, clientes: vistaClientes, caja: vistaCaja, mas: vistaMas, servicios: vistaServicios, equipo: vistaEquipo, bloqueos: vistaBloqueos, correos: vistaCorreos };
    const soloAdmin = ['clientes', 'caja', 'servicios', 'equipo', 'correos'];
    let v = vistas[r] || vistaInicio;
    if (soloAdmin.includes(r) && !esAdmin()) v = vistaInicio;
    app.innerHTML = aviso() + `<div class="marco">${lateral(r)}<div class="cuerpo">${barra()}<main class="contenido">${v()}</main><p class="firma">Hecho por Koru Studio</p></div></div>${nav(r)}`;
    if (r === 'agenda') { const sc = $('.cal'); const ah = $('.cal__ahora'); if (sc) sc.scrollTop = ah ? Math.max(0, ah.offsetTop - 120) : (8 * 60 - H_INI) * PX; }
  }
  const aviso = () => `<div class="demo">Versión de muestra · Datos inventados · Los correos son simulados <button data-a="reiniciar">Reiniciar</button></div>`;
  function enlaces() {
    const base = [['inicio', 'Inicio', 'inicio'], ['agenda', 'Agenda', 'agenda']];
    if (esAdmin()) base.push(['clientes', 'Clientes', 'clientes'], ['caja', 'Caja y reportes', 'caja'], ['servicios', 'Servicios', 'servicios'], ['equipo', 'Equipo y horarios', 'equipo']);
    base.push(['bloqueos', esAdmin() ? 'Bloqueos' : 'Mis bloqueos', 'bloqueo']);
    if (esAdmin()) base.push(['correos', 'Correos enviados', 'correo']);
    return base;
  }
  function lateral(r) {
    return `<aside class="lateral"><div class="lateral__tienda"><span class="barra__logo">${db.negocio.inicial}</span><span class="barra__nombre">${esc(db.negocio.nombre)}<small>Agenda de citas</small></span></div>${enlaces().map(([k, t, i]) => `<a href="#${k}" class="${r === k ? 'activo' : ''}">${ic(i)} ${t}</a>`).join('')}<a href="#reservar">${ic('enlace')} Link de reservas</a><a href="#" data-a="salir">${ic('salir')} Cambiar usuario</a><p class="lateral__pie">Hecho por Koru Studio</p></aside>`;
  }
  const barra = () => `<header class="barra"><div class="barra__tienda"><span class="barra__logo">${db.negocio.inicial}</span><span class="barra__nombre">${esc(db.negocio.nombre)}<small>Agenda de citas</small></span></div><span class="chip-rol">${esc(sesion.nombre)} · ${esAdmin() ? 'Administradora' : 'Estilista'}</span></header>`;
  function nav(r) {
    const k = esAdmin() ? [['inicio', 'Inicio'], ['agenda', 'Agenda'], ['clientes', 'Clientes'], ['caja', 'Caja'], ['mas', 'Más']] : [['inicio', 'Inicio'], ['agenda', 'Agenda'], ['bloqueos', 'Bloqueos'], ['mas', 'Más']];
    const act = ['servicios', 'equipo', 'correos', ...(esAdmin() ? ['bloqueos'] : [])].includes(r) ? 'mas' : r;
    return `<nav class="nav" style="grid-template-columns:repeat(${k.length},1fr)" aria-label="Menú">${k.map(([x, t]) => `<a href="#${x}" class="${act === x ? 'activo' : ''}">${ic(x === 'bloqueos' ? 'bloqueo' : x)}${t}</a>`).join('')}</nav>`;
  }

  /* ---------- Ingreso ---------- */
  function vistaIngreso() {
    return `<div class="ingreso"><div class="ingreso__caja">
      <div class="ingreso__logo">${db.negocio.inicial}</div>
      <h1>${esc(db.negocio.nombre)}</h1>
      <p>Agenda de citas. Escoge cómo quieres entrar a la muestra:</p>
      <a class="boton boton--naranja boton--bloque" href="#reservar" style="margin-bottom:16px">${ic('agenda')} Soy cliente: quiero reservar</a>
      <p style="margin:0 0 10px;font-weight:700;color:var(--texto)">Entrar como el salón (4 usuarios)</p>
      <div class="ingreso__roles">
        <button class="rol" data-a="entrar" data-rol="admin"><span class="rol__ic">${ic('equipo')}</span><span><strong>Paola · Administradora</strong><span>Ve las agendas de todos, servicios, caja y reportes</span></span></button>
        ${db.equipo.map((e) => `<button class="rol" data-a="entrar" data-rol="estilista" data-id="${e.id}"><span class="rol__ic" style="background:${e.color};color:#fff;font-weight:700;font-size:1.2rem">${esc(e.nombre.charAt(0))}</span><span><strong>${esc(e.nombre)} · Estilista</strong><span>Ve solo su agenda y sus citas</span></span></button>`).join('')}
      </div>
      <p class="ingreso__firma">Versión de muestra hecha por Koru Studio</p>
    </div></div>`;
  }

  /* ---------- Inicio ---------- */
  function vistaInicio() {
    const hoy = hoyISO(); const eq = visibles();
    const lista = eq.flatMap((e) => citasDe(hoy, e.id));
    const R = resumenCitas(lista); const ya = ahoraMin();
    const prox = lista.filter((c) => c.estado === 'reservada' && aMin(c.fin) >= ya).sort((a, b) => a.ini.localeCompare(b.ini)).slice(0, 6);
    const manana = eq.flatMap((e) => citasDe(sumarDias(hoy, 1), e.id)).filter((c) => c.estado === 'reservada').length;
    return `<div class="titulo"><div><h1>¡Hola, ${esc(sesion.nombre)}!</h1><p>${fechaLarga(hoy)}</p></div><button class="boton boton--naranja" data-a="nueva-cita">${ic('mas2')} Agendar cita</button></div>
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Citas hoy</span><strong>${lista.filter((c) => c.estado !== 'cancelada').length}</strong><small>${R.reservadas} por atender</small></div>
        <div class="dato"><span>${esAdmin() ? 'Cobrado hoy' : 'Atendidas hoy'}</span><strong>${esAdmin() ? plata(R.total) : R.atendidas}</strong><small>${R.atendidas} atendidas</small></div>
        <div class="dato"><span>Mañana</span><strong>${manana}</strong><small>citas reservadas</small></div>
        <div class="dato"><span>No llegaron hoy</span><strong>${R.novino}</strong></div>
      </div>
      <div class="dos-col">
        <section class="caja"><div class="caja__cab"><h2>Próximas citas de hoy</h2><a href="#agenda">Ver agenda</a></div>
          <ul class="lista">${prox.map(filaCita).join('') || '<li class="vacio">No hay más citas por hoy</li>'}</ul></section>
        ${esAdmin() ? `<section class="caja"><div class="caja__cab"><h2>Ocupación de hoy</h2></div><ul class="lista">${db.equipo.map((e) => { const o = ocupado(e.id, hoy); const cs = citasDe(hoy, e.id).filter((c) => c.estado !== 'cancelada'); const min = cs.reduce((a, c) => a + aMin(c.fin) - aMin(c.ini), 0); const disp = o.cerrado ? 0 : (o.fin - o.ini - 60); const pct = disp ? Math.round((min / disp) * 100) : 0; return `<li class="fila"><span class="avatar" style="background:${e.color};color:#fff">${esc(e.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(e.nombre)}</strong><small>${o.cerrado ? (o.bloqueado ? 'Bloqueado: ' + esc(o.bloqueado) : 'Descansa hoy') : `${cs.length} citas · ${hora12(o.ini)} a ${hora12(o.fin)}`}</small><div class="ocupa"><div style="width:${pct}%;background:${e.color}"></div></div></div><div class="fila__valor">${o.cerrado ? '—' : pct + '%'}</div></li>`; }).join('')}</ul></section>`
        : `<section class="caja"><div class="caja__cab"><h2>Mi horario de hoy</h2></div>${(() => { const o = ocupado(sesion.eid, hoy); const e = estilista(sesion.eid); const h = e.horario[diaSemana(hoy)]; return o.cerrado ? `<p class="vacio">${o.bloqueado ? 'Día bloqueado: ' + esc(o.bloqueado) : 'Hoy descansas'}</p>` : `<ul class="lista"><li class="fila"><div class="fila__info"><strong>Entrada y salida</strong></div><div class="fila__valor">${hora12(h.ini)} – ${hora12(h.fin)}</div></li><li class="fila"><div class="fila__info"><strong>Almuerzo</strong></div><div class="fila__valor">${hora12(h.almIni)} – ${hora12(h.almFin)}</div></li></ul>`; })()}</section>`}
      </div>`;
  }
  function filaCita(c) {
    const sv = servicio(c.sid), e = estilista(c.eid), cl = cliente(c.cid);
    return `<li><button class="fila" data-a="ver-cita" data-id="${c.id}"><span class="avatar avatar--hora" style="background:${e.color}1f;color:${e.color}">${hora12(c.ini).split(' ')[0]}<small>${hora12(c.ini).split(' ').slice(1).join(' ')}</small></span><div class="fila__info"><strong>${esc(cl.nombre)}</strong><small>${esc(sv.nombre)} · ${esc(e.nombre)} · ${hora12(c.ini)}</small></div><div class="fila__valor">${etqEstado(c)}</div></button></li>`;
  }

  /* ---------- Agenda (calendario tipo columnas) ---------- */
  function vistaAgenda2() {
    const v = vistaAgenda; const eq = visibles();
    if (!esAdmin()) v.eid = sesion.eid;
    const titulo = v.modo === 'dia' ? fechaLarga(v.fecha) : (() => { const ini = inicioSemana(v.fecha); return `Semana del ${fechaCorta(ini)} al ${fechaCorta(sumarDias(ini, 6))}`; })();
    const controles = `<div class="cal-controles">
      <div class="cal-nav"><button class="cerrar" data-a="cal-mover" data-n="-1" aria-label="Anterior">${ic('izq')}</button><button class="boton boton--claro boton--chico" data-a="cal-hoy">Hoy</button><button class="cerrar" data-a="cal-mover" data-n="1" aria-label="Siguiente">${ic('der')}</button><input type="date" id="cal-fecha" value="${v.fecha}" aria-label="Ir a una fecha"></div>
      <div class="pestanas" style="margin:0"><button class="pestana ${v.modo === 'dia' ? 'activa' : ''}" data-a="cal-modo" data-m="dia">Día</button><button class="pestana ${v.modo === 'semana' ? 'activa' : ''}" data-a="cal-modo" data-m="semana">Semana</button></div>
      ${esAdmin() && v.modo === 'semana' ? `<select id="cal-est" aria-label="Estilista">${db.equipo.map((e) => `<option value="${e.id}" ${v.eid === e.id ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</select>` : ''}
    </div>`;
    let columnas;
    if (v.modo === 'dia') columnas = eq.map((e) => ({ eid: e.id, fecha: v.fecha, titulo: e.nombre, color: e.color }));
    else { const eid = v.eid || eq[0].id; v.eid = eid; const ini = inicioSemana(v.fecha); columnas = [0, 1, 2, 3, 4, 5, 6].map((i) => { const f = sumarDias(ini, i); return { eid, fecha: f, titulo: fechaCorta(f), color: estilista(eid).color, hoy: f === hoyISO() }; }); }
    const horas = []; for (let m = H_INI; m < H_FIN; m += 60) horas.push(m);
    const alto = (H_FIN - H_INI) * PX;
    const ahora = ahoraMin();
    return `<div class="titulo"><div><h1>Agenda</h1><p>${titulo}</p></div><button class="boton boton--naranja" data-a="nueva-cita">${ic('mas2')} Agendar cita</button></div>
      ${controles}
      <div class="cal" style="--cols:${columnas.length}">
        <div class="cal__cab"><div class="cal__esquina"></div>${columnas.map((c) => `<div class="cal__titulo ${c.hoy ? 'cal__titulo--hoy' : ''}"><span style="background:${c.color}"></span>${esc(c.titulo)}</div>`).join('')}</div>
        <div class="cal__cuerpo" style="height:${alto}px">
          <div class="cal__horas">${horas.map((m) => `<div style="top:${(m - H_INI) * PX}px">${hora12(m).replace(':00', '')}</div>`).join('')}</div>
          ${columnas.map((col) => columnaCal(col)).join('')}
          ${columnas.some((c) => c.fecha === hoyISO()) && ahora > H_INI && ahora < H_FIN ? `<div class="cal__ahora" style="top:${(ahora - H_INI) * PX}px"></div>` : ''}
        </div>
      </div>
      <p class="nota-suave">Toca un espacio libre para agendar ahí, o una cita para ver el detalle. Las franjas grises son almuerzo, descanso, bloqueos u horas fuera del horario.</p>`;
  }
  function inicioSemana(iso) { const ds = diaSemana(iso); return sumarDias(iso, -((ds + 6) % 7)); }
  function columnaCal(col) {
    const e = estilista(col.eid); const h = e.horario[diaSemana(col.fecha)];
    const o = ocupado(col.eid, col.fecha);
    const grises = [];
    const pos = (a, b, txt, cls) => `<div class="cal__gris ${cls || ''}" style="top:${(Math.max(a, H_INI) - H_INI) * PX}px;height:${(Math.min(b, H_FIN) - Math.max(a, H_INI)) * PX}px"><span>${txt}</span></div>`;
    if (o.cerrado) grises.push(pos(H_INI, H_FIN, o.bloqueado ? 'Bloqueado · ' + esc(o.bloqueado) : 'Descanso'));
    else {
      grises.push(pos(H_INI, aMin(h.ini), ''), pos(aMin(h.fin), H_FIN, 'Cerrado'), pos(aMin(h.almIni), aMin(h.almFin), 'Almuerzo', 'cal__gris--alm'));
      db.bloqueos.filter((b) => b.eid === col.eid && b.fecha === col.fecha && b.ini).forEach((b) => grises.push(pos(aMin(b.ini), aMin(b.fin), 'Bloqueado · ' + esc(b.motivo), 'cal__gris--blq')));
    }
    const citas = citasDe(col.fecha, col.eid).filter((c) => c.estado !== 'cancelada').map((c) => {
      const sv = servicio(c.sid), cl = cliente(c.cid); const a = aMin(c.ini), b = aMin(c.fin);
      return `<button class="cal__cita cal__cita--${c.estado}${b - a < 30 ? ' cal__cita--corta' : ''}" data-a="ver-cita" data-id="${c.id}" style="top:${(a - H_INI) * PX}px;height:${(b - a) * PX - 2}px;--c:${e.color}"><strong>${hora12(c.ini).replace(' ', ' ')} ${esc(cl.nombre.split(' ')[0])}</strong><span>${esc(sv.nombre)}</span></button>`;
    }).join('');
    return `<div class="cal__col" data-a="hueco" data-eid="${col.eid}" data-fecha="${col.fecha}">${grises.join('')}${citas}</div>`;
  }

  /* ---------- Cita: crear, ver, cobrar ---------- */
  function modalNuevaCita(pre) {
    pre = pre || {};
    const eq = visibles();
    const eid = pre.eid || (esAdmin() ? '' : sesion.eid);
    abrirModal('Agendar cita', `<form id="form-cita">
      <div class="campo"><label for="nc-serv">Servicio</label><select id="nc-serv" required><option value="">Escoge el servicio</option>${db.servicios.filter((s) => !eid || s.estilistas.includes(eid)).map((s) => `<option value="${s.id}">${esc(s.nombre)} · ${duracionTxt(s.duracion)} · desde ${plata(s.precio)}</option>`).join('')}</select></div>
      <div class="campos-2"><div class="campo"><label for="nc-est">Estilista</label><select id="nc-est" ${esAdmin() ? '' : 'disabled'}>${eq.map((e) => `<option value="${e.id}" ${eid === e.id ? 'selected' : ''}>${esc(e.nombre)}</option>`).join('')}</select></div>
      <div class="campo"><label for="nc-fecha">Día</label><input type="date" id="nc-fecha" value="${pre.fecha || vistaAgenda.fecha}" min="${hoyISO()}" required></div></div>
      <div class="campo"><label for="nc-hora">Hora</label><select id="nc-hora" required><option value="">Escoge primero el servicio</option></select><small id="nc-info"></small></div>
      <div class="campo"><label for="nc-cli">Cliente</label><input id="nc-cli" list="lista-clientes" placeholder="Nombre del cliente" required autocomplete="off" value="${pre.cliente ? esc(pre.cliente.nombre) : ''}"><datalist id="lista-clientes">${db.clientes.map((c) => `<option value="${esc(c.nombre)}">`).join('')}</datalist></div>
      <div class="campos-2"><div class="campo"><label for="nc-tel">Celular</label><input id="nc-tel" inputmode="tel" value="${pre.cliente ? esc(pre.cliente.tel || '') : ''}"></div><div class="campo"><label for="nc-correo">Correo</label><input id="nc-correo" type="email" value="${pre.cliente ? esc(pre.cliente.correo || '') : ''}"></div></div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Agendar y enviar confirmación</button></div></form>`);
    modal._preHora = pre.hora;
    actualizarHoras();
  }
  function actualizarHoras() {
    const sel = $('#nc-hora'); if (!sel) return;
    const sv = servicio($('#nc-serv').value); const eid = $('#nc-est').value; const fecha = $('#nc-fecha').value;
    const servSel = $('#nc-serv');
    if (eid && servSel.value && !servicio(servSel.value).estilistas.includes(eid)) { servSel.value = ''; }
    [...servSel.options].forEach((o) => { if (o.value) o.hidden = !servicio(o.value).estilistas.includes(eid); });
    if (!sv || !eid || !fecha) { sel.innerHTML = '<option value="">Escoge el servicio</option>'; $('#nc-info').textContent = ''; return; }
    const libres = horasLibres(eid, fecha, sv.duracion);
    const pre = modal._preHora;
    sel.innerHTML = libres.length ? libres.map((t) => `<option value="${aHora(t)}" ${pre && aMin(pre) === t ? 'selected' : ''}>${hora12(t)} a ${hora12(t + sv.duracion)}</option>`).join('') : '<option value="">No hay horas libres ese día</option>';
    $('#nc-info').textContent = libres.length ? `${libres.length} horas libres · el servicio ocupa ${duracionTxt(sv.duracion)}` : '';
  }
  function buscarOCrearCliente(nombre, tel, correo) {
    let c = db.clientes.find((x) => (tel && x.tel === tel) || x.nombre.toLowerCase() === nombre.toLowerCase());
    if (c) { if (tel) c.tel = tel; if (correo) c.correo = correo; return c; }
    c = { id: 'c' + uid(), nombre, tel, correo: correo || '' }; db.clientes.push(c); return c;
  }
  function modalCita(id) {
    const c = db.citas.find((x) => x.id === id); if (!c) return;
    const sv = servicio(c.sid), e = estilista(c.eid), cl = cliente(c.cid);
    const tel = (cl.tel || '').replace(/\D/g, '');
    const msj = encodeURIComponent(`Hola ${cl.nombre.split(' ')[0]}, te escribimos de ${db.negocio.nombre} para recordarte tu cita de ${sv.nombre} el ${fechaLarga(c.fecha)} a las ${hora12(c.ini)} con ${e.nombre}.`);
    abrirModal(esc(cl.nombre), `
      <div class="cita-cab" style="--c:${e.color}"><div><strong>${esc(sv.nombre)}</strong><span>${fechaLarga(c.fecha)} · ${hora12(c.ini)} a ${hora12(c.fin)}</span><span>Con ${esc(e.nombre)} · desde ${plata(sv.precio)}</span></div>${etqEstado(c)}</div>
      <ul class="lista"><li class="fila"><div class="fila__info"><strong>Celular</strong></div><div class="fila__valor">${esc(cl.tel || '—')}</div></li><li class="fila"><div class="fila__info"><strong>Correo</strong></div><div class="fila__valor" style="white-space:normal;word-break:break-all">${esc(cl.correo || '—')}</div></li><li class="fila"><div class="fila__info"><strong>Reservó</strong></div><div class="fila__valor">${c.origen === 'cliente' ? 'El cliente, por el link' : 'El salón'}</div></li>${c.estado === 'atendida' ? `<li class="fila"><div class="fila__info"><strong>Cobrado</strong></div><div class="fila__valor">${plata(c.cobrado)} · ${esc(c.metodo)}</div></li>` : ''}</ul>
      ${c.estado === 'reservada' ? `<div class="acciones acciones--2"><button class="boton" data-a="atender" data-id="${c.id}">${ic('check')} Atendida y cobrar</button><button class="boton boton--claro" data-a="estado" data-e="novino" data-id="${c.id}">No vino</button><button class="boton boton--borde" data-a="cancelar-cita" data-id="${c.id}">Cancelar cita</button>${tel ? `<a class="boton boton--claro" href="https://wa.me/57${tel.slice(-10)}?text=${msj}" target="_blank" rel="noopener">${ic('whatsapp')} Recordar</a>` : ''}</div>` : c.estado === 'atendida' ? `<div class="acciones acciones--2"><button class="boton" data-a="editar-cobro" data-id="${c.id}">Cambiar cobro o medio de pago</button><button class="boton boton--claro" data-a="estado" data-e="novino" data-id="${c.id}">Cambiar a "No vino"</button><button class="boton boton--borde" data-a="estado" data-e="reservada" data-id="${c.id}" style="grid-column:1/-1">Volver a "Reservada"</button></div>`
        : c.estado === 'novino' ? `<div class="acciones acciones--2"><button class="boton" data-a="atender" data-id="${c.id}">${ic('check')} Sí vino: atendida y cobrar</button><button class="boton boton--borde" data-a="estado" data-e="reservada" data-id="${c.id}">Volver a "Reservada"</button></div>`
        : `<div class="acciones"><button class="boton boton--claro" data-a="estado" data-e="reservada" data-id="${c.id}">Volver a "Reservada"</button></div>`}`);
  }
  function modalCobrar(id) {
    const c = db.citas.find((x) => x.id === id); const sv = servicio(c.sid);
    const editando = c.estado === 'atendida';
    abrirModal(editando ? 'Cambiar cobro' : 'Cobrar cita', `<form id="form-cobro" data-id="${id}">
      <p style="margin:0 0 12px;color:var(--suave)">${esc(sv.nombre)} · precio aproximado ${plata(sv.precio)}</p>
      <div class="campo"><label for="cb-monto">¿Cuánto se cobró?</label><input id="cb-monto" inputmode="numeric" value="${editando && c.cobrado != null ? c.cobrado : sv.precio}" required></div>
      <p style="margin:0;font-weight:700;font-size:.9rem">¿Cómo pagó?</p>
      <div class="metodos">${METODOS.map((m) => `<button type="button" class="metodo ${metodoCobro === m ? 'activo' : ''}" data-a="metodo-cobro" data-m="${m}">${m}</button>`).join('')}</div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">${editando ? 'Guardar cambios' : 'Guardar cobro'}</button></div></form>`);
  }

  /* ---------- Reserva pública (lo que ve el cliente) ---------- */
  const catServicio = (s) => /barba/i.test(s.nombre) ? 'Barbería' : /manicure|pedicure|uña/i.test(s.nombre) ? 'Uñas' : /ceja|pestaña/i.test(s.nombre) ? 'Cejas y mirada' : 'Cabello';
  function horarioSalon() {
    const fmt = (h) => hora12(h).replace(':00', '');
    const lv = []; let sab = null;
    db.equipo.forEach((e) => { for (let d = 1; d <= 5; d++) { const h = e.horario[d]; if (h && h.activo) lv.push(h); } const s = e.horario[6]; if (s && s.activo) sab = !sab || s.fin > sab.fin ? s : sab; });
    if (!lv.length) return '';
    const ini = lv.map((h) => h.ini).sort()[0], fin = lv.map((h) => h.fin).sort().pop();
    return `Lun a vie ${fmt(ini)} – ${fmt(fin)}${sab ? ' · Sáb hasta ' + fmt(sab.fin) : ''}`;
  }
  function vistaReservar() {
    if (!reserva) reserva = { paso: 1, sid: '', eid: '', fecha: hoyISO(), hora: '', datos: {} };
    const R = reserva; const n = db.negocio;
    const sv = servicio(R.sid);
    const e = R.eid && R.eid !== 'cualquiera' ? estilista(R.eid) : null;
    const pasos = ['Servicio', 'Estilista', 'Día y hora', 'Tus datos'];
    let cuerpo = '';
    if (R.paso === 5) {
      cuerpo = `<div class="rv-ok">
        <div class="rv-ok__ic">${ic('check')}</div>
        <p class="rv__eyebrow">Reserva confirmada</p>
        <h2>¡Te esperamos, ${esc((R.datos.nombre || '').split(' ')[0])}!</h2>
        <div class="rv-tiquete">
          <div class="rv-tiquete__fecha"><span>${mayus(new Date(R.fecha + 'T12:00').toLocaleDateString('es-CO', { month: 'short' })).replace('.', '')}</span><strong>${new Date(R.fecha + 'T12:00').getDate()}</strong><span>${hora12(R.hora)}</span></div>
          <div class="rv-tiquete__info"><strong>${esc(sv.nombre)}</strong><span>${fechaLarga(R.fecha)}</span><span>Con ${esc(e.nombre)} · ${duracionTxt(sv.duracion)}</span><span>${ic('lugar')} ${esc(n.direccion)}</span></div>
        </div>
        <p class="rv-ok__correo">${ic('correo')}<span>Te enviamos la confirmación a <strong>${esc(R.datos.correo)}</strong><small>En esta muestra el correo es simulado.</small></span></p>
        <div class="rv-ok__botones">
          <a class="rv-boton rv-boton--claro" href="https://wa.me/${n.whatsapp}?text=${encodeURIComponent(`Hola, acabo de reservar ${sv.nombre} el ${fechaLarga(R.fecha)} a las ${hora12(R.hora)} con ${e.nombre}. Mi nombre es ${R.datos.nombre}.`)}" target="_blank" rel="noopener">${ic('whatsapp')} Escribir al salón</a>
          <button class="rv-boton" data-a="reserva-nueva">Reservar otra cita</button>
        </div>
      </div>`;
    } else if (R.paso === 1) {
      const grupos = {}; db.servicios.forEach((s) => (grupos[catServicio(s)] = grupos[catServicio(s)] || []).push(s));
      cuerpo = `<h2>¿Qué te quieres hacer?</h2><p class="rv__ayuda">Escoge un servicio. El precio es aproximado y se confirma en el salón.</p>
        ${Object.entries(grupos).map(([g, lista]) => `<h3 class="rv__grupo">${g}</h3><div class="rv-servicios">${lista.map((s) => `<button class="rv-serv ${R.sid === s.id ? 'activo' : ''}" data-a="res-serv" data-id="${s.id}"><span class="rv-serv__info"><strong>${esc(s.nombre)}</strong><span>${ic('reloj')} ${duracionTxt(s.duracion)}</span></span><span class="rv-serv__precio"><small>desde</small>${plata(s.precio)}</span><span class="rv-serv__flecha">${ic('der')}</span></button>`).join('')}</div>`).join('')}`;
    } else if (R.paso === 2) {
      const eqs = db.equipo.filter((x) => sv.estilistas.includes(x.id));
      const hace = (eid) => db.servicios.filter((s) => s.estilistas.includes(eid)).map((s) => catServicio(s));
      cuerpo = `<h2>¿Con quién?</h2><p class="rv__ayuda">${esc(sv.nombre)} lo hace${eqs.length > 1 ? 'n' : ''} ${eqs.map((x) => esc(x.nombre)).join(' y ')}.</p>
        <div class="rv-equipo">${eqs.length > 1 ? `<button class="rv-est" data-a="res-est" data-id="cualquiera"><span class="rv-est__foto rv-est__foto--todos">${ic('estrella')}</span><strong>Con quien esté libre</strong><span>Te mostramos más horarios</span></button>` : ''}${eqs.map((x) => `<button class="rv-est ${R.eid === x.id ? 'activo' : ''}" data-a="res-est" data-id="${x.id}"><span class="rv-est__foto" style="--c:${x.color}">${esc(x.nombre.charAt(0))}</span><strong>${esc(x.nombre)}</strong><span>${[...new Set(hace(x.id))].join(' · ')}</span></button>`).join('')}</div>`;
    } else if (R.paso === 3) {
      if (!R.fecha) {
        const hoy = hoyISO(); const limite = sumarDias(hoy, 60);
        const mes = R.mes || hoy.slice(0, 7);
        const [y, m] = mes.split('-').map(Number);
        const primero = new Date(y, m - 1, 1); const nDias = new Date(y, m, 0).getDate();
        const vacios = (primero.getDay() + 6) % 7; // semana empieza el lunes
        const celdas = [];
        for (let i = 0; i < vacios; i++) celdas.push('<span></span>');
        for (let d = 1; d <= nDias; d++) {
          const iso = `${mes}-${String(d).padStart(2, '0')}`;
          const fuera = iso < hoy || iso > limite;
          const hay = !fuera && libresReserva(iso).length > 0;
          celdas.push(`<button class="rv-cal__dia ${iso === hoy ? 'hoy' : ''}" data-a="res-dia" data-f="${iso}" ${hay ? '' : 'disabled'} aria-label="${fechaLarga(iso)}${hay ? '' : ' (sin horas libres)'}">${d}</button>`);
        }
        const mesAnt = mes > hoy.slice(0, 7), mesSig = `${y}-${String(m).padStart(2, '0')}` < limite.slice(0, 7);
        const nombreMes = mayus(primero.toLocaleDateString('es-CO', { month: 'long', year: 'numeric' }));
        cuerpo = `<h2>¿Qué día te queda bien?</h2><p class="rv__ayuda">Los días en gris ya están llenos o el salón no abre.</p>
          <div class="rv-cal">
            <div class="rv-cal__cab"><button class="rv-cal__flecha" data-a="res-mes" data-d="-1" ${mesAnt ? '' : 'disabled'} aria-label="Mes anterior">${ic('izq')}</button><strong>${nombreMes}</strong><button class="rv-cal__flecha" data-a="res-mes" data-d="1" ${mesSig ? '' : 'disabled'} aria-label="Mes siguiente">${ic('der')}</button></div>
            <div class="rv-cal__semana">${['Lu', 'Ma', 'Mi', 'Ju', 'Vi', 'Sá', 'Do'].map((x) => `<span>${x}</span>`).join('')}</div>
            <div class="rv-cal__dias">${celdas.join('')}</div>
          </div>`;
      } else {
        const lib = libresReserva(R.fecha);
        const franjas = [['Mañana', lib.filter((t) => t < 720)], ['Tarde', lib.filter((t) => t >= 720 && t < 1080)], ['Noche', lib.filter((t) => t >= 1080)]].filter((f) => f[1].length);
        const dt = new Date(R.fecha + 'T12:00');
        cuerpo = `<h2>¿A qué hora?</h2>
          <div class="rv-diaescogido"><span class="rv-diaescogido__fecha"><small>${mayus(dt.toLocaleDateString('es-CO', { month: 'short' })).replace('.', '')}</small><strong>${dt.getDate()}</strong></span><span class="rv-diaescogido__txt"><strong>${fechaLarga(R.fecha)}</strong><small>${lib.length} horarios libres para ${esc(sv.nombre.toLowerCase())}</small></span><button class="rv-diaescogido__cambiar" data-a="res-cambiar-dia">Cambiar día</button></div>
          ${franjas.length ? franjas.map(([nombre, ts]) => `<div class="rv-franja"><h3 class="rv__grupo">${nombre}</h3><div class="rv-horas">${ts.map((t) => `<button class="rv-hora ${R.hora === aHora(t) ? 'activa' : ''}" data-a="res-hora" data-h="${aHora(t)}">${hora12(t)}</button>`).join('')}</div></div>`).join('') : '<p class="rv-vacio">No quedan horas libres este día. Escoge otro día.</p>'}`;
      }
    } else if (R.paso === 4) {
      cuerpo = `<h2>Tus datos</h2><p class="rv__ayuda">Solo los usamos para confirmar y recordarte tu cita.</p>
        <form id="form-reserva" class="rv-form"><div class="campo"><label for="r-nombre">Nombre completo</label><input id="r-nombre" required value="${esc(R.datos.nombre || '')}" placeholder="Ej: Laura Gómez" autocomplete="name"></div>
        <div class="campos-2"><div class="campo"><label for="r-tel">Celular</label><input id="r-tel" inputmode="tel" required value="${esc(R.datos.tel || '')}" placeholder="300 123 4567" autocomplete="tel"></div>
        <div class="campo"><label for="r-correo">Correo</label><input id="r-correo" type="email" required value="${esc(R.datos.correo || '')}" placeholder="tucorreo@ejemplo.com" autocomplete="email"></div></div>
        <p class="rv__ayuda" style="margin:0 0 4px">${ic('correo')} Te llega la confirmación a tu correo.</p>
        <button class="rv-boton rv-boton--grande" type="submit">Confirmar reserva</button></form>`;
    }
    const linea = (icono, titulo, valor, vacio) => `<li class="${valor ? '' : 'pendiente'}"><span class="rv-resumen__ic">${ic(icono)}</span><span><small>${titulo}</small>${valor || vacio}</span></li>`;
    const resumen = `<aside class="rv-resumen"><h3>Tu cita</h3><ul>
        ${linea('tijera', 'Servicio', sv ? esc(sv.nombre) + ` <em>${duracionTxt(sv.duracion)}</em>` : '', 'Sin escoger')}
        ${linea('equipo', 'Con', R.eid === 'cualquiera' ? 'Con quien esté libre' : e ? esc(e.nombre) : '', 'Sin escoger')}
        ${linea('agenda', 'Día y hora', R.paso >= 3 && R.fecha ? `${fechaCorta(R.fecha)}${R.hora ? ' · ' + hora12(R.hora) : ''}` : '', 'Sin escoger')}
      </ul>${sv ? `<div class="rv-resumen__total"><span>Precio aproximado</span><strong>desde ${plata(sv.precio)}</strong></div>` : ''}</aside>`;
    const hor = horarioSalon();
    return `<div class="rv">
      <header class="rv__barra"><div class="rv__marca"><span class="rv__logo">${esc(n.inicial)}</span><span>${esc(n.nombre)}</span></div>${sesion ? '<a href="#agenda">Volver al panel</a>' : '<a href="#" data-a="ir-ingreso">Entrar como salón</a>'}</header>
      <section class="rv__hero"><div class="rv__hero-in">
        <p class="rv__eyebrow">Reserva tu cita en línea</p>
        <h1>${esc(n.nombre)}</h1>
        <p class="rv__lema">Cabello, uñas, cejas y barbería en ${esc(n.ciudad)}. Escoge tu servicio y la hora que te quede mejor.</p>
        <div class="rv__datos"><span>${ic('lugar')} ${esc(n.direccion)}</span>${hor ? `<span>${ic('reloj')} ${hor}</span>` : ''}<a href="https://wa.me/${n.whatsapp}" target="_blank" rel="noopener">${ic('whatsapp')} WhatsApp</a></div>
      </div></section>
      <div class="rv__cuerpo ${R.paso === 5 ? 'rv__cuerpo--fin' : ''}">
        <main class="rv__tarjeta">
          ${R.paso < 5 ? `<div class="rv-progreso"><div class="rv-progreso__txt"><span>Paso ${R.paso} de 4</span><strong>${pasos[R.paso - 1]}</strong></div><div class="rv-progreso__barra"><i style="width:${R.paso * 25}%"></i></div></div>` : ''}
          ${R.paso > 1 && R.paso < 5 ? `<button class="rv-atras" data-a="res-atras">${ic('izq')} Atrás</button>` : ''}
          ${cuerpo}
        </main>
        ${R.paso < 5 ? resumen : ''}
      </div>
      <p class="rv__firma">Reservas en línea · Hecho por Koru Studio</p>
    </div>`;
  }
  function libresReserva(fecha) {
    const sv = servicio(reserva.sid); if (!sv) return [];
    if (reserva.eid && reserva.eid !== 'cualquiera') return horasLibres(reserva.eid, fecha, sv.duracion);
    const set = new Set(); sv.estilistas.forEach((eid) => horasLibres(eid, fecha, sv.duracion).forEach((t) => set.add(t)));
    return [...set].sort((a, b) => a - b);
  }

  /* ---------- Clientes ---------- */
  function vistaClientes() {
    const t = buscaCli.toLowerCase();
    const stats = {}; db.citas.forEach((c) => { const s = (stats[c.cid] = stats[c.cid] || { n: 0, total: 0, ultima: '' }); if (c.estado === 'atendida') { s.n++; s.total += c.cobrado || 0; if (c.fecha > s.ultima) s.ultima = c.fecha; } });
    const lista = db.clientes.filter((c) => !t || c.nombre.toLowerCase().includes(t) || (c.tel || '').includes(t)).sort((a, b) => (stats[b.id] ? stats[b.id].ultima : '').localeCompare(stats[a.id] ? stats[a.id].ultima : ''));
    return `<div class="titulo"><div><h1>Clientes</h1><p>${db.clientes.length} clientes</p></div><button class="boton boton--chico" data-a="nuevo-cliente">${ic('mas2')} Nuevo cliente</button></div>
      <label class="buscador"><svg class="i" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2"><circle cx="11" cy="11" r="7"/><path d="M20 20l-4-4"/></svg><input id="buscar-cli" type="search" placeholder="Buscar por nombre o celular" value="${esc(buscaCli)}"></label>
      <section class="caja"><ul class="lista">${lista.map((c) => { const s = stats[c.id] || { n: 0, total: 0, ultima: '' }; return `<li><button class="fila" data-a="ver-cliente" data-id="${c.id}"><span class="avatar">${esc(c.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(c.nombre)}</strong><small>${s.n} visitas${s.ultima ? ' · última ' + fechaCorta(s.ultima) : ''}</small></div><div class="fila__valor">${plata(s.total)}</div></button></li>`; }).join('')}</ul></section>`;
  }
  function modalCliente(id) {
    const c = cliente(id); const cs = db.citas.filter((x) => x.cid === id).sort((a, b) => (b.fecha + b.ini).localeCompare(a.fecha + a.ini));
    const R = resumenCitas(cs);
    abrirModal(esc(c.nombre), `<div class="tarjetas" style="grid-template-columns:repeat(2,minmax(0,1fr))"><div class="dato"><span>Visitas</span><strong>${R.atendidas}</strong><small>${R.novino} veces no llegó</small></div><div class="dato"><span>Ha gastado</span><strong>${plata(R.total)}</strong></div></div>
      <ul class="lista" style="margin-bottom:6px"><li class="fila"><div class="fila__info"><strong>Celular</strong></div><div class="fila__valor">${esc(c.tel || '—')}</div></li><li class="fila"><div class="fila__info"><strong>Correo</strong></div><div class="fila__valor" style="white-space:normal;word-break:break-all">${esc(c.correo || '—')}</div></li>${c.nota ? `<li class="fila"><div class="fila__info"><strong>Nota</strong><small>${esc(c.nota)}</small></div></li>` : ''}</ul>
      <div class="acciones acciones--2" style="margin:10px 0 16px"><button class="boton" data-a="cita-cliente" data-id="${c.id}">${ic('agenda')} Agendar cita</button><button class="boton boton--borde" data-a="editar-cliente" data-id="${c.id}">${ic('editar')} Editar datos</button></div>
      <h3 style="font-size:1rem;margin:0 0 4px">Historial</h3><ul class="lista">${cs.slice(0, 25).map((x) => `<li class="fila"><div class="fila__info"><strong>${esc(servicio(x.sid).nombre)}</strong><small>${fechaCorta(x.fecha)} · ${hora12(x.ini)} · ${esc(estilista(x.eid).nombre)}</small></div><div class="fila__valor">${etqEstado(x)}</div></li>`).join('') || '<li class="vacio">Aún no tiene citas</li>'}</ul>`);
  }

  function modalFormCliente(id) {
    const c = id ? cliente(id) : { nombre: '', tel: '', correo: '', nota: '' };
    abrirModal(id ? 'Editar cliente' : 'Nuevo cliente', `<form id="form-cliente" data-id="${id || ''}">
      <div class="campo"><label for="cl-nombre">Nombre completo</label><input id="cl-nombre" required value="${esc(c.nombre)}" placeholder="Ej: Laura Gómez"></div>
      <div class="campos-2"><div class="campo"><label for="cl-tel">Celular</label><input id="cl-tel" inputmode="tel" value="${esc(c.tel || '')}" placeholder="300 123 4567"></div>
      <div class="campo"><label for="cl-correo">Correo</label><input id="cl-correo" type="email" value="${esc(c.correo || '')}"><small>Para enviarle la confirmación de sus citas</small></div></div>
      <div class="campo"><label for="cl-nota">Nota (opcional)</label><input id="cl-nota" value="${esc(c.nota || '')}" placeholder="Ej: Alérgica al tinte de amoníaco, prefiere a Daniela"></div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">${id ? 'Guardar cambios' : 'Crear cliente'}</button></div></form>`);
  }

  /* ---------- Caja y reportes ---------- */
  function vistaCaja() {
    const pest = `<div class="pestanas">${[['hoy', 'Hoy'], ['mes', 'Por mes'], ['anio', 'Por año']].map(([k, t]) => `<button class="pestana ${cajaVista.pestana === k ? 'activa' : ''}" data-a="pestana-caja" data-p="${k}">${t}</button>`).join('')}</div>`;
    if (cajaVista.pestana === 'mes') return cajaMes(pest);
    if (cajaVista.pestana === 'anio') return cajaAnio(pest);
    const hoy = hoyISO(); const lista = citasDe(hoy); const R = resumenCitas(lista);
    const at = lista.filter((c) => c.estado === 'atendida').sort((a, b) => b.ini.localeCompare(a.ini));
    return `<div class="titulo"><div><h1>Caja</h1><p>${fechaLarga(hoy)}</p></div></div>${pest}
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Cobrado hoy</span><strong>${plata(R.total)}</strong><small>${R.atendidas} citas atendidas</small></div>
        <div class="dato"><span>En efectivo</span><strong>${plata(R.por.Efectivo)}</strong></div>
        <div class="dato"><span>Por apps y tarjeta</span><strong>${plata(R.total - R.por.Efectivo)}</strong></div>
        <div class="dato"><span>Faltan por atender</span><strong>${R.reservadas}</strong><small>${R.novino} no llegaron</small></div>
      </div>
      <div class="dos-col">
        <section class="caja"><div class="caja__cab"><h2>Por estilista</h2></div><ul class="lista">${db.equipo.map((e) => { const r = resumenCitas(lista.filter((c) => c.eid === e.id)); return `<li class="fila"><span class="avatar" style="background:${e.color};color:#fff">${esc(e.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(e.nombre)}</strong><small>${r.atendidas} atendidas</small></div><div class="fila__valor">${plata(r.total)}</div></li>`; }).join('')}</ul></section>
        <section class="caja"><div class="caja__cab"><h2>Cobros de hoy</h2></div><ul class="lista">${at.map((c) => `<li><button class="fila" data-a="ver-cita" data-id="${c.id}"><div class="fila__info"><strong>${esc(cliente(c.cid).nombre)}</strong><small>${esc(servicio(c.sid).nombre)} · ${hora12(c.ini)} · ${esc(c.metodo)}</small></div><div class="fila__valor">${plata(c.cobrado)}</div></button></li>`).join('') || '<li class="vacio">Todavía no hay cobros hoy</li>'}</ul></section>
      </div>`;
  }
  function reportePeriodo(lista) {
    const R = resumenCitas(lista);
    const porServ = {}; lista.filter((c) => c.estado === 'atendida').forEach((c) => { const s = (porServ[c.sid] = porServ[c.sid] || { n: 0, total: 0 }); s.n++; s.total += c.cobrado || 0; });
    const top = Object.entries(porServ).sort((a, b) => b[1].n - a[1].n).slice(0, 6);
    return { R, top, porEst: db.equipo.map((e) => ({ e, r: resumenCitas(lista.filter((c) => c.eid === e.id)) })) };
  }
  function bloquesReporte(rep) {
    return `<div class="dos-col">
      <section class="caja"><div class="caja__cab"><h2>Por estilista</h2></div><ul class="lista">${rep.porEst.map(({ e, r }) => `<li class="fila"><span class="avatar" style="background:${e.color};color:#fff">${esc(e.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(e.nombre)}</strong><small>${r.atendidas} atendidas · ${r.novino} no llegaron</small></div><div class="fila__valor">${plata(r.total)}</div></li>`).join('')}</ul></section>
      <section class="caja"><div class="caja__cab"><h2>Servicios más pedidos</h2></div><ul class="lista">${rep.top.map(([sid, s], i) => `<li class="fila"><span class="avatar">${i + 1}</span><div class="fila__info"><strong>${esc(servicio(sid).nombre)}</strong><small>${s.n} veces</small></div><div class="fila__valor">${plata(s.total)}</div></li>`).join('') || '<li class="vacio">Sin citas atendidas</li>'}</ul></section>
      <section class="caja"><div class="caja__cab"><h2>Por medio de pago</h2></div><ul class="lista">${METODOS.map((m) => `<li class="fila"><div class="fila__info"><strong>${m}</strong></div><div class="fila__valor">${plata(rep.R.por[m])}</div></li>`).join('')}</ul></section>
    </div>`;
  }
  function cajaMes(pest) {
    const m = cajaVista.mes;
    const meses = [...new Set(db.citas.map((c) => c.fecha.slice(0, 7)))].filter((x) => x <= hoyISO().slice(0, 7)).sort().reverse();
    const lista = db.citas.filter((c) => c.fecha.startsWith(m));
    const rep = reportePeriodo(lista);
    const dias = [...new Set(lista.map((c) => c.fecha))].sort();
    const porDiaT = dias.map((d) => resumenCitas(lista.filter((c) => c.fecha === d)).total);
    const max = Math.max(1, ...porDiaT);
    return `<div class="titulo"><div><h1>Caja por mes</h1><p>Escoge el mes que quieres ver</p></div><div class="selector"><select id="sel-mes">${meses.map((x) => `<option value="${x}" ${x === m ? 'selected' : ''}>${MESES[num(x.slice(5)) - 1]} ${x.slice(0, 4)}</option>`).join('')}</select></div></div>${pest}
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Cobrado en el mes</span><strong>${plata(rep.R.total)}</strong><small>${rep.R.atendidas} citas atendidas</small></div>
        <div class="dato"><span>Promedio por cita</span><strong>${plata(rep.R.atendidas ? rep.R.total / rep.R.atendidas : 0)}</strong></div>
        <div class="dato"><span>No llegaron</span><strong>${rep.R.novino}</strong><small>${rep.R.canceladas} cancelaron</small></div>
        <div class="dato"><span>Días con citas</span><strong>${dias.length}</strong></div>
      </div>
      <section class="caja"><div class="caja__cab"><h2>Cobrado cada día</h2><button class="enlace" data-a="csv-mes">${ic('descarga')} Excel</button></div><div class="barras">${porDiaT.map((v, i) => `<div style="height:${Math.round((v / max) * 100)}%" title="${dias[i]}: ${plata(v)}"></div>`).join('')}</div><div class="barras-eje"><span>${dias[0] ? fechaCorta(dias[0]) : ''}</span><span>${dias.length ? fechaCorta(dias[dias.length - 1]) : ''}</span></div></section>
      ${bloquesReporte(rep)}`;
  }
  function cajaAnio(pest) {
    const anios = [...new Set(db.citas.map((c) => c.fecha.slice(0, 4)))].sort().reverse(); const a = cajaVista.anio;
    const filas = MESES.map((nombre, i) => { const m = `${a}-${String(i + 1).padStart(2, '0')}`; const r = resumenCitas(db.citas.filter((c) => c.fecha.startsWith(m) && c.fecha <= hoyISO())); return { m, nombre, ...r }; });
    const tot = filas.reduce((x, f) => ({ total: x.total + f.total, atendidas: x.atendidas + f.atendidas, novino: x.novino + f.novino }), { total: 0, atendidas: 0, novino: 0 });
    const conV = filas.filter((f) => f.total > 0); const mejor = conV.slice().sort((x, y) => y.total - x.total)[0];
    const max = Math.max(1, ...filas.map((f) => f.total));
    return `<div class="titulo"><div><h1>Caja por año</h1><p>Resumen de los 12 meses</p></div><div class="selector"><select id="sel-anio">${anios.map((x) => `<option ${x === a ? 'selected' : ''}>${x}</option>`).join('')}</select></div></div>${pest}
      <div class="tarjetas">
        <div class="dato dato--azul"><span>Cobrado en ${a}</span><strong>${plata(tot.total)}</strong><small>${tot.atendidas.toLocaleString('es-CO')} citas</small></div>
        <div class="dato"><span>Promedio por mes</span><strong>${plata(conV.length ? tot.total / conV.length : 0)}</strong></div>
        <div class="dato"><span>Mejor mes</span><strong>${mejor ? mejor.nombre : '—'}</strong><small>${mejor ? plata(mejor.total) : ''}</small></div>
        <div class="dato"><span>No llegaron</span><strong>${tot.novino}</strong><small>en el año</small></div>
      </div>
      <section class="caja"><div class="caja__cab"><h2>Cobrado por mes</h2></div><div class="barras barras--meses">${filas.map((f) => `<div style="height:${Math.round((f.total / max) * 100)}%" title="${f.nombre}: ${plata(f.total)}"></div>`).join('')}</div><div class="barras-meses-eje">${filas.map((f) => `<span>${f.nombre.slice(0, 3)}</span>`).join('')}</div></section>
      <section class="caja"><div class="caja__cab"><h2>Mes por mes</h2><button class="enlace" data-a="csv-anio">${ic('descarga')} Excel</button></div><div class="tabla-scroll"><table class="tabla"><thead><tr><th>Mes</th><th>Citas</th><th>No llegaron</th><th>Cobrado</th><th></th></tr></thead><tbody>${filas.map((f) => `<tr><td>${f.nombre}</td><td>${f.atendidas || '—'}</td><td>${f.novino || '—'}</td><td>${f.total ? plata(f.total) : '—'}</td><td>${f.atendidas ? `<button class="enlace" data-a="ver-mes" data-m="${f.m}">Ver</button>` : ''}</td></tr>`).join('')}<tr class="tabla__total"><td>Total</td><td>${tot.atendidas}</td><td>${tot.novino}</td><td>${plata(tot.total)}</td><td></td></tr></tbody></table></div></section>`;
  }

  /* ---------- Servicios ---------- */
  function vistaServicios() {
    return `<div class="titulo"><div><h1>Servicios</h1><p>La duración define cuánto tiempo se bloquea en la agenda</p></div><button class="boton boton--chico" data-a="nuevo-serv">${ic('mas2')} Nuevo servicio</button></div>
      <section class="caja"><ul class="lista">${db.servicios.map((s) => `<li><button class="fila" data-a="editar-serv" data-id="${s.id}"><span class="avatar">${ic('servicios')}</span><div class="fila__info"><strong>${esc(s.nombre)}</strong><small>${duracionTxt(s.duracion)} · ${s.estilistas.map((id) => esc((estilista(id) || {}).nombre || '')).join(', ')}</small></div><div class="fila__valor">desde ${plata(s.precio)}</div></button></li>`).join('')}</ul></section>`;
  }
  function modalServicio(id) {
    const s = id ? servicio(id) : { nombre: '', duracion: 30, precio: '', estilistas: [] };
    abrirModal(id ? 'Editar servicio' : 'Nuevo servicio', `<form id="form-serv" data-id="${id || ''}">
      <div class="campo"><label for="sv-nombre">Nombre</label><input id="sv-nombre" required value="${esc(s.nombre)}" placeholder="Ej: Corte de cabello hombre"></div>
      <div class="campos-2"><div class="campo"><label for="sv-dur">Duración</label><select id="sv-dur">${[15, 20, 30, 40, 45, 60, 75, 90, 120, 150, 180].map((m) => `<option value="${m}" ${s.duracion === m ? 'selected' : ''}>${duracionTxt(m)}</option>`).join('')}</select><small>Es el tiempo que se bloquea</small></div>
      <div class="campo"><label for="sv-precio">Precio aproximado</label><input id="sv-precio" inputmode="numeric" required value="${esc(s.precio)}" placeholder="Ej: 20000"><small>Se muestra como "desde"</small></div></div>
      <fieldset class="receta"><legend>¿Quién lo hace?</legend>${db.equipo.map((e) => `<label class="check"><input type="checkbox" class="sv-est" value="${e.id}" ${s.estilistas.includes(e.id) ? 'checked' : ''}> <span class="punto" style="background:${e.color}"></span>${esc(e.nombre)}</label>`).join('')}</fieldset>
      <div class="acciones ${id ? 'acciones--2' : ''}"><button class="boton boton--naranja boton--bloque" type="submit">Guardar</button>${id ? `<button type="button" class="boton boton--peligro" data-a="borrar-serv" data-id="${id}">Eliminar</button>` : ''}</div></form>`);
  }

  /* ---------- Equipo y horarios ---------- */
  function vistaEquipo() {
    return `<div class="titulo"><div><h1>Equipo y horarios</h1><p>Tu plan incluye 4 usuarios: 1 administradora y ${MAX_ESTILISTAS} estilistas</p></div></div>
      <section class="caja"><ul class="lista">${db.equipo.map((e) => { const dias = [1, 2, 3, 4, 5, 6, 0].filter((d) => e.horario[d].activo).map((d) => DIAS[d].slice(0, 3)).join(', '); const libres = [1, 2, 3, 4, 5, 6, 0].filter((d) => !e.horario[d].activo).map((d) => DIAS[d]).join(' y '); return `<li><button class="fila" data-a="editar-est" data-id="${e.id}"><span class="avatar" style="background:${e.color};color:#fff">${esc(e.nombre.charAt(0))}</span><div class="fila__info"><strong>${esc(e.nombre)}</strong><small>Trabaja ${dias} · descansa ${libres || '—'}</small></div><div class="fila__valor"><span class="enlace">Horario</span></div></button></li>`; }).join('')}</ul>
      <div class="cupo">${ic('equipo')}<span>Usas <strong>${db.equipo.length} de ${MAX_ESTILISTAS}</strong> cupos de estilista. ¿Necesitas más? Se cotizan aparte con Koru Studio.</span></div></section>
      <section class="caja"><div class="caja__cab"><h2>Correos que reciben las citas nuevas</h2></div><form id="form-correos"><div class="campo"><label for="neg-correos">Correos del salón (separados por coma)</label><input id="neg-correos" value="${esc(db.negocio.correos.join(', '))}"><small>Además, cada estilista recibe en su correo las citas que le reservan.</small></div><button class="boton boton--chico" type="submit">Guardar correos</button></form></section>`;
  }
  function modalEstilista(id) {
    const e = estilista(id);
    abrirModal('Horario de ' + esc(e.nombre), `<form id="form-est" data-id="${id}">
      <div class="campos-2"><div class="campo"><label for="es-nombre">Nombre</label><input id="es-nombre" value="${esc(e.nombre)}" required></div><div class="campo"><label for="es-correo">Correo</label><input id="es-correo" type="email" value="${esc(e.correo)}"></div></div>
      <p style="margin:6px 0 8px;font-weight:700">Horario de la semana</p>
      <div class="horario">${[1, 2, 3, 4, 5, 6, 0].map((d) => { const h = e.horario[d]; return `<div class="horario__fila" data-d="${d}"><label class="check"><input type="checkbox" class="h-activo" ${h.activo ? 'checked' : ''}> ${DIAS[d]}</label><div class="horario__horas ${h.activo ? '' : 'oculto'}"><span><input type="time" class="h-ini" value="${h.ini}"> a <input type="time" class="h-fin" value="${h.fin}"></span><span class="horario__alm">Almuerzo <input type="time" class="h-ai" value="${h.almIni}"> a <input type="time" class="h-af" value="${h.almFin}"></span></div><span class="horario__libre ${h.activo ? 'oculto' : ''}">Descansa</span></div>`; }).join('')}</div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Guardar horario</button></div></form>`);
  }

  /* ---------- Bloqueos ---------- */
  function vistaBloqueos() {
    const hoy = hoyISO();
    const lista = db.bloqueos.filter((b) => b.fecha >= hoy && (esAdmin() || b.eid === sesion.eid)).sort((a, b) => (a.fecha + a.ini).localeCompare(b.fecha + b.ini));
    return `<div class="titulo"><div><h1>${esAdmin() ? 'Bloqueos' : 'Mis bloqueos'}</h1><p>Días u horas en que no se puede reservar: vacaciones, citas médicas, festivos…</p></div><button class="boton boton--chico" data-a="nuevo-bloqueo">${ic('mas2')} Bloquear</button></div>
      <section class="caja"><ul class="lista">${lista.map((b) => { const e = estilista(b.eid); return `<li class="fila"><span class="avatar" style="background:${e.color};color:#fff">${esc(e.nombre.charAt(0))}</span><div class="fila__info"><strong>${fechaLarga(b.fecha)}</strong><small>${esc(e.nombre)} · ${b.ini ? hora12(b.ini) + ' a ' + hora12(b.fin) : 'Todo el día'} · ${esc(b.motivo)}</small></div><button class="enlace" data-a="borrar-bloqueo" data-id="${b.id}">Quitar</button></li>`; }).join('') || '<li class="vacio">No hay bloqueos próximos</li>'}</ul></section>
      <p class="nota-suave">El almuerzo y los días de descanso de cada semana se configuran en el horario de cada estilista${esAdmin() ? ' (Equipo y horarios)' : ''}. Aquí van los bloqueos de días puntuales.</p>`;
  }
  function modalBloqueo() {
    abrirModal('Bloquear horario', `<form id="form-bloqueo">
      <div class="campo"><label for="bl-est">Estilista</label><select id="bl-est" ${esAdmin() ? '' : 'disabled'}>${visibles().map((e) => `<option value="${e.id}">${esc(e.nombre)}</option>`).join('')}${esAdmin() ? '<option value="todos">Todo el salón</option>' : ''}</select></div>
      <div class="campo"><label for="bl-fecha">Día</label><input type="date" id="bl-fecha" value="${sumarDias(hoyISO(), 1)}" min="${hoyISO()}" required></div>
      <label class="check" style="margin-bottom:10px"><input type="checkbox" id="bl-todo" checked> Todo el día</label>
      <div class="campos-2 oculto" id="bl-horas"><div class="campo"><label for="bl-ini">Desde</label><input type="time" id="bl-ini" value="14:00"></div><div class="campo"><label for="bl-fin">Hasta</label><input type="time" id="bl-fin" value="16:00"></div></div>
      <div class="campo"><label for="bl-motivo">Motivo</label><input id="bl-motivo" placeholder="Ej: Vacaciones, festivo, cita médica" required></div>
      <div class="acciones"><button class="boton boton--naranja boton--bloque" type="submit">Bloquear</button></div></form>`);
  }

  /* ---------- Correos enviados ---------- */
  function vistaCorreos() {
    return `<div class="titulo"><div><h1>Correos enviados</h1><p>Confirmaciones al cliente y avisos al salón. En esta muestra son simulados; en la versión real se envían de verdad.</p></div></div>
      <section class="caja"><ul class="lista">${db.correos.map((c) => `<li><button class="fila" data-a="ver-correo" data-id="${c.id}"><span class="avatar">${ic('correo')}</span><div class="fila__info"><strong>${esc(c.asunto)}</strong><small>Para: ${esc(c.para.join(', '))}</small></div><div class="fila__valor"><small>${new Date(c.fecha).toLocaleString('es-CO', { day: 'numeric', month: 'short', hour: 'numeric', minute: '2-digit' })}</small></div></button></li>`).join('') || '<li class="vacio">Aún no se han enviado correos</li>'}</ul></section>`;
  }

  /* ---------- Más ---------- */
  function vistaMas() {
    const it = (h, i, t, s) => `<a href="${h}"><span class="avatar">${ic(i)}</span><span>${t}<small>${s}</small></span></a>`;
    return `<div class="titulo"><div><h1>Más</h1></div></div><div class="menu-mas">
      ${esAdmin() ? it('#servicios', 'servicios', 'Servicios', 'Nombre, duración, precio y quién lo hace') + it('#equipo', 'equipo', 'Equipo y horarios', 'Días de trabajo, almuerzo y descansos') + it('#bloqueos', 'bloqueo', 'Bloqueos', 'Vacaciones, festivos y horas puntuales') + it('#correos', 'correo', 'Correos enviados', 'Confirmaciones de las citas') : ''}
      ${it('#reservar', 'enlace', 'Link de reservas', 'Así ven tus clientes la página para reservar')}
      <button data-a="salir"><span class="avatar">${ic('salir')}</span><span>Cambiar usuario<small>Entrar como otra persona del salón</small></span></button>
      <button data-a="reiniciar"><span class="avatar">${ic('reiniciar')}</span><span>Reiniciar la muestra<small>Vuelve a los datos inventados del inicio</small></span></button>
    </div>`;
  }

  /* ---------- Modal y aviso ---------- */
  const modal = $('#modal');
  function abrirModal(titulo, html) {
    modal.innerHTML = `<div class="modal__caja" role="dialog" aria-modal="true" aria-label="${titulo.replace(/<[^>]+>/g, '')}"><div class="modal__cab"><h2>${titulo}</h2><button class="cerrar" data-a="cerrar-modal" aria-label="Cerrar">${ic('cerrar')}</button></div><div>${html}</div></div>`;
    modal.hidden = false; document.body.style.overflow = 'hidden';
  }
  function cerrarModal() { modal.hidden = true; modal.innerHTML = ''; document.body.style.overflow = ''; }
  let tt;
  function toast(t, error) { const el = $('#toast'); el.textContent = t; el.style.background = error ? 'var(--rojo)' : 'var(--verde)'; el.classList.add('visible'); clearTimeout(tt); tt = setTimeout(() => el.classList.remove('visible'), 3000); }
  function confirmar(t) { try { return window.confirm(t); } catch (e) { return true; } }
  function descargarCSV(nombre, filas) {
    const t = '﻿' + filas.map((f) => f.map((c) => `"${String(c).replace(/"/g, '""')}"`).join(';')).join('\r\n');
    const a = document.createElement('a'); a.href = URL.createObjectURL(new Blob([t], { type: 'text/csv;charset=utf-8' })); a.download = nombre; document.body.appendChild(a); a.click(); a.remove();
  }

  /* ---------- Eventos ---------- */
  let metodoCobro = 'Efectivo';
  document.addEventListener('click', (e) => {
    if (e.target === modal) return cerrarModal();
    const b = e.target.closest('[data-a]'); if (!b) return;
    const a = b.dataset.a, id = b.dataset.id;
    switch (a) {
      case 'entrar': {
        const rol = b.dataset.rol;
        sesion = rol === 'admin' ? { rol, nombre: 'Paola' } : { rol, eid: id, nombre: estilista(id).nombre };
        try { localStorage.setItem(CLAVE + '-sesion', JSON.stringify(sesion)); } catch (er) {}
        vistaAgenda = { fecha: hoyISO(), modo: 'dia', eid: '' }; location.hash = 'inicio'; render(); break;
      }
      case 'salir': e.preventDefault(); sesion = null; try { localStorage.removeItem(CLAVE + '-sesion'); } catch (er) {} location.hash = ''; render(); break;
      case 'ir-ingreso': e.preventDefault(); location.hash = ''; render(); break;
      case 'reiniciar': if (confirmar('¿Volver a los datos de muestra del inicio?')) { db = semilla(); guardar(); render(); toast('Muestra reiniciada'); } break;
      case 'cal-mover': vistaAgenda.fecha = sumarDias(vistaAgenda.fecha, num(b.dataset.n) * (vistaAgenda.modo === 'semana' ? 7 : 1)); render(); break;
      case 'cal-hoy': vistaAgenda.fecha = hoyISO(); render(); break;
      case 'cal-modo': vistaAgenda.modo = b.dataset.m; render(); break;
      case 'hueco': {
        if (e.target !== b) return; // tocó una cita o una franja, no el hueco
        const rect = b.getBoundingClientRect(); const min = Math.floor(((e.clientY - rect.top) / PX + H_INI) / PASO) * PASO;
        if (b.dataset.fecha < hoyISO()) return toast('No se puede agendar en días pasados', true);
        modalNuevaCita({ eid: b.dataset.eid, fecha: b.dataset.fecha, hora: aHora(min) }); break;
      }
      case 'nueva-cita': modalNuevaCita(); break;
      case 'ver-cita': modalCita(id); break;
      case 'atender': metodoCobro = 'Efectivo'; modalCobrar(id); break;
      case 'editar-cobro': { const c = db.citas.find((x) => x.id === id); metodoCobro = c.metodo || 'Efectivo'; modalCobrar(id); break; }
      case 'metodo-cobro': metodoCobro = b.dataset.m; document.querySelectorAll('.metodo').forEach((x) => x.classList.toggle('activo', x === b)); break;
      case 'estado': {
        const c = db.citas.find((x) => x.id === id); const nuevo = b.dataset.e;
        if (nuevo === 'reservada' && c.estado === 'cancelada') { const choca = citasDe(c.fecha, c.eid).some((x) => x.id !== c.id && x.estado !== 'cancelada' && aMin(x.ini) < aMin(c.fin) && aMin(x.fin) > aMin(c.ini)); if (choca) return toast('Ese horario ya lo ocupó otra cita', true); }
        if (c.estado === 'atendida' && !confirmar(nuevo === 'novino' ? '¿Cambiar a "No vino"? Se borra el cobro de esta cita.' : '¿Volver a "Reservada"? Se borra el cobro de esta cita.')) return;
        c.estado = nuevo; if (nuevo !== 'atendida') { delete c.cobrado; delete c.metodo; }
        guardar(); cerrarModal(); render(); toast(nuevo === 'novino' ? 'Marcada: no vino' : 'Cita reservada de nuevo'); break; }
      case 'cancelar-cita': if (confirmar('¿Cancelar esta cita? El horario queda libre otra vez.')) { db.citas.find((x) => x.id === id).estado = 'cancelada'; guardar(); cerrarModal(); render(); toast('Cita cancelada · el horario quedó libre'); } break;
      case 'ver-cliente': modalCliente(id); break;
      case 'nuevo-cliente': modalFormCliente(); break;
      case 'editar-cliente': modalFormCliente(id); break;
      case 'cita-cliente': modalNuevaCita({ cliente: cliente(id) }); break;
      case 'pestana-caja': cajaVista.pestana = b.dataset.p; render(); break;
      case 'ver-mes': cajaVista.mes = b.dataset.m; cajaVista.pestana = 'mes'; render(); window.scrollTo(0, 0); break;
      case 'nuevo-serv': modalServicio(); break;
      case 'editar-serv': modalServicio(id); break;
      case 'borrar-serv': if (confirmar('¿Eliminar este servicio? Las citas anteriores se conservan.')) { db.servicios = db.servicios.filter((x) => x.id !== id); guardar(); cerrarModal(); render(); toast('Servicio eliminado'); } break;
      case 'editar-est': modalEstilista(id); break;
      case 'nuevo-bloqueo': modalBloqueo(); break;
      case 'borrar-bloqueo': db.bloqueos = db.bloqueos.filter((x) => x.id !== id); guardar(); render(); toast('Bloqueo quitado'); break;
      case 'ver-correo': { const c = db.correos.find((x) => x.id === id); abrirModal('Correo', `<p class="correo-meta"><strong>Para:</strong> ${esc(c.para.join(', '))}<br><strong>Asunto:</strong> ${esc(c.asunto)}</p><div class="correo-cuerpo">${esc(c.cuerpo)}</div><p class="nota-suave">Muestra: este correo es simulado.</p>`); break; }
      case 'res-serv': reserva.sid = id; reserva.eid = ''; reserva.hora = ''; reserva.paso = 2; render(); window.scrollTo(0, 0); break;
      case 'res-est': reserva.eid = id; reserva.hora = ''; reserva.fecha = ''; reserva.mes = hoyISO().slice(0, 7); reserva.paso = 3; render(); window.scrollTo(0, 0); break;
      case 'res-mes': { const [y, m] = reserva.mes.split('-').map(Number); const d = new Date(y, m - 1 + Number(b.dataset.d), 1); reserva.mes = `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}`; render(); break; }
      case 'res-cambiar-dia': reserva.fecha = ''; reserva.hora = ''; render(); break;
      case 'res-dia': reserva.fecha = b.dataset.f; reserva.mes = b.dataset.f.slice(0, 7); reserva.hora = ''; render(); window.scrollTo(0, Math.min(window.scrollY, 380)); break;
      case 'res-hora': reserva.hora = b.dataset.h; reserva.paso = 4; render(); window.scrollTo(0, 0); break;
      case 'res-atras': if (reserva.paso === 3 && reserva.fecha) { reserva.fecha = ''; reserva.hora = ''; } else if (reserva.paso === 4) { reserva.paso = 3; reserva.hora = ''; } else reserva.paso--; render(); break;
      case 'reserva-nueva': reserva = null; render(); break;
      case 'csv-mes': { const m = cajaVista.mes; descargarCSV(`citas-${m}.csv`, [['Fecha', 'Hora', 'Cliente', 'Servicio', 'Estilista', 'Estado', 'Cobrado', 'Medio de pago'], ...db.citas.filter((c) => c.fecha.startsWith(m)).sort((x, y) => (x.fecha + x.ini).localeCompare(y.fecha + y.ini)).map((c) => [c.fecha, c.ini, cliente(c.cid).nombre, servicio(c.sid) ? servicio(c.sid).nombre : '', estilista(c.eid).nombre, ESTADOS[c.estado][0], c.cobrado || '', c.metodo || ''])]); break; }
      case 'csv-anio': { const an = cajaVista.anio; descargarCSV(`caja-${an}.csv`, [['Mes', 'Citas atendidas', 'No llegaron', 'Cobrado'], ...MESES.map((nm, i) => { const r = resumenCitas(db.citas.filter((c) => c.fecha.startsWith(`${an}-${String(i + 1).padStart(2, '0')}`))); return [nm, r.atendidas, r.novino, r.total]; })]); break; }
      case 'cerrar-modal': cerrarModal(); break;
    }
  });
  document.addEventListener('change', (e) => {
    const t = e.target;
    if (['nc-serv', 'nc-est', 'nc-fecha'].includes(t.id)) { modal._preHora = null; actualizarHoras(); }
    if (t.id === 'nc-cli') { const c = db.clientes.find((x) => x.nombre === t.value); if (c) { $('#nc-tel').value = c.tel || ''; $('#nc-correo').value = c.correo || ''; } }
    if (t.id === 'cal-fecha' && t.value) { vistaAgenda.fecha = t.value; render(); }
    if (t.id === 'cal-est') { vistaAgenda.eid = t.value; render(); }
    if (t.id === 'sel-mes') { cajaVista.mes = t.value; render(); }
    if (t.id === 'sel-anio') { cajaVista.anio = t.value; render(); }
    if (t.id === 'bl-todo') $('#bl-horas').classList.toggle('oculto', t.checked);
    if (t.classList.contains('h-activo')) { const f = t.closest('.horario__fila'); f.querySelector('.horario__horas').classList.toggle('oculto', !t.checked); f.querySelector('.horario__libre').classList.toggle('oculto', t.checked); }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'buscar-cli') { buscaCli = e.target.value; render(); const n = $('#buscar-cli'); n.focus(); n.setSelectionRange(n.value.length, n.value.length); } });
  document.addEventListener('submit', (e) => {
    e.preventDefault(); const f = e.target;
    if (f.id === 'form-cita') {
      const sv = servicio($('#nc-serv').value), eid = $('#nc-est').value, fecha = $('#nc-fecha').value, hora = $('#nc-hora').value;
      const nombre = $('#nc-cli').value.trim();
      if (!sv || !hora || !nombre) return toast('Completa servicio, hora y cliente', true);
      if (!horasLibres(eid, fecha, sv.duracion).includes(aMin(hora))) return toast('Esa hora ya no está libre', true);
      const cl = buscarOCrearCliente(nombre, $('#nc-tel').value.trim(), $('#nc-correo').value.trim());
      const c = { id: uid(), eid, sid: sv.id, fecha, ini: hora, fin: aHora(aMin(hora) + sv.duracion), cid: cl.id, estado: 'reservada', origen: 'local' };
      db.citas.push(c); if (cl.correo) registrarCorreos(c); guardar(); cerrarModal();
      vistaAgenda.fecha = fecha; render();
      toast(`Cita agendada · ${cl.correo ? 'confirmación enviada a ' + cl.correo : 'sin correo del cliente'}`);
    }
    if (f.id === 'form-cliente') {
      const id = f.dataset.id;
      const d = { nombre: $('#cl-nombre').value.trim(), tel: $('#cl-tel').value.trim(), correo: $('#cl-correo').value.trim(), nota: $('#cl-nota').value.trim() };
      if (!d.nombre) return;
      const tel = d.tel.replace(/\D/g, '');
      const dup = tel && db.clientes.find((x) => x.id !== id && (x.tel || '').replace(/\D/g, '') === tel);
      if (dup) return toast('Ya hay un cliente con ese celular: ' + dup.nombre, true);
      if (id) { Object.assign(cliente(id), d); guardar(); render(); modalCliente(id); toast('Datos del cliente guardados'); }
      else { const c = { id: 'c' + uid(), ...d }; db.clientes.push(c); guardar(); render(); modalCliente(c.id); toast('Cliente creado'); }
    }
    if (f.id === 'form-cobro') {
      const c = db.citas.find((x) => x.id === f.dataset.id); const editado = c.estado === 'atendida'; c.estado = 'atendida'; c.cobrado = num($('#cb-monto').value); c.metodo = metodoCobro;
      guardar(); cerrarModal(); render(); toast(`${editado ? 'Cobro actualizado' : 'Cobrado'} ${plata(c.cobrado)} · ${c.metodo}`);
    }
    if (f.id === 'form-reserva') {
      const R = reserva; const sv = servicio(R.sid);
      R.datos = { nombre: $('#r-nombre').value.trim(), tel: $('#r-tel').value.trim(), correo: $('#r-correo').value.trim() };
      let eid = R.eid;
      if (eid === 'cualquiera') eid = sv.estilistas.find((x) => horasLibres(x, R.fecha, sv.duracion).includes(aMin(R.hora)));
      if (!eid || !horasLibres(eid, R.fecha, sv.duracion).includes(aMin(R.hora))) { R.paso = 3; render(); return toast('Esa hora acaba de ocuparse. Escoge otra.', true); }
      R.eid = eid;
      const cl = buscarOCrearCliente(R.datos.nombre, R.datos.tel, R.datos.correo);
      const c = { id: uid(), eid, sid: sv.id, fecha: R.fecha, ini: R.hora, fin: aHora(aMin(R.hora) + sv.duracion), cid: cl.id, estado: 'reservada', origen: 'cliente' };
      db.citas.push(c); registrarCorreos(c); guardar(); R.paso = 5; render(); window.scrollTo(0, 0);
    }
    if (f.id === 'form-serv') {
      const id = f.dataset.id; const est = [...document.querySelectorAll('.sv-est:checked')].map((x) => x.value);
      if (!est.length) return toast('Escoge al menos un estilista', true);
      const d = { nombre: $('#sv-nombre').value.trim(), duracion: num($('#sv-dur').value), precio: num($('#sv-precio').value), estilistas: est };
      if (id) Object.assign(servicio(id), d); else db.servicios.push({ id: 's' + uid(), ...d });
      guardar(); cerrarModal(); render(); toast(id ? 'Servicio actualizado' : 'Servicio creado');
    }
    if (f.id === 'form-est') {
      const e2 = estilista(f.dataset.id); e2.nombre = $('#es-nombre').value.trim() || e2.nombre; e2.correo = $('#es-correo').value.trim();
      document.querySelectorAll('.horario__fila').forEach((r) => { const d = r.dataset.d; e2.horario[d] = { activo: r.querySelector('.h-activo').checked, ini: r.querySelector('.h-ini').value, fin: r.querySelector('.h-fin').value, almIni: r.querySelector('.h-ai').value, almFin: r.querySelector('.h-af').value }; });
      guardar(); cerrarModal(); render(); toast('Horario guardado');
    }
    if (f.id === 'form-correos') { db.negocio.correos = $('#neg-correos').value.split(',').map((x) => x.trim()).filter(Boolean); guardar(); toast('Correos guardados'); }
    if (f.id === 'form-bloqueo') {
      const sel = esAdmin() ? $('#bl-est').value : sesion.eid; const todo = $('#bl-todo').checked;
      const ids = sel === 'todos' ? db.equipo.map((x) => x.id) : [sel];
      ids.forEach((eid) => db.bloqueos.push({ id: uid(), eid, fecha: $('#bl-fecha').value, ini: todo ? '' : $('#bl-ini').value, fin: todo ? '' : $('#bl-fin').value, motivo: $('#bl-motivo').value.trim() }));
      guardar(); cerrarModal(); render(); toast('Horario bloqueado · no se podrá reservar ahí');
    }
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && !modal.hidden) cerrarModal(); });
  window.addEventListener('hashchange', () => { cerrarModal(); render(); window.scrollTo(0, 0); });

  render();
})();
