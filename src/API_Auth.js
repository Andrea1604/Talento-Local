// Función temporal solo para pedir permisos de Google
function pedirPermisos() {
  GmailApp.getInboxUnreadCount();
}

// Solicitar acceso mediante PIN
function solicitarAcceso(correo) {
  if (!correo) return { success: false, message: "Correo inválido." };
  correo = correo.toLowerCase().trim();
  
  // Generar PIN aleatorio de 6 dígitos
  var pin = Math.floor(100000 + Math.random() * 900000).toString();
  var expiracion = new Date(new Date().getTime() + 15 * 60000); // 15 minutos
  
  // Guardar en la tabla Tokens
  var sheet = getSafeSheet('Tokens');
  // Buscar si ya existe para reemplazar o limpiar (por simplicidad, solo añadimos y buscamos el último)
  sheet.appendRow([correo, pin, '', expiracion]);
  
  // Enviar correo
  var asunto = "Tu código de acceso a Talento Local";
  var mensaje = "Hola,\n\nTu código de acceso es: " + pin + "\n\nEste código expira en 15 minutos.\n\nSaludos,\nEl equipo de Talento Local.";
  
  try {
    GmailApp.sendEmail(correo, asunto, mensaje);
    return { success: true, message: "Se ha enviado un código a tu correo." };
  } catch(e) {
    return { success: false, message: "Error al enviar el correo. Verifica que tu cuenta tenga permisos." };
  }
}

// Verificar el PIN ingresado por el usuario
function verificarPIN(correo, pin) {
  correo = correo.toLowerCase().trim();
  var tokens = getTableData('Tokens');
  var ahora = new Date();
  
  // Buscar el token más reciente para este correo
  var tokenValido = null;
  for (var i = tokens.length - 1; i >= 0; i--) {
    if (tokens[i].Correo === correo && tokens[i].PIN.toString() === pin.toString()) {
      tokenValido = tokens[i];
      break;
    }
  }
  
  if (!tokenValido) {
    return { success: false, message: "PIN incorrecto." };
  }
  
  if (new Date(tokenValido.Expiracion) < ahora) {
    return { success: false, message: "El PIN ha expirado. Solicita uno nuevo." };
  }
  
  // Generar token de sesión (UUID largo)
  var sessionToken = generateId() + "-" + generateId() + "-" + generateId();
  var expiracionSesion = new Date(ahora.getTime() + 30 * 24 * 60 * 60 * 1000); // 30 días
  
  // Actualizar la fila en Tokens con el Token_Sesion real
  var sheet = getSafeSheet('Tokens');
  sheet.getRange(tokenValido._rowNumber, 3).setValue(sessionToken); // Columna Token_Sesion
  sheet.getRange(tokenValido._rowNumber, 4).setValue(expiracionSesion); // Nueva expiración
  
  // Verificar si el usuario ya existe
  var users = getTableData('Usuarios');
  var user = users.find(function(u) { return u.Correo === correo; });
  
  return { 
    success: true, 
    token: sessionToken, 
    correo: correo,
    isRegistered: !!user,
    user: user || null
  };
}

// Obtener la sesión actual usando el token de localStorage
function getCurrentSession(token) {
  if (!token) {
    return { success: false, message: "No se proporcionó token de sesión." };
  }
  
  var tokens = getTableData('Tokens');
  var session = tokens.find(function(t) { return t.Token_Sesion === token; });
  
  if (!session) {
    return { success: false, message: "Sesión inválida o expirada." };
  }
  
  if (new Date(session.Expiracion) < new Date()) {
    return { success: false, message: "La sesión ha expirado." };
  }
  
  var correo = session.Correo;
  var users = getTableData('Usuarios');
  var user = users.find(function(u) { return u.Correo === correo; });
  
  if (user) {
    if (user.Estatus === 'Suspendido') {
      return { success: false, isSuspended: true, message: "Tu cuenta ha sido suspendida." };
    }
    return { success: true, isRegistered: true, user: user, correo: correo };
  } else {
    return { success: true, isRegistered: false, correo: correo };
  }
}
