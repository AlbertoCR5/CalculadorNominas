/**
 * @fileoverview Colección de constantes para la gestión de nóminas y costes en el sector de la construcción.
 * Contiene salarios base, pluses, dietas, pagas extras y costes de horas extraordinarias
 * para diversas categorías profesionales, siguiendo la estructura del Convenio Colectivo.
 * @const
 */

/**
 * @constant
 * @type {Object<string, number>}
 * @description Constante que contiene los salarios base por categoría profesional del personal de obra.
 * La clave es la categoría (string) y el valor es el salario base en Euros/día (number).
 * Las categorías compuestas se han separado para facilitar la búsqueda exacta.
 * * @example
 * // Obtener el salario base diario de un Peón Ordinario
 * const salarioPeon = SALARIOS_BASE_PERSONAL_OBRA["PEON ORDINARIO"];
 */
const SALARIOS_BASE_PERSONAL_OBRA = {
	// Vigilancia / Limpieza / Peones
	"VIGILANTE TALLER": 35.54,
	"GUARDA JURADO": 36.12,
	"PEON ORDINARIO": 36.78,
	"PERSONAL DE LIMPIZA": 36.78, // Separado de Peón Ordinario
	"PEON ESPECIALIZADO": 37.12,
	
	// Ayudantes / Almacenes / Oficios
	"AYUDANTE": 37.32,
	"ALMACENERO OBRAS": 37.38,
	"OFICIAL 2ª": 38.14,
	"MAQUINISTA 2ª": 38.14, // Mismo valor que Oficial 2ª
	"ALMACENERO GENERAL": 38.24,

	// Oficiales 1ª / Técnicos / Patrones
	"OFICIAL 1ª": 39.52,
	"AUXILIAR ADMINISTRATIVO OBRAS": 39.52, // Mismo valor que Oficial 1ª
	"MAQUINISTA 1ª": 39.52, // Mismo valor que Oficial 1ª
	"AUXILIAR TECNICO OBRA": 39.79,

	// Mandos intermedios / Especialistas
	"CAPATAZ": 40.41,
	"GRUISTA": 40.41, // Mismo valor que Capataz
	"JEFE DE TALLER": 42.93,
	"ENCARGADO DE OBRA": 44.69
};

/**
 * @constant
 * @type {Object<string, number>}
 * @description Constante que contiene los salarios base mensuales para personal administrativo y técnico.
 * La clave es la categoría (string) y el valor es el salario base en Euros/mes (number).
 *
 * NOTA: Los nombres de las claves se han ajustado para un manejo más limpio
 * en el código (ej: simplificando las agrupaciones de puestos).
 * * @example
 * // Obtener el salario base mensual de un Arquitecto
 * const salarioArquitecto = SALARIOS_BASE_PERSONAL_TECNICO_EUROMES["ARQUITECTO"];
 */
const SALARIOS_BASE_PERSONAL_TECNICO_EUROMES = {
	// Oficiales y Delineantes
	"OFICIAL ADMINISTRATIVO 2ª": 1193.58,
	"DELINEANTE 2ª": 1193.58,
	"OFICIAL ADMINISTRATIVO 1ª": 1296.84,
	"DELINEANTE 1ª": 1296.84,
	
	// Jefes y Delineantes Superiores
	"JEFE ADMINISTRATIVO 2ª": 1416.61,
	"DELINEANTE SUPERIOR": 1416.61,
	"ENCARGADO GENERAL TECNICO": 1448.00,
	
	// Jefes de 1ª, Ayudantes y Graduados
	"JEFE ADMINISTRATIVO 1ª": 1555.33,
	"AYUDANTE DE OBRA": 1555.33,
	"TOPOGRAFO": 1555.33,
	"GRADUADO SOCIAL": 1555.33,
	
	// Personal con Titulación Media
	"JEFE DE OBRAS": 1666.16,
	"INGENIERO TECNICO": 1666.16,
	"PERITO INDUSTRIAL": 1666.16,
	"ARQUITECTO TECNICO":1666.16,
	"APAREJADOR": 1666.16,
	
	// Personal con Titulación Superior
	"ARQUITECTO": 2177.71,
	"INGENIERO SUPERIOR": 2177.71,
};

