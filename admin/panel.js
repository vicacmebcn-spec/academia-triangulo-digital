/* Panel de solicitudes de descuento para estudiantes Y dashboard de prospección de partners (captación). Datos reales de alumnos y pipeline de partnerships. */
(async function () {
  var A = window.TDAdmin, esc = A.esc;
  var state = { estado: "pendiente", q: "", items: [], selected: null, busy: false };
  var $ = function (id) { return document.getElementById(id); };

  var BADGE = {
    pendiente: ["Pendiente", "bg-error-container/40 text-error border border-error/30"],
    aprobada: ["Aprobada", "bg-tertiary-container/25 text-tertiary border border-tertiary/30"],
    rechazada: ["Rechazada", "bg-surface-container-highest text-on-surface-variant border border-outline-variant/40"]
  };
  function badge(st, extra) {
    var b = BADGE[st] || [st, "bg-surface-container-high text-on-surface-variant"];
    return '<span class="px-2.5 py-0.5 rounded-full font-label-sm text-label-sm ' + b[1] + " " + (extra || "") + '">' + esc(b[0]) + "</span>";
  }
  function ago(iso) {
    if (!iso) return "";
    var d = new Date(iso), m = Math.round((Date.now() - d) / 60000);
    if (m < 1) return "Ahora mismo";
    if (m < 60) return "Hace " + m + " min";
    var h = Math.round(m / 60); if (h < 24) return "Hace " + h + " h";
    var days = Math.round(h / 24); if (days === 1) return "Ayer"; if (days < 7) return "Hace " + days + " días";
    return d.toLocaleDateString("es-ES", { day: "numeric", month: "short", year: "numeric" });
  }
  function fullDate(iso) {
    return iso ? new Date(iso).toLocaleString("es-ES", { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" }) : "";
  }
  function msg(text, kind) {
    var el = $("globalMsg");
    if (!text) { el.hidden = true; return; }
    el.className = "font-body-sm text-body-sm rounded-lg px-4 py-3 border " +
      (kind === "ok" ? "bg-tertiary-container/20 text-tertiary border-tertiary/30" : "bg-error-container/20 text-error border-error/30");
    el.textContent = text; el.hidden = false;
  }
  function authFail(r) {
    if (r.error === "no_autenticado" || r.error === "sin_permiso") {
      if (r.error === "sin_permiso") A.client.auth.signOut();
      location.replace("/admin/login/");
      return true;
    }
    return false;
  }

  function paintTabs() {
    document.querySelectorAll(".filter-tab").forEach(function (b) {
      var on = b.getAttribute("data-filter") === state.estado;
      b.className = "filter-tab px-3.5 py-2 rounded-lg font-label-md text-label-md border transition-all " +
        (on ? "bg-primary-container/20 text-primary border-primary/40" : "bg-surface-container text-on-surface-variant border-outline-variant/20 hover:text-on-surface");
    });
  }

  function renderList() {
    var list = $("requestsList");
    if (!state.items.length) {
      list.innerHTML = '<p class="p-6 font-body-sm text-body-sm text-on-surface-variant">' +
        (state.q ? "No hay solicitudes que coincidan con la búsqueda." : "No hay solicitudes en esta vista.") + "</p>";
      return;
    }
    list.innerHTML = state.items.map(function (it) {
      var sel = state.selected === it.id;
      return '<div class="request-row cursor-pointer p-5 border-l-4 transition-all ' +
        (sel ? "bg-surface-container/90 border-primary-container" : "border-transparent hover:bg-surface-container/60") +
        '" data-id="' + esc(it.id) + '" tabindex="0" role="button">' +
        '<div class="flex flex-col sm:flex-row sm:items-center justify-between gap-4"><div class="space-y-1 min-w-0">' +
        '<div class="flex items-center gap-2.5 flex-wrap"><h3 class="font-title-md text-title-md text-on-surface">' + esc(it.nombre) + "</h3>" + badge(it.status) + "</div>" +
        '<p class="font-body-sm text-body-sm text-on-surface-variant break-all">' + esc(it.email) + "</p>" +
        '<p class="font-body-sm text-body-sm text-outline flex items-center gap-1.5"><span class="material-symbols-outlined text-[15px]">school</span>' +
        esc(it.centroEstudios) + ' · <span class="text-on-surface-variant">' + esc(ago(it.createdAt)) + "</span></p></div>" +
        '<span class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg font-label-md text-label-md ' +
        (sel ? "bg-primary-container text-on-primary-container" : "bg-surface-container-high text-on-surface border border-outline-variant/30") +
        '">Revisar<span class="material-symbols-outlined text-[16px]">arrow_forward</span></span></div></div>';
    }).join("");
  }

  function renderDetail() {
    var box = $("detail"), it = state.items.filter(function (x) { return x.id === state.selected; })[0];
    if (!it) { box.innerHTML = '<p class="font-body-sm text-body-sm text-on-surface-variant">Selecciona una solicitud para revisarla.</p>'; return; }
    var icon = it.fileExt === "pdf" ? "picture_as_pdf" : "image";
    var doc = it.documentUrl
      ? '<div class="grid grid-cols-2 gap-2.5 pt-1">' +
        '<a href="' + esc(it.documentUrl) + '" target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-high text-on-surface border border-outline-variant/30 font-label-md text-label-md hover:border-primary/50"><span class="material-symbols-outlined text-[16px]">visibility</span>Ver documento</a>' +
        '<a href="' + esc(it.documentUrl) + '" download target="_blank" rel="noopener noreferrer" class="inline-flex items-center justify-center gap-1.5 px-3 py-2 rounded-lg bg-surface-container-high text-on-surface border border-outline-variant/30 font-label-md text-label-md hover:border-primary/50"><span class="material-symbols-outlined text-[16px]">download</span>Descargar</a></div>' +
        '<p class="font-body-sm text-body-sm text-outline text-[12px]">El enlace al documento caduca a los 10 minutos; si falla, recarga el panel.</p>'
      : '<p class="font-body-sm text-body-sm text-error">El documento ya no está disponible.</p>';
    var actions;
    if (it.status === "pendiente") {
      actions = '<div class="space-y-3 pt-2">' +
        '<button type="button" id="approveBtn" class="w-full inline-flex items-center justify-center gap-2 px-4 py-3 rounded-xl bg-primary-container text-on-primary-container font-label-md text-label-md hover:bg-primary transition-all active:scale-[0.99] disabled:opacity-60"><span class="material-symbols-outlined text-[18px]">check_circle</span>Aprobar y enviar enlace Stripe (' + esc(state.price) + ")</button>" +
        '<button type="button" id="rejectBtn" class="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl bg-error-container/25 text-error border border-error/30 font-label-md text-label-md hover:bg-error-container/40 transition-all disabled:opacity-60"><span class="material-symbols-outlined text-[18px]">cancel</span>Rechazar solicitud</button>' +
        '<p class="font-body-sm text-body-sm text-on-surface-variant text-[12px] leading-relaxed bg-surface-container-low/70 p-3 rounded-lg border border-outline-variant/15">Al aprobar se crea un enlace privado de pago de Stripe (' + esc(state.price) + ") de un solo uso y se envía automáticamente por correo a " + esc(it.email) + ". Al rechazar, el alumno recibe un correo para que vuelva a enviar la documentación.</p></div>";
    } else {
      actions = '<div class="space-y-3 pt-2 font-body-sm text-body-sm text-on-surface-variant">' +
        "<p>" + (it.status === "aprobada" ? "Aprobada" : "Rechazada") + " el " + esc(fullDate(it.reviewedAt)) + ".</p>" +
        (it.notifiedAt ? "<p>Correo enviado al alumno el " + esc(fullDate(it.notifiedAt)) + ".</p>" : '<p class="text-error">No consta el envío del correo al alumno.</p>') +
        (it.paymentLinkUrl
          ? '<div class="flex items-center gap-2 mt-2"><span class="font-code-snippet text-code-snippet text-on-surface-variant truncate bg-surface-container-lowest px-3 py-1.5 rounded-lg border border-outline-variant/20 flex-1 min-w-0">' + esc(it.paymentLinkUrl.replace(/^https:\/\//, "")) + "</span>" +
            '<button type="button" id="copyLinkBtn" class="shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-lg bg-primary-container text-on-primary-container font-label-md text-label-md hover:bg-primary transition-colors"><span class="material-symbols-outlined text-[16px]">content_copy</span><span>Copiar enlace</span></button></div>'
          : "") + "</div>";
    }
    box.innerHTML =
      '<div class="flex items-start justify-between gap-4 pb-4 border-b border-outline-variant/20"><div class="min-w-0">' +
      '<span class="font-label-sm text-label-sm text-primary uppercase tracking-wider">Detalle de solicitud</span>' +
      '<h2 class="font-headline-sm text-headline-sm text-on-surface mt-1 break-words">' + esc(it.nombre) + "</h2>" +
      '<p class="font-body-sm text-body-sm text-outline mt-1">Recibida el ' + esc(fullDate(it.createdAt)) + "</p></div>" + badge(it.status, "px-3 py-1 shrink-0") + "</div>" +
      '<div class="space-y-3.5">' +
      row("mail", "Email", '<a class="hover:text-primary break-all" href="mailto:' + esc(it.email) + '">' + esc(it.email) + "</a>") +
      row("call", "Teléfono / WhatsApp", it.telefono ? esc(it.telefono) : '<span class="text-outline">No indicado</span>') +
      row("account_balance", "Centro de estudios", esc(it.centroEstudios)) + "</div>" +
      '<div class="bg-surface-container-lowest border border-outline-variant/25 rounded-xl p-4 space-y-3"><div class="flex items-center gap-3">' +
      '<div class="w-10 h-10 rounded-lg bg-primary-container/15 border border-primary/30 flex items-center justify-center text-primary shrink-0"><span class="material-symbols-outlined text-[22px]">' + icon + "</span></div>" +
      '<div class="min-w-0 flex-1"><p class="font-label-md text-label-md text-on-surface truncate">Matrícula o carné (' + esc((it.fileExt || "").toUpperCase()) + ")</p>" +
      '<p class="font-body-sm text-body-sm text-outline text-[12px]">Documento aportado por el alumno</p></div></div>' + doc + "</div>" + actions;

    var ap = $("approveBtn"), rj = $("rejectBtn"), cp = $("copyLinkBtn");
    if (ap) ap.onclick = function () { decide(it, "aprobar"); };
    if (rj) rj.onclick = function () { decide(it, "rechazar"); };
    if (cp) cp.onclick = function () {
      navigator.clipboard.writeText(it.paymentLinkUrl).then(function () { cp.lastChild.textContent = "¡Copiado!"; setTimeout(function () { cp.lastChild.textContent = "Copiar enlace"; }, 1800); });
    };
  }
  function row(icon, label, value) {
    return '<div class="flex items-center gap-3 text-on-surface"><span class="material-symbols-outlined text-outline text-[20px]">' + icon + "</span><div class=\"min-w-0\">" +
      '<p class="font-label-sm text-label-sm text-outline">' + label + '</p><p class="font-body-sm text-body-sm text-on-surface">' + value + "</p></div></div>";
  }

  async function decide(it, accion) {
    if (state.busy) return;
    var q = accion === "aprobar"
      ? "¿Aprobar la solicitud de " + it.nombre + " y enviarle por correo su enlace de pago de " + state.price + "?"
      : "¿Rechazar la solicitud de " + it.nombre + "? Se le enviará un correo para que vuelva a enviar la documentación.";
    if (!confirm(q)) return;
    state.busy = true; msg("");
    document.querySelectorAll("#approveBtn,#rejectBtn").forEach(function (b) { b.disabled = true; });
    var r = await A.api("POST", null, { id: it.id, accion: accion });
    state.busy = false;
    if (authFail(r)) return;
    if (!r.ok) { msg(A.message(r.error)); await load(); return; }
    msg(accion === "aprobar" ? "Solicitud aprobada. Hemos enviado a " + it.email + " su enlace de pago." : "Solicitud rechazada y alumno avisado por correo.", "ok");
    await load(it.id);
  }

  async function load(keep) {
    var r = await A.api("GET", { estado: state.estado, q: state.q });
    if (authFail(r)) return;
    if (!r.ok) { msg(A.message(r.error)); return; }
    state.items = r.items || [];
    state.price = r.studentPrice || "154 € + IVA";
    $("kpiPrice").textContent = state.price;
    $("promoBadge").textContent = "Descuento -60% · " + state.price;
    var c = r.counts || {};
    $("kpiPending").textContent = c.pendiente || 0;
    $("kpiApproved").textContent = c.aprobada || 0;
    $("kpiRejected").textContent = c.rechazada || 0;
    document.querySelectorAll("[data-count]").forEach(function (s) { s.textContent = "(" + (c[s.getAttribute("data-count")] || 0) + ")"; });
    if (r.admin) {
      var name = r.admin.nombre || r.admin.email || "Admin";
      $("adminName").textContent = "Admin · " + name;
      $("adminInitials").textContent = name.split(/[\s@.]+/).filter(Boolean).slice(0, 2).map(function (w) { return w[0].toUpperCase(); }).join("");
    }
    var still = state.items.some(function (x) { return x.id === (keep || state.selected); });
    state.selected = still ? (keep || state.selected) : (state.items[0] && window.innerWidth >= 1024 ? state.items[0].id : null);
    renderList(); renderDetail();
  }

  // Sección extra: panel de pipeline de partners (captación)
  // ============
  var dummyPipeline = [
    // Demo leads: esto SE debe leer de almacenamiento persistente, integrarse a futuro con backend
    { id: 1, nombre: "FP Informática XYZ", segmento: "Centro FP", fuente: "Email", estado: "nuevo", observaciones: "Contacto correo info@ recibido, pendiente respuesta" },
    { id: 2, nombre: "Coworking Génesis", segmento: "Coworking", fuente: "Web", estado: "activo", observaciones: "Demostraron interés, se envió propuesta, esperando feedback" },
    { id: 3, nombre: "Asoc. Jóvenes Emprendedores Alfa", segmento: "Asociación", fuente: "Evento", estado: "en negociación", observaciones: "Primera reunión realizada, piden condiciones para estudiantes" },
    { id: 4, nombre: "Escuela Diseño Beta", segmento: "Escuela", fuente: "LinkedIn", estado: "no interesado", observaciones: "Rechazaron por no ajuste temario" }
  ];
function renderPipeline() {
    var html = '<section class="mb-10"><h2 class="font-title-md text-title-md mb-4">Pipeline captación de partners</h2>' +
        '<div class="overflow-x-auto"><table class="w-full text-left border rounded-xl font-body-sm text-sm bg-surface-container-low"><thead><tr>' +
        '<th class="px-4 py-2">Entidad</th><th class="px-4 py-2">Segmento</th><th class="px-4 py-2">Fuente</th><th class="px-4 py-2">Estado</th><th class="px-4 py-2">Observaciones</th><th class="px-4 py-2">&nbsp;</th>' +
        '</tr></thead><tbody>' +
    dummyPipeline.map(function(l) {
      var opts = ['nuevo','activo','en negociación','cerrado','no interesado'].map(function(st) {
        return '<option'+(l.estado===st?' selected':'')+'>'+st+'</option>';
      }).join("");
      return '<tr class="border-b"><td class="px-4 py-2">'+esc(l.nombre)+'</td>'+
        '<td class="px-4 py-2">'+esc(l.segmento)+'</td>'+
        '<td class="px-4 py-2">'+esc(l.fuente)+'</td>'+
        '<td class="px-4 py-2"><select class="partner-status px-2 py-1 rounded bg-surface-container border border-outline-variant/30" data-id="'+l.id+'">'+opts+'</select></td>'+
      '<td class="px-4 py-2"><input class="partner-obs px-2 py-1 border" data-id="'+l.id+'" value="'+esc(l.observaciones)+'"></td>'+
      '<td class="px-4 py-2"><button class="del-partner text-error underline" data-id="'+l.id+'">Eliminar</button></td></tr>';
    }).join("")+
    '</tbody></table></div>'+ 
    '<button id="addPartnerBtn" class="mt-4 px-4 py-2 rounded-lg bg-primary-container text-on-primary-container">Añadir nuevo partner</button></section>';
    var cont = document.getElementById("pipelineBox");
    if (!cont) {
      var wrap = document.createElement('div');
      wrap.id = "pipelineBox";
      var anchor = document.querySelector("#mainPanel")||document.body; 
      anchor.parentNode.insertBefore(wrap, anchor);
    }
    document.getElementById("pipelineBox").innerHTML = html;
    // Eventos para cambiar estado y observaciones
    document.querySelectorAll(".partner-status").forEach(function(sel){
      sel.onchange = function(){
        var id = Number(sel.getAttribute('data-id'));
        var l = dummyPipeline.find(function(x){return x.id===id});
        if (l) l.estado = sel.value;
      };
    });
    document.querySelectorAll(".partner-obs").forEach(function(inp){
      inp.onblur = function(){
        var id = Number(inp.getAttribute('data-id'));
        var l = dummyPipeline.find(function(x){return x.id===id});
        if (l) l.observaciones = inp.value;
      };
    });
    document.querySelectorAll(".del-partner").forEach(function(btn){
      btn.onclick = function(){
        var id = Number(btn.getAttribute('data-id'));
        var ix = dummyPipeline.findIndex(function(x){return x.id===id});
        if(ix>=0){ dummyPipeline.splice(ix,1); renderPipeline(); }
      };
    });
    document.getElementById('addPartnerBtn').onclick = function(){
      var nombre = prompt("Nombre del partner (entidad)");
      if(!nombre) return;
      var segmento = prompt("Segmento (Centro FP, Coworking, Asociación, Escuela)");
      if(!segmento) return;
      var fuente = prompt("Fuente del lead (Email, Web, LinkedIn, Evento...)");
      if(!fuente) fuente = "";
      dummyPipeline.push({
        id: Date.now(), nombre: nombre, segmento: segmento, fuente: fuente, estado: "nuevo", observaciones: ""
      });
      renderPipeline();
    };
  }
  // Muestra el bloque nada más cargar (antes del panel solicitudes)
  renderPipeline();

// Sin sesión → al login.
  var s = await A.client.auth.getSession();
  if (!s.data || !s.data.session) { location.replace("/admin/login/"); return; }

  $("logoutBtn").onclick = A.signOut;
  $("requestsList").addEventListener("click", function (e) {
    var rowEl = e.target.closest(".request-row"); if (!rowEl) return;
    state.selected = rowEl.getAttribute("data-id"); renderList(); renderDetail();
    if (window.innerWidth < 1024) $("detail").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  $("requestsList").addEventListener("keydown", function (e) { if (e.key === "Enter" && e.target.classList.contains("request-row")) e.target.click(); });
  document.querySelectorAll(".filter-tab").forEach(function (b) {
    b.onclick = function () { state.estado = b.getAttribute("data-filter"); paintTabs(); load(); };
  });
  var t; $("searchInput").addEventListener("input", function (e) { clearTimeout(t); t = setTimeout(function () { state.q = e.target.value.trim(); load(); }, 300); });
  paintTabs();
  await load();
})();
