/**
 * @fileoverview Script principal para procesar envíos del formulario de nóminas.
 * Se encarga de la validación, cálculo y generación de la nómina en PDF.
 *
 * IMPORTANTE: Este script DEPENDE de que el archivo 'ConstantesConstruccion.gs'
 * esté presente en el mismo proyecto de Apps Script.
 */

// -----------------------------------------------------------------
// CONFIGURACIÓN (¡DEBES MODIFICAR ESTO!)
// -----------------------------------------------------------------

/** @const {string} ID del Google Sheet que contiene la HOJA PLANTILLA de la nómina. */
const ID_HOJA_PLANTILLA = '1OHIbD4hDqwE22ktR6aiBrZZBBxd41tBkGGuKaMiro90';

/** @const {string} Nombre exacto de la *pestaña* (hoja) que sirve como plantilla. */
const NOMBRE_HOJA_PLANTILLA = 'NominaConstruccionSevilla2024Gas';

/** @const {string} ID del Google Sheet que contiene la lista de afiliados para validar. */
const ID_HOJA_AFILIADOS = '1AEasFgxTvv5zHqcWbYxuNIHxy74GtCwhD7hcD8k6GS8';

/** @const {string} Nombre exacto de la *pestaña* (hoja) con la lista de afiliados. */
const NOMBRE_HOJA_AFILIADOS = 'Respuestas de formulario 1';

/** @const {string} Email del administrador para notificar errores. */
const EMAIL_ADMIN = 'alberto.fica.sevilla@gmail.com';

// -----------------------------------------------------------------
// FUNCIÓN PRINCIPAL (TRIGGER)
// -----------------------------------------------------------------

/**
 * Función principal que se activa al enviar el formulario.
 * Configura esta función como trigger 'On form submit'.
 * @param {GoogleAppsScript.Events.FormsOnSubmit} e El objeto de evento del formulario.
 */
function onFormSubmit(e) {
  try {
    // 1. Procesar la respuesta
    procesarRespuesta(e);
  } catch (error) {
    // 2. Gestionar errores
    gestionarErrores(e, error);
  }
}

/**
 * Orquesta todo el proceso de validación, cálculo y envío.
 * @param {GoogleAppsScript.Events.FormsOnSubmit} e El objeto de evento del formulario.
 */
function procesarRespuesta(e) {
  const respuestas = e.namedValues;
  
  // 1. Extraer datos del formulario
  const email = (respuestas['Correo Electrónico'] || [''])[0].trim();
  const dni = (respuestas['DNI'] || [''])[0].trim().toUpperCase();
  const nombre = (respuestas['Nombre Completo'] || [''])[0];
  const categoria = (respuestas['Categoría Profesional'] || [''])[0].trim().toUpperCase();
  const mesNombre = (respuestas['Mes'] || [''])[0].trim().toUpperCase();
  const provincia = (respuestas['Provincia'] || [''])[0];
  
  // 2. Extraer valores numéricos (con || 0 para evitar NaN)
  const horasExtra = parseFloat(respuestas['Horas Extraordinarias Realizadas Mes'] || 0);
  const horasFestivas = parseFloat(respuestas['Cantidad Horas Festivas'] || 0);
  const diasDieta = parseFloat(respuestas['Cantidad días que procede Dieta'] || 0);
  const diasMediaDieta = parseFloat(respuestas['Cantidad días que procede Media Dieta'] || 0);
  const irpfPorcentaje = parseFloat(respuestas['IRPF a Aplicar'] || 0);

  // 3. ! IMPORTANTE ! Asunción de un nuevo campo en el formulario
  // Se recomienda añadir una pregunta "Días Trabajados (Asistencia)" al formulario.
  const diasTrabajados = parseFloat(respuestas['Días Trabajados (Asistencia)'] || 0);
  
  Logger.log(`Procesando nómina para: ${nombre} (${categoria})`);

  // 4. Validar Afiliado
  if (esAfiliadoValido(email, dni)) {
    Logger.log('Afiliado validado. Calculando nómina...');
    
    // 5. Calcular devengos y deducciones
    const calculos = calcularNominaCompleta(categoria, diasTrabajados, horasExtra, horasFestivas, diasDieta, diasMediaDieta, irpfPorcentaje, mesNombre);
    
    // 6. Crear y rellenar la hoja de nómina
    const hojaNomina = crearHojaNomina(nombre, mesNombre);
    rellenarPlantilla(hojaNomina, respuestas, calculos);
    
    // 7. Generar PDF y enviar email
    const pdf = generarPDF(hojaNomina);
    enviarEmailConNomina(email, nombre, mesNombre, pdf);
    
    // 8. Limpiar (borrar la hoja temporal)
    SpreadsheetApp.openById(ID_HOJA_PLANTILLA).deleteSheet(hojaNomina);
    Logger.log('Proceso completado. Hoja temporal eliminada.');

  } else {
    // 9. Si no es válido, enviar email de afiliación
    Logger.log(`Afiliado NO VÁLIDO: ${email} / ${dni}. Enviando email de afiliación.`);
    enviarEmailAfiliacion(email, nombre);
  }
}