/**
 * @constant
 * @type {Object<string, number>}
 * @description Constante que contiene las cuantías diarias para pluses y dietas.
 * La clave es el concepto (string) y el valor es la cuantía en Euros (number).
 */
const PLUSES_Y_DIETAS = {
	"PLUS DE ASISTENCIA": 19.25,
	"PLUS EXTRASALARIAL": 6.25,
	"PLUS GRUISTA": 11.32,
	"MEDIA DIETA": 15.28,
	"DIETA COMPLETA": 52.83
};

/**
 * @typedef {Object} PagaExtraVacaciones
 * @property {number} verano Cuantía de la paga extra de verano en Euros/mes.
 * @property {number} navidad Cuantía de la paga extra de navidad en Euros/mes.
 * @property {number} vacaciones Cuantía de la paga por vacaciones en Euros/mes.
 */

/**
 * @constant
 * @type {Object<string, PagaExtraVacaciones>}
 * @description Constante que contiene las cuantías mensuales (Euros/mes) de las Pagas Extras
 * (Verano y Navidad) y las Vacaciones por Categoría Profesional (sin antigüedad).
 *
 * Se han separado las categorías compuestas para facilitar la búsqueda exacta.
 * * @example
 * // Obtener la paga por vacaciones de un Capataz
 * const pagaVacacionesCapataz = PAGAS_EXTRAS_Y_VACACIONES_EUROMES["CAPATAZ"].vacaciones; // 1897.24
 */
