var DB_ID = '1ZgsSR4dUzTE5uaygDsufKEu9pw4gqS5jpoZcBUbhWsk';

function getDb() {
  return SpreadsheetApp.openById(DB_ID);
}

// Inicializar la base de datos (Ejecutar solo una vez o cuando se añadan tablas)
function initDatabase() {
  var ss = getDb();
  
  var sheets = {
    'Usuarios': ['ID', 'Nombre', 'Correo', 'Rol', 'Universidad', 'Especialidad', 'RFC', 'Estatus', 'Calificacion_Promedio', 'Reportes', 'Fecha_Registro'],
    'Proyectos': ['ID', 'ID_Negocio', 'Titulo', 'Descripcion', 'Categoria', 'Compensacion', 'Estatus', 'Fecha_Creacion'],
    'Postulaciones': ['ID', 'ID_Proyecto', 'ID_Estudiante', 'Estatus', 'Fecha_Postulacion'],
    'Resenas': ['ID', 'ID_De', 'ID_Para', 'ID_Proyecto', 'Puntuacion', 'Comentario', 'Fecha_Resena'],
    'Tokens': ['Correo', 'PIN', 'Token_Sesion', 'Expiracion']
  };
  
  for (var sheetName in sheets) {
    var sheet = ss.getSheetByName(sheetName);
    if (!sheet) {
      sheet = ss.insertSheet(sheetName);
      sheet.appendRow(sheets[sheetName]);
      // Estilizar cabeceras
      sheet.getRange(1, 1, 1, sheets[sheetName].length)
           .setFontWeight('bold')
           .setBackground('#f3f3f3');
      sheet.setFrozenRows(1);
    }
  }
}

// Función genérica segura para obtener la hoja (y crearla si no existe)
function getSafeSheet(sheetName) {
  var ss = getDb();
  var sheet = ss.getSheetByName(sheetName);
  if (!sheet) {
    initDatabase();
    sheet = ss.getSheetByName(sheetName);
  }
  return sheet;
}

// Función genérica para obtener datos de una hoja como array de objetos
function getTableData(sheetName) {
  var sheet = getSafeSheet(sheetName);
  
  var data = sheet.getDataRange().getValues();
  if (data.length <= 1) return []; // Solo cabeceras o vacía
  
  var headers = data[0];
  var rows = data.slice(1);
  var result = [];
  
  for (var i = 0; i < rows.length; i++) {
    var obj = {};
    for (var j = 0; j < headers.length; j++) {
      var val = rows[i][j];
      if (val instanceof Date) {
        val = val.toISOString();
      }
      obj[headers[j]] = val;
    }
    // Guardar también el número de fila para poder actualizarla
    obj._rowNumber = i + 2; 
    result.push(obj);
  }
  
  return result;
}

// Función para generar un ID único corto
function generateId() {
  return Utilities.getUuid().split('-')[0];
}
