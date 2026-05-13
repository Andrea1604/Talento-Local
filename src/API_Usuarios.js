// Registrar un nuevo usuario (Estudiante o Negocio)
function registrarUsuario(token, datosUsuario) {
  var session = getCurrentSession(token);
  
  if (!session.success) return { success: false, message: session.message };
  if (session.isRegistered) return { success: false, message: "El usuario ya está registrado." };
  
  var email = session.correo;
  var sheet = getSafeSheet('Usuarios');
  var nuevoId = generateId();
  
  // ['ID', 'Nombre', 'Correo', 'Rol', 'Universidad', 'Especialidad', 'RFC', 'Estatus', 'Calificacion_Promedio', 'Reportes', 'Fecha_Registro']
  var fila = [
    nuevoId,
    datosUsuario.nombre,
    email,
    datosUsuario.rol,
    datosUsuario.universidad || '',
    datosUsuario.especialidad || '',
    datosUsuario.rfc || '',
    'Activo',
    0, // Calificacion_Promedio
    0, // Reportes
    new Date()
  ];
  
  sheet.appendRow(fila);
  return { success: true, message: "Registro exitoso.", user: { ID: nuevoId, Rol: datosUsuario.rol } };
}

// Obtener todos los usuarios (Solo para el admin)
function obtenerUsuariosAdmin(token) {
  var session = getCurrentSession(token);
  if (!session.success || session.user.Rol !== 'Admin') return { success: false, message: "No autorizado." };
  
  var usuarios = getTableData('Usuarios');
  // Quitamos la columna de fila por seguridad
  return { success: true, data: usuarios.map(function(u) { delete u._rowNumber; return u; }) };
}

// Actualizar el perfil del usuario actual
function actualizarPerfil(token, datos) {
  var session = getCurrentSession(token);
  if (!session.success || !session.isRegistered) return { success: false, message: "No autorizado." };
  
  var sheet = getSafeSheet('Usuarios');
  var userRow = session.user._rowNumber;
  
  if (!userRow) return { success: false, message: "Error al ubicar el usuario en la base de datos." };
  
  var headers = sheet.getDataRange().getValues()[0];
  
  if (session.user.Rol === 'Estudiante') {
    var colUniv = headers.indexOf('Universidad') + 1;
    var colEsp = headers.indexOf('Especialidad') + 1;
    sheet.getRange(userRow, colUniv).setValue(datos.universidad);
    sheet.getRange(userRow, colEsp).setValue(datos.especialidad);
  } else if (session.user.Rol === 'Negocio') {
    var colRFC = headers.indexOf('RFC') + 1;
    sheet.getRange(userRow, colRFC).setValue(datos.rfc);
  }
  
  return { success: true, message: "Perfil actualizado exitosamente." };
}