const PAGAS_EXTRAS_Y_VACACIONES_EUROMES = {
	// --- Personal Obrero / Oficios ---
	"VIGILANTE DE TALLER": {
		"verano": 1683.88,
		"navidad": 1683.88,
		"vacaciones": 1683.88
	},
	"GUARDA JURADO": {
		"verano": 1710.47,
		"navidad": 1710.47,
		"vacaciones": 1710.47
	},
	"PEON ORDINARIO": {
		"verano": 1737.68,
		"navidad": 1737.68,
		"vacaciones": 1737.68
	},
	"PERSONAL DE LIMPIEZA": {
		"verano": 1737.68,
		"navidad": 1737.68,
		"vacaciones": 1737.68
	},
	"PEON ESPECIALIZADO": {
		"verano": 1753.89,
		"navidad": 1753.89,
		"vacaciones": 1753.89
	},
	"AYUDANTE": {
		"verano": 1763.00,
		"navidad": 1763.00,
		"vacaciones": 1763.00
	},
	"ENGRASADOR": {
		"verano": 1763.00,
		"navidad": 1763.00,
		"vacaciones": 1763.00
	},
	"ALMACENERO OBRAS": {
		"verano": 1768.15,
		"navidad": 1768.15,
		"vacaciones": 1768.15
	},
	"OFICIAL 2ª": {
		"verano": 1797.99,
		"navidad": 1797.99,
		"vacaciones": 1797.99
	},
	"MAQUINISTA 2ª": {
		"verano": 1797.99,
		"navidad": 1797.99,
		"vacaciones": 1797.99
	},
	"ALMACENERO GENERAL": {
		"verano": 1801.91,
		"navidad": 1801.91,
		"vacaciones": 1801.91
	},
	"OFICIAL 1ª": {
		"verano": 1858.31,
		"navidad": 1858.31,
		"vacaciones": 1858.31
	},
	"AUXILIAR ADMINISTRATIVO OBRAS": {
		"verano": 1858.31,
		"navidad": 1858.31,
		"vacaciones": 1858.31
	},
	"MAQUINISTA 1ª": {
		"verano": 1858.31,
		"navidad": 1858.31,
		"vacaciones": 1858.31
	},
	"AUXILIAR TECNICO OBRA": {
		"verano": 1868.70,
		"navidad": 1868.70,
		"vacaciones": 1868.70
	},
	"CAPATAZ": {
		"verano": 1897.24,
		"navidad": 1897.24,
		"vacaciones": 1897.24
	},
	"GRUISTA": {
		"verano": 1897.24,
		"navidad": 1897.24,
		"vacaciones": 1897.24
	},
	"JEFE DE TALLER": {
		"verano": 2007.51,
		"navidad": 2007.51,
		"vacaciones": 2007.51
	},
	"ENCARGADO DE OBRA": {
		"verano": 2084.58,
		"navidad": 2084.58,
		"vacaciones": 2084.58
	},
	"AUXILIAR ADMINISTRATIVO": {
		"verano": 1710.56,
		"navidad": 1710.56,
		"vacaciones": 1710.56
	},
	
	// --- Personal Administrativo y Técnico ---
	"OFICIAL ADMINISTRATIVO 2ª": {
		"verano": 1870.09,
		"navidad": 1870.10,
		"vacaciones": 1870.09
	},
	"DELINEANTE 2ª": {
		"verano": 1870.09,
		"navidad": 1870.10,
		"vacaciones": 1870.09
	},
	"OFICIAL ADMINISTRATIVO 1ª": {
		"verano": 2020.55,
		"navidad": 2020.55,
		"vacaciones": 2020.55
	},
	"DELINEANTE 1ª": {
		"verano": 2020.55,
		"navidad": 2020.55,
		"vacaciones": 2020.55
	},
	"JEFE ADMINISTRATIVO 2ª": {
		"verano": 2195.04,
		"navidad": 2195.04,
		"vacaciones": 2195.04
	},
	"DELINEANTE SUPERIOR": {
		"verano": 2195.04,
		"navidad": 2195.04,
		"vacaciones": 2195.04
	},
	"ENCARGADO GENERAL TECNICO": {
		"verano": 2240.49,
		"navidad": 2240.49,
		"vacaciones": 2240.49
	},
	"JEFE ADMINISTRATIVO 1ª": {
		"verano": 2310.70,
		"navidad": 2310.70,
		"vacaciones": 2310.70
	},
	"AYUDANTE DE OBRA": {
		"verano": 2310.70,
		"navidad": 2310.70,
		"vacaciones": 2310.70
	},
	"TOPOGRAFO": {
		"verano": 2310.70,
		"navidad": 2310.70,
		"vacaciones": 2310.70
	},
	"GRADUADO SOCIAL": {
		"verano": 2310.70,
		"navidad": 2310.70,
		"vacaciones": 2310.70
	},
	"JEFE DE OBRAS": {
		"verano": 2558.58,
		"navidad": 2558.58,
		"vacaciones": 2558.58
	},
	"INGENIERO TECNICO": {
		"verano": 2558.58,
		"navidad": 2558.58,
		"vacaciones": 2558.58
	},
	"PERITO INDUSTRIAL": {
		"verano": 2558.58,
		"navidad": 2558.58,
		"vacaciones": 2558.58
	},
	"ARQUITECTO TECNICO": {
		"verano": 2558.58,
		"navidad": 2558.58,
		"vacaciones": 2558.58
	},
	"APAREJADOR": {
		"verano": 2558.58,
		"navidad": 2558.58,
		"vacaciones": 2558.58
	},
	"ARQUITECTO SUPERIOR": {
		"verano": 3303.72,
		"navidad": 3303.72,
		"vacaciones": 3303.72
	},
	"INGENIERO SUPERIOR": {
		"verano": 3303.72,
		"navidad": 3303.72,
		"vacaciones": 3303.72
	},
};

