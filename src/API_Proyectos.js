// Crear un proyecto nuevo (Solo negocios)
function crearProyecto(token, datosProyecto) {
  var session = getCurrentSession(token);
  if (!session.success) return { success: false, message: session.message };
  if (session.user.Rol !== 'Negocio') return { success: false, message: "Solo los negocios pueden publicar proyectos." };
  
  var sheet = getSafeSheet('Proyectos');
  var nuevoId = generateId();
  
  // ['ID', 'ID_Negocio', 'Titulo', 'Descripcion', 'Categoria', 'Compensacion', 'Estatus', 'Fecha_Creacion']
  var fila = [
    nuevoId,
    session.user.ID,
    datosProyecto.titulo,
    datosProyecto.descripcion,
    datosProyecto.categoria,
    datosProyecto.compensacion,
    'Abierto',
    new Date()
  ];
  
  sheet.appendRow(fila);
  return { success: true, message: "Proyecto publicado exitosamente." };
}

// Obtener proyectos (Estudiantes ven 'Abierto', Negocios ven los suyos)
function obtenerProyectos(token) {
  var session = getCurrentSession(token);
  if (!session.success) return { success: false, message: session.message };
  
  var proyectos = getTableData('Proyectos');
  var postulaciones = getTableData('Postulaciones');
  
  if (session.user.Rol === 'Estudiante') {
    // Filtrar proyectos abiertos
    var proyectosAbiertos = proyectos.filter(function(p) { return p.Estatus === 'Abierto'; });
    
    // Anexar estado de postulación del estudiante
    proyectosAbiertos = proyectosAbiertos.map(function(p) {
      var miPostulacion = postulaciones.find(function(post) { return post.ID_Proyecto === p.ID && post.ID_Estudiante === session.user.ID; });
      p.MiPostulacion = miPostulacion ? miPostulacion.Estatus : null;
      delete p._rowNumber;
      return p;
    });
    
    return { success: true, data: proyectosAbiertos };
  } else if (session.user.Rol === 'Negocio') {
    // Filtrar mis proyectos
    var misProyectos = proyectos.filter(function(p) { return p.ID_Negocio === session.user.ID; });
    misProyectos.forEach(function(p) { delete p._rowNumber; });
    return { success: true, data: misProyectos };
  }
  
  return { success: false, message: "Rol no válido para ver proyectos." };
}

// Postularse a un proyecto (Estudiantes)
function postularseAProyecto(token, idProyecto) {
  var session = getCurrentSession(token);
  if (!session.success) return { success: false, message: session.message };
  if (session.user.Rol !== 'Estudiante') return { success: false, message: "Solo los estudiantes pueden postularse." };
  
  var proyectos = getTableData('Proyectos');
  var proyecto = proyectos.find(function(p) { return p.ID === idProyecto; });
  
  if (!proyecto || proyecto.Estatus !== 'Abierto') return { success: false, message: "Proyecto no disponible." };
  
  var postulaciones = getTableData('Postulaciones');
  var yaPostulado = postulaciones.find(function(post) { return post.ID_Proyecto === idProyecto && post.ID_Estudiante === session.user.ID; });
  
  if (yaPostulado) return { success: false, message: "Ya te postulaste a este proyecto." };
  
  var sheet = getSafeSheet('Postulaciones');
  var nuevoId = generateId();
  
  // ['ID', 'ID_Proyecto', 'ID_Estudiante', 'Estatus', 'Fecha_Postulacion']
  sheet.appendRow([nuevoId, idProyecto, session.user.ID, 'Pendiente', new Date()]);
  
  return { success: true, message: "Te has postulado con éxito." };
}
