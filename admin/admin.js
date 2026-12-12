/* Área de administración de Triángulo Digital.
 * Inicia sesión con el mismo proyecto de Supabase que seguesdigital.com (clave publicable)
 * y habla con los endpoints de administración de seguesdigital.com, que comprueban el rol de staff. */
(function () {
  var SUPABASE_URL = "https://c--1d14360b-d74a-4162-b0ae-adb805dc0158-prod.lovable.cloud";
  var SUPABASE_KEY = "sb_publishable_uPqhHJCQytGULontI6sG5g_5Glzsb33";
  var API = "https://seguesdigital.com/api/admin/solicitudes-estudiantes";
  var REMEMBER = "td_admin_recordar";

  function safe(fn, fallback) { try { return fn(); } catch (e) { return fallback; } }
  function remember() { return safe(function () { return localStorage.getItem(REMEMBER) !== "0"; }, true); }
  // Con «Mantener sesión iniciada» la sesión vive en localStorage; si no, solo en esta pestaña.
  var storage = {
    getItem: function (k) { return safe(function () { return (remember() ? localStorage : sessionStorage).getItem(k); }, null); },
    setItem: function (k, v) { safe(function () { (remember() ? localStorage : sessionStorage).setItem(k, v); }); },
    removeItem: function (k) { safe(function () { localStorage.removeItem(k); sessionStorage.removeItem(k); }); }
  };
  var client = window.supabase.createClient(SUPABASE_URL, SUPABASE_KEY, {
    auth: { storage: storage, persistSession: true, autoRefreshToken: true, detectSessionInUrl: false, storageKey: "td-admin-auth" }
  });

  function esc(v) {
    return String(v == null ? "" : v).replace(/[&<>"']/g, function (c) {
      return { "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c];
    });
  }

  async function token() {
    var r = await client.auth.getSession();
    return r.data && r.data.session ? r.data.session.access_token : null;
  }

  async function api(method, params, body) {
    var t = await token();
    if (!t) return { ok: false, error: "no_autenticado", status: 401 };
    var url = API + (params ? "?" + new URLSearchParams(params).toString() : "");
    try {
      var res = await fetch(url, {
        method: method,
        headers: Object.assign({ Authorization: "Bearer " + t, Accept: "application/json" }, body ? { "Content-Type": "application/json" } : {}),
        body: body ? JSON.stringify(body) : undefined
      });
      var data = await res.json().catch(function () { return {}; });
      data.status = res.status;
      if (!res.ok && data.ok !== false) data.ok = false;
      return data;
    } catch (e) {
      return { ok: false, error: "red", status: 0 };
    }
  }

  var MSG = {
    no_autenticado: "Tu sesión ha caducado. Vuelve a iniciar sesión.",
    sin_permiso: "Esta cuenta no tiene permisos de administración de la academia.",
    ya_revisada: "Esta solicitud ya estaba revisada. Se ha actualizado la lista.",
    stripe: "No se ha podido crear el enlace de pago en Stripe. La solicitud sigue pendiente; inténtalo de nuevo.",
    red: "No hay conexión con el servidor. Revisa tu conexión e inténtalo de nuevo.",
    no_encontrada: "Esta solicitud ya no existe. Se ha actualizado la lista.",
    servidor: "Error del servidor. Inténtalo de nuevo en unos minutos.",
    "Invalid login credentials": "Correo o contraseña incorrectos."
  };
  function message(code) { return MSG[code] || "Ha ocurrido un error (" + esc(code || "desconocido") + "). Inténtalo de nuevo."; }

  // ==== BORRADOR: Segmentación y mensajes de captación (no ejecuta envíos) ====
  // Propuesta inicial: añadir lista y borrador de mensajes como referencia del agente (esto NO envía nada ni lee datos personales)
  var CAPTACION_BORRADOR = {
    segmentos: [
      {
        segmento: "Empresas relacionadas con tecnología IA",
        criterio: "Buzones genéricos identificados por dominio corporativo y palabras clave IA, desarrollo, consultoría digital."
      },
      {
        segmento: "Startups de software educativo",
        criterio: "Dominios detectados en bases de startups/academias/consultoras educación digital."
      },
      {
        segmento: "Agencias de marketing digital",
        criterio: "Buzones infos@, contacto@, formacion@ en agencias de visibilidad online."
      }
    ],
    mensajes: [
      {
        asunto: "Formación práctica para crear webs y apps con IA — Oferta exclusiva empresas (385€)",
        cuerpo: "Hola,\n\n¿Quieres que tu equipo aprenda a construir webs o apps usando inteligencia artificial, sin necesitar experiencia previa en desarrollo? Ofrecemos el Máster Triángulo Digital (385€ + IVA edición 2026) basado en proyectos 100% reales y mentoría directa con Víctor Segués.\n\nMás información y temario: https://academia.seguesdigital.com/formacion.html\n\nSi deseas más detalles o una demo, responde a este correo. Puedes solicitar baja en cualquier momento.\n\nUn saludo,\nEquipo Triángulo Digital"
      },
      {
        asunto: "¿Buscas formación de vanguardia en web y agentes IA para tu empresa?",
        cuerpo: "Hola,\n\nDesde la academia Triángulo Digital ayudamos a equipos a dominar la creación de proyectos digitales con IA: Next.js, Tailwind, Supabase y agentes. Ofrecemos acceso directo a la edición 2026 con garantía de devolución de 15 días.\nConsulta el temario completo o solicita demo: https://academia.seguesdigital.com/formacion.html\n\nResponde a este correo para saber más o gestionar tu baja.\n\nGracias,\nVíctor Segués / Triángulo Digital"
      },
      {
        asunto: "Capacita a tu equipo en desarrollo web moderno con IA (garantía incluida)",
        cuerpo: "Hola,\n\n¿Te interesa que tu equipo maneje las últimas técnicas de desarrollo web y apps con inteligencia artificial? El Máster Triángulo Digital está abierto para inscripciones (lanzamiento 385€ + IVA, acceso vitalicio, mentoría semanal).\n\nInfórmate sobre el temario y condiciones aquí:\nhttps://academia.seguesdigital.com/formacion.html\n\nPara solicitud de baja responde a este correo.\n\nUn saludo,\nTriángulo Digital - Segués Digital"
      }
    ]
  };
  window.TDAdmin = {
    client: client, api: api, esc: esc, message: message,
    setRemember: function (on) { safe(function () { localStorage.setItem(REMEMBER, on ? "1" : "0"); }); },
    signOut: async function () { await client.auth.signOut(); location.replace("/admin/login/"); }
  };
})();