/**
 * @constant
 * @type {Object<string, number>}
 * @description Constante que contiene el precio por hora de trabajo extraordinario ordinario
 * (fuera de festivos) por Categoría Profesional.
 * La clave es la categoría (string) y el valor es el precio en Euros/hora (number).
 */
const PRECIO_HORAS_EXTRAORDINARIAS = {
	"AUXILIAR TECNICO DE OBRAS": 20.29,
	"AUXILIAR ADMINISTRATIVO DE OBRAS": 20.16,
	"ALMACENERO GENERAL": 19.56,
	"ALMACENERO DE OBRAS": 19.24,
	"ENCARGADO DE OBRAS": 22.48,
	"CAPATAZ": 20.58,
	"GRUISTA": 20.58,
	"OFICIAL 1ª": 20.16,
	"OFICIAL 2ª": 19.54,
	"AYUDANTE": 19.17,
	"PEON ESPECIALIZADO": 19.09,
	"PEON ORDINARIO": 18.94,
	"GUARDA JURADO": 18.63,
	"CONTRAMAESTRE": 20.84,
	"VIGILANTE DE TALLER": 18.35,
	"OFICIAL ADMINISTRATIVO 1ª": 20.29,
	"AUXILIAR ADMINISTRATIVO": 18.63
};

/**
 * @constant
 * @type {Object<string, number>}
 * @description Constante que contiene el precio por hora de trabajo extraordinario
 * realizado en sábados, domingos y festivos, por Categoría Profesional.
 * La clave es la categoría (string) y el valor es el precio en Euros/hora (number).
 */
const PRECIO_HORAS_FESTIVAS = {
	"AUXILIAR TECNICO DE OBRAS": 22.86,
	"AUXILIAR ADMINISTRATIVO DE OBRAS": 22.71,
	"ALMACENERO GENERAL": 22.04,
	"ALMACENERO DE OBRAS": 21.66,
	"ENCARGADO DE OBRAS": 25.39,
	"CAPATAZ": 23.19,
	"GRUISTA": 23.19,
	"OFICIAL 1ª": 22.71,
	"OFICIAL 2ª": 22.02,
	"AYUDANTE": 21.60,
	"PEON ESPECIALIZADO": 21.49,
	"PEON ORDINARIO": 21.28,
	"GUARDA JURADO": 20.99,
	"CONTRAMAESTRE": 23.50,
	"VIGILANTE DE TALLER": 20.67,
	"OFICIAL ADMINISTRATIVO 1ª": 23.28,
	"AUXILIAR ADMINISTRATIVO": 20.99
};

/**
 * @constant
 * @type {Array<Object>}
 * @description Información de los meses del año. Cada objeto contiene:
 * - nombre: nombre del mes en MAYÚSCULAS (español)
 * - diasNaturales: número de días naturales del mes (febrero = 28, sin bisiestos)
 * - diasLaboralesConvenio: valor de días laborables (Convenio, sin contar festivos locales)
 *
 * NOTA: `diasLaboralesPromedio` son valores típicos orientativos para uso en cálculos estimados.
 */
const MESES_INFO = [
    { nombre: "ENERO", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "FEBRERO", diasNaturales: 28, diasLaboralesConvenio: 20 },
    { nombre: "MARZO", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "ABRIL", diasNaturales: 30, diasLaboralesConvenio: 21 },
    { nombre: "MAYO", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "JUNIO", diasNaturales: 30, diasLaboralesConvenio: 21 },
    { nombre: "JULIO", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "AGOSTO", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "SEPTIEMBRE", diasNaturales: 30, diasLaboralesConvenio: 21 },
    { nombre: "OCTUBRE", diasNaturales: 31, diasLaboralesConvenio: 22 },
    { nombre: "NOVIEMBRE", diasNaturales: 30, diasLaboralesConvenio: 20 },
    { nombre: "DICIEMBRE", diasNaturales: 31, diasLaboralesConvenio: 21 }
];
