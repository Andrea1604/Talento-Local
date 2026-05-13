function doGet(e) {
  // Evaluamos la plantilla principal (index.html)
  var htmlOutput = HtmlService.createTemplateFromFile('index');
  
  return htmlOutput.evaluate()
    .setTitle('Talento Local')
    .addMetaTag('viewport', 'width=device-width, initial-scale=1')
    .setXFrameOptionsMode(HtmlService.XFrameOptionsMode.ALLOWALL);
}

// Función auxiliar para incluir archivos HTML dentro de otros (como CSS o JS)
function include(filename) {
  return HtmlService.createHtmlOutputFromFile(filename).getContent();
}