// -----------------------------------------------------------------
// MÓDULO DE VALIDACIÓN
// -----------------------------------------------------------------

/**
 * Comprueba si el email y DNI existen en la hoja de afiliados.
 * @param {string} email El email del formulario.
 * @param {string} dni El DNI del formulario.
 * @returns {boolean} True si la combinación es válida.
 */
function esAfiliadoValido(email, dni) {
  try {
    const hojaAfiliados = SpreadsheetApp.openById(ID_HOJA_AFILIADOS).getSheetByName(NOMBRE_HOJA_AFILIADOS);
    const datos = hojaAfiliados.getDataRange().getValues();
    
    // Asume Col A = Email, Col B = DNI. Empieza en 1 para saltar encabezado.
    for (let i = 1; i < datos.length; i++) {
      const emailSheet = datos[i][0].toString().trim().toLowerCase();
      // Asumiendo que DNI está en Columna C (índice 2) según tu formulario de afiliados
      const dniSheet = datos[i][2].toString().trim().toUpperCase(); 
      
      if (emailSheet === email.toLowerCase() && dniSheet === dni) {
        return true;
      }
    }
    return false;
  } catch (error) {
    Logger.log(`Error al acceder a la Hoja de Afiliados: ${error}`);
    // Fallar en modo seguro (no válido) si no se puede comprobar.
    return false; 
  }
}

// -----------------------------------------------------------------
// MÓDULO DE CÁLCULO
// -----------------------------------------------------------------

/**
 * Realiza todos los cálculos de la nómina usando las constantes.
 * @param {string} categoria Categoría profesional.
 * @param {number} diasTrabajados Días de asistencia (del formulario).
 * @param {number} horasExtra Horas extra ordinarias.
 * @param {number} horasFestivas Horas extra festivas.
 * @param {number} diasDieta Días de dieta completa.
 * @param {number} diasMediaDieta Días de media dieta.
 * @param {number} irpfPorcentaje Porcentaje de IRPF (ej: 15).
 * @param {string} mesNombre Nombre del mes (ej: "ENERO").
 * @returns {Object} Un objeto con todos los totales y tasas calculados.
 */
function calcularNominaCompleta(categoria, diasTrabajados, horasExtra, horasFestivas, diasDieta, diasMediaDieta, irpfPorcentaje, mesNombre) {
  
  const calculos = {};
  
  // --- Info del Mes ---
  // Carga la info del mes desde ConstantesConstruccion.gs
  const mesInfo = MESES_INFO.find(m => m.nombre === mesNombre) || { diasNaturales: 30, diasLaboralesPromedio: 21, nombre: mesNombre };
  calculos.diasNaturales = mesInfo.diasNaturales;
  // Si el usuario no introduce días trabajados, usamos el promedio del mes como fallback.
  calculos.diasAsistencia = diasTrabajados > 0 ? diasTrabajados : mesInfo.diasLaboralesPromedio;
  calculos.semestre = (MESES_INFO.indexOf(mesInfo) < 6) ? "Enero-Junio" : "Julio-Diciembre";
  calculos.anio = new Date().getFullYear();

  // --- Tasas (IMPORTE column) ---
  calculos.rate_salarioBase = 0;
  const esSalarioMensual = SALARIOS_BASE_PERSONAL_TECNICO_EUROMES.hasOwnProperty(categoria);
  if (esSalarioMensual) {
    calculos.rate_salarioBase = SALARIOS_BASE_PERSONAL_TECNICO_EUROMES[categoria];
  } else if (SALARIOS_BASE_PERSONAL_OBRA.hasOwnProperty(categoria)) {
    calculos.rate_salarioBase = SALARIOS_BASE_PERSONAL_OBRA[categoria];
  } else {
     Logger.log(`ADVERTENCIA: Categoría '${categoria}' no encontrada en tablas de Salario Base.`);
  }
  
  calculos.rate_plusAsistencia = PLUSES_Y_DIETAS["PLUS DE ASISTENCIA"];
  calculos.rate_plusGruista = (categoria === "GRUISTA") ? PLUSES_Y_DIETAS["PLUS GRUISTA"] : 0;
  calculos.rate_horaExtra = PRECIO_HORAS_EXTRAORDINARIAS[categoria] || 0;
  calculos.rate_horaFestiva = PRECIO_HORAS_FESTIVAS[categoria] || 0;
  
  const pagas = PAGAS_EXTRAS_Y_VACACIONES_EUROMES[categoria] || { verano: 0, navidad: 0 };
  calculos.rate_pagaExtraProrrateada = (pagas.verano + pagas.navidad) / 12; // Prorrata mensual
  
  calculos.rate_plusExtrasalarial = PLUSES_Y_DIETAS["PLUS EXTRASALARIAL"];
  calculos.rate_dietaCompleta = PLUSES_Y_DIETAS["DIETA COMPLETA"];
  calculos.rate_mediaDieta = PLUSES_Y_DIETAS["MEDIA DIETA"];

  // --- Totales (TOTALES column) ---
  calculos.total_salarioBase = esSalarioMensual ? calculos.rate_salarioBase : (calculos.rate_salarioBase * calculos.diasAsistencia);
  calculos.total_plusAsistencia = calculos.rate_plusAsistencia * calculos.diasAsistencia;
  calculos.total_plusGruista = calculos.rate_plusGruista * calculos.diasAsistencia;
  calculos.total_horasExtra = calculos.rate_horaExtra * horasExtra;
  calculos.total_horasFestivas = calculos.rate_horaFestiva * horasFestivas;
  calculos.total_pagaExtraProrrateada = calculos.rate_pagaExtraProrrateada; // Ya es un total mensual
  
  calculos.total_plusExtrasalarial = calculos.rate_plusExtrasalarial * calculos.diasAsistencia;
  calculos.total_dietaCompleta = calculos.rate_dietaCompleta * diasDieta;
  calculos.total_mediaDieta = calculos.rate_mediaDieta * diasMediaDieta;

  // --- Totales Devengos (Salarial vs No Salarial) ---
  // Total Salarial (Base para IRPF y S.S.)
  calculos.totalSalarial = calculos.total_salarioBase + calculos.total_plusAsistencia + calculos.total_plusGruista + calculos.total_horasExtra + calculos.total_horasFestivas + calculos.total_pagaExtraProrrateada;
  // Total No Salarial (Exento de S.S. e IRPF, excepto plus extrasalarial)
  // NOTA: El Plus Extrasalarial SÍ cotiza a S.S. pero es no salarial. Las dietas están exentas.
  calculos.totalNoSalarial = calculos.total_plusExtrasalarial + calculos.total_dietaCompleta + calculos.total_mediaDieta;
  // Total Devengado (Bruto total)
  calculos.totalDevengadoBruto = calculos.totalSalarial + calculos.totalNoSalarial; // {{totalPSyN}}

  // --- Bases de Cotización S.S. ---
  // Base Contingencias Comunes (BCCC): Salario base + complementos salariales + prorrata pagas extra. (No incluye horas extra)
  const BCCC = calculos.total_salarioBase + calculos.total_plusAsistencia + calculos.total_plusGruista + calculos.total_pagaExtraProrrateada + calculos.total_plusExtrasalarial;
  // Base Contingencias Profesionales (BCCP): BCCC + Horas Extra
  const baseHorasExtraSS = calculos.total_horasExtra + calculos.total_horasFestivas;
  const BCCP = BCCC + baseHorasExtraSS;
  
  calculos.BCCC = BCCC; // {{aportacionContingenciasComunes}}
  calculos.BCCP = BCCP; // {{totalPSyN}} (para S.S.)
  calculos.baseHorasExtraSS = baseHorasExtraSS; // {{horasExtrasFestivas}} y {{cuantiaFestiva}}

  // --- Deducciones S.S. ---
  calculos.deduccionContingenciasComunes = BCCC * 0.0470;
  calculos.deduccionDesempleo = BCCP * 0.0160;
  calculos.deduccionFormacionProfesional = BCCP * 0.0010;
  calculos.deduccionHorasExtraNoEstructurales = baseHorasExtraSS * 0.0470; // Para {{deduccionH}} y {{deduccionNoEstructurales}}
  calculos.deduccionFuerzaMayor = 0; // No se pide en formulario
  
  calculos.totalAportacionesSS = calculos.deduccionContingenciasComunes + calculos.deduccionDesempleo + calculos.deduccionFormacionProfesional + calculos.deduccionHorasExtraNoEstructurales;

  // --- IRPF ---
  calculos.irpfPorcentaje = irpfPorcentaje; // Guardar el porcentaje (ej: 15)
  // Base IRPF: Total Salarial (las dietas no suelen tributar si están justificadas)
  calculos.baseIRPF = calculos.totalSalarial; // {{IRPF}}
  calculos.totalIRPF = calculos.baseIRPF * (irpfPorcentaje / 100); // {{aporteIRPF}}

  // --- Totales Deducción y Líquido ---
  calculos.totalDeducciones = calculos.totalAportacionesSS + calculos.totalIRPF; // {{TotalDeducir}}
  calculos.totalNeto = calculos.totalDevengadoBruto - calculos.totalDeducciones; // {{totalPercibir}}
  
  return calculos;
}


// -----------------------------------------------------------------
// MÓDULO DE HOJAS DE CÁLCULO Y PDF
// -----------------------------------------------------------------

/**
 * Crea una copia de la hoja de plantilla para rellenar.
 * @param {string} nombre El nombre del afiliado.
 * @param {string} mes El mes de la nómina.
 * @returns {GoogleAppsScript.Spreadsheet.Sheet} La nueva hoja copiada.
 */
function crearHojaNomina(nombre, mes) {
  const ssPlantilla = SpreadsheetApp.openById(ID_HOJA_PLANTILLA);
  const hojaOriginal = ssPlantilla.getSheetByName(NOMBRE_HOJA_PLANTILLA);
  const nuevaHoja = hojaOriginal.copyTo(ssPlantilla);
  
  const nombreHoja = `Nomina - ${nombre} - ${mes}`;
  nuevaHoja.setName(nombreHoja);
  
  return nuevaHoja;
}

/**
 * Rellena los placeholders de la hoja plantilla con los datos.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} hojaNomina La hoja a rellenar.
 * @param {Object} respuestas Los datos del formulario.
 * @param {Object} calculos Los datos calculados.
 */
function rellenarPlantilla(hojaNomina, respuestas, calculos) {
  
  // Extraer cantidades del formulario para la columna "Nº Días/Horas"
  const horasExtra = parseFloat(respuestas['Horas Extraordinarias Realizadas Mes'] || 0);
  const horasFestivas = parseFloat(respuestas['Cantidad Horas Festivas'] || 0);
  const diasDieta = parseFloat(respuestas['Cantidad días que procede Dieta'] || 0);
  const diasMediaDieta = parseFloat(respuestas['Cantidad días que procede Media Dieta'] || 0);

  // --- DATOS TRABAJADOR ---
  hojaNomina.createTextFinder('{{nombreCompleto}}').replaceAllWith(respuestas['Nombre Completo'][0]);
  hojaNomina.createTextFinder('{{dni}}').replaceAllWith(respuestas['DNI'][0]);
  hojaNomina.createTextFinder('{{email}}').replaceAllWith(respuestas['Correo Electrónico'][0]);
  hojaNomina.createTextFinder('{{categoria}}').replaceAllWith(respuestas['Categoría Profesional'][0]);
  hojaNomina.createTextFinder('{{mes}}').replaceAllWith(respuestas['Mes'][0]);
  hojaNomina.createTextFinder('{{anio}}').replaceAllWith(calculos.anio);

  // --- DEVENGOS (Nº Días/Horas) ---
  // Si el salario es mensual, los días base son 30. Si es diario, son los días de asistencia.
  const diasBase = SALARIOS_BASE_PERSONAL_TECNICO_EUROMES.hasOwnProperty(respuestas['Categoría Profesional'][0].trim().toUpperCase()) ? 30 : calculos.diasAsistencia;
  hojaNomina.createTextFinder('{{diasMes}}').replaceAllWith(diasBase);
  hojaNomina.createTextFinder('{{diasTrabajados}}').replaceAllWith(calculos.diasAsistencia);
  hojaNomina.createTextFinder('{{totalHorasExtra}}').replaceAllWith(horasExtra);
  hojaNomina.createTextFinder('{{totalHorasFestivas}}').replaceAllWith(horasFestivas);
  hojaNomina.createTextFinder('{{semestre}}').replaceAllWith(calculos.semestre);
  hojaNomina.createTextFinder('{{diasDieta}}').replaceAllWith(diasDieta);
  hojaNomina.createTextFinder('{{diasMediaDieta}}').replaceAllWith(diasMediaDieta);

  // --- DEVENGOS (IMPORTE - Tasas) ---
  hojaNomina.createTextFinder('{{salarioB}}').replaceAllWith(calculos.rate_salarioBase.toFixed(2));
  hojaNomina.createTextFinder('{{valorAsistencia}}').replaceAllWith(calculos.rate_plusAsistencia.toFixed(2));
  hojaNomina.createTextFinder('{{valorPlusGruista}}').replaceAllWith(calculos.rate_plusGruista.toFixed(2));
  hojaNomina.createTextFinder('{{horasExtra}}').replaceAllWith(calculos.rate_horaExtra.toFixed(2));
  hojaNomina.createTextFinder('{{horasFestivas}}').replaceAllWith(calculos.rate_horaFestiva.toFixed(2));
  hojaNomina.createTextFinder('{{pagaExtraordinaria}}').replaceAllWith(calculos.rate_pagaExtraProrrateada.toFixed(2));
  hojaNomina.createTextFinder('{{valorExtrasalarial}}').replaceAllWith(calculos.rate_plusExtrasalarial.toFixed(2));
  hojaNomina.createTextFinder('{{dieta}}').replaceAllWith(calculos.rate_dietaCompleta.toFixed(2));
  hojaNomina.createTextFinder('{{mediaDieta}}').replaceAllWith(calculos.rate_mediaDieta.toFixed(2));

  // --- DEVENGOS (TOTALES) ---
  hojaNomina.createTextFinder('{{cuantiaSalarioBase}}').replaceAllWith(calculos.total_salarioBase.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaAsistencia}}').replaceAllWith(calculos.total_plusAsistencia.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaGruista}}').replaceAllWith(calculos.total_plusGruista.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaExtra}}').replaceAllWith(calculos.total_horasExtra.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaFestiva}}').replaceAllWith(calculos.total_horasFestivas.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaPagaExtra}}').replaceAllWith(calculos.total_pagaExtraProrrateada.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaExtraS}}').replaceAllWith(calculos.total_plusExtrasalarial.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaDieta}}').replaceAllWith(calculos.total_dietaCompleta.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaMDieta}}').replaceAllWith(calculos.total_mediaDieta.toFixed(2));

  // --- TOTALES DEVENGADOS ---
  hojaNomina.createTextFinder('{{totalPS}}').replaceAllWith(calculos.totalSalarial.toFixed(2));
  hojaNomina.createTextFinder('{{totalPSyN}}').replaceAllWith(calculos.totalDevengadoBruto.toFixed(2));

  // --- DEDUCCIONES (BASES) ---
  hojaNomina.createTextFinder('{{aportacionContingenciasComunes}}').replaceAllWith(calculos.BCCC.toFixed(2));
  // El placeholder {{totalPSyN}} se usa también para la base de Desempleo/FP (BCCP)
  hojaNomina.createTextFinder('{{totalPSyN}}').replaceAllWith(calculos.BCCP.toFixed(2)); 
  hojaNomina.createTextFinder('{{horasExtrasFestivas}}').replaceAllWith(calculos.baseHorasExtraSS.toFixed(2));
  hojaNomina.createTextFinder('{{cuantiaFestiva}}').replaceAllWith(calculos.baseHorasExtraSS.toFixed(2)); // Reutilizado para "No estructurales"
  hojaNomina.createTextFinder('{{IRPF}}').replaceAllWith(calculos.baseIRPF.toFixed(2));

  // --- DEDUCCIONES (APORTACIONES) ---
  // {{aportacionContingenciasComunes}} (Deducción) - ¡Placeholder duplicado! Asumiré que el de deducción es otro.
  // Voy a asumir que el placeholder de la deducción es {{deduccionContingenciasComunes}}
  hojaNomina.createTextFinder('{{deduccionContingenciasComunes}}').replaceAllWith(calculos.deduccionContingenciasComunes.toFixed(2));
  hojaNomina.createTextFinder('{{aportacionDesempleo}}').replaceAllWith(calculos.deduccionDesempleo.toFixed(2));
  hojaNomina.createTextFinder('{{aportacionFP}}').replaceAllWith(calculos.deduccionFormacionProfesional.toFixed(2));
  hojaNomina.createTextFinder('{{deduccionH}}').replaceAllWith(calculos.deduccionHorasExtraNoEstructurales.toFixed(2));
  hojaNomina.createTextFinder('{{deduccionFuerzaMayor}}').replaceAllWith(calculos.deduccionFuerzaMayor.toFixed(2));
  hojaNomina.createTextFinder('{{deduccionNoEstructurales}}').replaceAllWith(calculos.deduccionHorasExtraNoEstructurales.toFixed(2));
  hojaNomina.createTextFinder('{{aporteIRPF}}').replaceAllWith(calculos.totalIRPF.toFixed(2));
  hojaNomina.createTextFinder('{{PorcentajeIRPF}}').replaceAllWith(calculos.irpfPorcentaje.toFixed(2) + '%'); // Añadido desde el formulario

  // --- TOTALES FINALES ---
  hojaNomina.createTextFinder('{{TotalAportaciones}}').replaceAllWith(calculos.totalAportacionesSS.toFixed(2));
  hojaNomina.createTextFinder('{{TotalDeducir}}').replaceAllWith(calculos.totalDeducciones.toFixed(2));
  hojaNomina.createTextFinder('{{totalPercibir}}').replaceAllWith(calculos.totalNeto.toFixed(2));
  
  // Forzar que la hoja recalcule cualquier fórmula interna (si la hubiera)
  SpreadsheetApp.flush();
}

/**
 * Genera un Blob PDF de una hoja de cálculo específica.
 * @param {GoogleAppsScript.Spreadsheet.Sheet} hojaNomina La hoja a convertir.
 * @returns {GoogleAppsScript.Base.Blob} El archivo PDF.
 */
function generarPDF(hojaNomina) {
  const ss = hojaNomina.getParent();
  const url = ss.getUrl().replace(/edit.*$/, '');
  
  // Opciones de exportación para PDF (A4, apaisado, ajustado a página)
  const url_ext = 'export?exportFormat=pdf&format=pdf' +
                  '&size=A4' + 
                  '&portrait=false' + // Apaisado (horizontal)
                  '&fitw=true' + // Ajustar al ancho
                  '&sheetnames=false&printtitle=false' +
                  '&gridlines=false' +
                  '&gid=' + hojaNomina.getSheetId();

  const token = ScriptApp.getOAuthToken();
  const response = UrlFetchApp.fetch(url + url_ext, {
    headers: {
      'Authorization': 'Bearer ' + token
    }
  });

  return response.getBlob().setName(hojaNomina.getName() + '.pdf');
}

// -----------------------------------------------------------------
// MÓDULO DE COMUNICACIONES
// -----------------------------------------------------------------

/**
 * Envía la nómina generada en PDF al afiliado.
 * @param {string} email Email del destinatario.
 * @param {string} nombre Nombre del afiliado.
 * @param {string} mes Mes de la nómina.
 * @param {GoogleAppsScript.Base.Blob} pdf El archivo PDF adjunto.
 */
function enviarEmailConNomina(email, nombre, mes, pdf) {
  const asunto = `Cálculo de Nómina - ${nombre} - ${mes}`;
  const cuerpo = `Hola ${nombre.split(' ')[0]},
  
Has utilizado la calculadora de nóminas para el mes de ${mes}.
Adjuntamos el cálculo de tu nómina en formato PDF.

Recuerda que esto es un cálculo estimado basado en los datos proporcionados.

Gracias.`;
  
  MailApp.sendEmail(email, asunto, cuerpo, { attachments: [pdf] });
}

/**
 * Envía un email al usuario informando que sus datos no son correctos.
 * @param {string} email Email del destinatario.
 * @param {string} nombre Nombre del destinatario.
 */
function enviarEmailAfiliacion(email, nombre) {
  const asunto = 'Error en el Cálculo de Nómina - Verificación Requerida';
  const cuerpo = `Hola ${nombre.split(' ')[0] || 'interesado'},
  
Hemos recibido una solicitud para calcular tu nómina, pero los datos de Correo Electrónico y DNI proporcionados no coinciden con nuestra base de datos de afiliados.

Si eres afiliado, por favor, revisa los datos e inténtalo de nuevo.

Si no eres afiliado y deseas recibir información para afiliarte, por favor, responde a este correo o visita [Enlace a la página de afiliación].

Gracias.`;
  
  MailApp.sendEmail(email, asunto, cuerpo);
}

/**
 * Notifica al administrador si ocurre un error en el script.
 * @param {GoogleAppsScript.Events.FormsOnSubmit} e El evento del formulario.
 * @param {Error} error El objeto de error capturado.
 */
function gestionarErrores(e, error) {
  Logger.log(error);
  
  let errorMsg = `Ha ocurrido un error al procesar una solicitud de nómina.
  
Error: ${error.message}
Stack: ${error.stack}
  
Datos del formulario (si están disponibles):
`;
  
  if (e && e.namedValues) {
    errorMsg += JSON.stringify(e.namedValues, null, 2);
  }

  MailApp.sendEmail(EMAIL_ADMIN, 'Error Crítico en Script de Nóminas', errorMsg);
}

