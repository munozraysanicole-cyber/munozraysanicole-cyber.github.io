// Texto grabado de cada reconocimiento, transcrito de su foto (coordenadas en la foto frontal, cuadrícula 0-80).
//   logos: [x0, y0, x1, y1, 'color'?]  recorte del logo a todo color ('color' = solo lo saturado, sin texto)
//   l: [yBase, x0, x1, estilo, texto, color?]   el texto se ajusta al ancho x0-x1 sobre la línea yBase
//   estilos: serif | serifI | serifB | script | sans | sansI | sansB | caps | cond | condB
//   color por defecto: grabado esmerilado blanco ('b'); 'n' = impresión negra; o un color hex
//   orn: [y, x0, x1] filete ornamental     cuadros / anillo / arcos / barridos: decoración grabada
export const TEXTOS = {
  'modelo-capella': {
    // posiciones del plano técnico de ChatGPT (cm, origen al centro de la entrada en la base) pasadas a la cuadrícula:
    // logo centrado en (2.15, 11.95) cm; el recorte de la foto se corre con dy/dx
    color: '#075638', logos: [[35.9, 31.8, 50.9, 40.2, null, -6.0, 1.9]],
    l: [[40.5, 28.1, 57.1, 'sansB', 'Equipo Estrella 2016'], [44.3, 31.5, 53.3, 'sans', 'Dpto. Ama de Llaves'],
      [47.5, 31.9, 52.7, 'sansI', 'Por alcanzar la máxima puntuación'], [49.2, 33.0, 51.6, 'sansI', 'en la evaluación anual del hotel'],
      [52.5, 27.9, 35.4, 'sans', 'Punta Cana, R. D.'], [52.3, 49.5, 57.1, 'sans', 'Diciembre 2016']]
  },
  'modelo-fontana': {
    logos: [[31.5, 15.3, 45.5, 23.6], [32.5, 23.6, 45, 34.5, 'color']], arcos: { x0: 26.3, x1: 51.8, y0: 33.5, y1: 55.5, n: 4 },
    l: [[25.5, 30.8, 46.4, 'serifI', 'Otorga el presente reconocimiento'], [27.2, 33.6, 43.3, 'serifI', 'al Departamento de'],
      [30.2, 32.5, 44.2, 'serif', 'Contabilidad'], [32.7, 30.5, 46.1, 'serifI', 'Por el apoyo brindado en todas'],
      [34.4, 32.2, 44.2, 'serifI', 'las actividades del hotel'], [36.3, 34.4, 41.9, 'serifI', 'República Dominicana'], [37.4, 34.7, 41.4, 'serifI', '20 de enero de 2015']]
  },
  'reconocimiento-agata': {
    color: 'n', logos: [[32.4, 29.3, 47.9, 33.8]],
    l: [[36, 38.3, 41.5, 'serif', 'Otorga'], [37.8, 32, 48, 'serif', 'el reconocimiento a la excelencia al'],
      [40.6, 30.1, 49.7, 'script', 'Sr. Manuel de los Santos'], [42.2, 29, 50.7, 'serif', 'Por su entrega, dedicación y fidelidad durante 20 años'],
      [43.8, 28.5, 51.3, 'serif', 'que estuvo laborando con nosotros, entregando lo mejor'], [45.4, 29.8, 49.5, 'serif', 'de sí y demostrando ser un hombre de hermosos'],
      [47.1, 30.7, 48.3, 'serif', 'valores como son el respeto y la honestidad.'], [49.3, 35.1, 43.5, 'serif', 'Santo Domingo, R. D.'], [50.6, 35.6, 43.1, 'serif', '11 de agosto de 2016']]
  },
  'reconocimiento-alexa': {
    logos: [[34.1, 18.3, 43.4, 27.8]],
    l: [[30.8, 34.7, 42.7, 'serif', 'Reconoce a:'], [35.2, 30.4, 47.7, 'script', 'Sandi Salvador'],
      [38.3, 31, 47.1, 'serif', 'Por ser ejemplo de superación,'], [40.3, 30.4, 47.9, 'serif', 'por nunca perder el buen sentido'],
      [42.2, 31, 47.2, 'serif', 'del humor y la energía positiva'], [44.1, 34, 44.7, 'serif', 'ante las adversidades.'],
      [47.8, 31.6, 46.7, 'serifI', '“Siga alcanzando estrellas'], [49.6, 32.2, 45.6, 'serifI', 'sin dejar de ser humano”'],
      [53.8, 34.3, 44.1, 'serif', 'Santo Domingo, R. D.'], [55.6, 35, 43.3, 'serif', '17 de junio de 2016']]
  },
  'reconocimiento-alfa': {
    logos: [[35.7, 33.7, 45.5, 38.9]],
    l: [[40.7, 32.9, 48.4, 'sans', 'El Distrito Educativo 1704'], [43.4, 37, 44.5, 'sans', 'Reconoce al'], [45.3, 35.4, 46, 'sans', 'Centro Educativo'],
      [48.9, 33.1, 48.5, 'sansB', 'Josefa Perdomo'], [51.8, 30.3, 51.5, 'sansI', 'Por haber participado en el 1er Pre-congreso'],
      [53.5, 32, 49.9, 'sansI', 'Distrital de Jornada Escolar Extendida.'], [55, 35.6, 46.3, 'sans', 'Sabana Grande de Boyá, M. P.'], [56.2, 38.4, 43.3, 'sans', 'Octubre 2016']]
  },
  'reconocimiento-alpina': {
    color: 'n', logos: [[29.1, 27.2, 51.4, 32.8]],
    l: [[36.5, 37.1, 44.3, 'serifI', 'Reconoce a'], [43, 29.9, 52.1, 'cond', 'Dr. Rafael D. Gómez'],
      [48, 31.2, 49.1, 'serifI', 'Por su entrega y dedicación en la'], [50, 30.9, 49.3, 'serifI', 'formación de nuevos profesionales'],
      [51.8, 33.7, 46.8, 'serifI', 'en el ámbito de la salud.'], [56.1, 34.9, 43.9, 'serifI', 'San Cristóbal, R. D.'], [57.6, 34.9, 43.4, 'serifI', '30 de junio de 2016']]
  },
  'reconocimiento-amazonas': {
    logos: [[34.6, 25.1, 41.5, 31.9]],
    l: [[33.6, 31.2, 45, 'caps', 'Posgrado de Ortopedia y'], [35.2, 33.8, 42, 'caps', 'Traumatología'], [37.2, 35.2, 40.3, 'serifI', 'Reconoce al'],
      [40.3, 30.1, 46.7, 'serif', 'Dr. Lucas Ortiz Mujica'], [42.7, 30.7, 47, 'serifI', 'Por el gran servicio y el excelente aporte'],
      [44.2, 31.5, 46.1, 'serifI', 'que realiza para nuestra formación'], [45.7, 33.5, 43.9, 'serifI', 'y al posgrado en general.'],
      [48.8, 35.5, 43.2, 'serifI', 'Santo Domingo, R. D.'], [49.9, 36.1, 42.7, 'serifI', '17 de julio del 2018']]
  },
  'reconocimiento-anfora': {
    color: '#2b3dcf', logos: [[33.6, 15.1, 43.2, 26.6]], arcos: { x0: 25.6, x1: 52, y0: 34, y1: 56, n: 5 },
    l: [[29.9, 31.5, 44.3, 'script', 'Juana Torres'], [32, 31.8, 44.1, 'serif', 'Colaborador del Año'], [34.7, 30.4, 45.1, 'serif', 'Área Salud Familiar'], [36.9, 36, 40, 'serif', '2016']]
  },
  'reconocimiento-antares': {
    logos: [[31.6, 28.4, 45.3, 33.6]],
    l: [[35.7, 37, 40.2, 'sans', 'Otorga'], [36.8, 30.5, 46.7, 'sans', 'el presente reconocimiento al director'], [39.7, 30.1, 46.8, 'script', 'Lic. Felipe Acosta'],
      [41.6, 29.5, 47.6, 'sans', 'Por sus excelentes condiciones académicas'], [42.8, 30, 47, 'sans', 'y humanas e incansables esfuerzos en la'],
      [44, 30, 47, 'sans', 'orientación, formación de generaciones,'], [45.2, 30, 47, 'sans', 'contribuyendo al bienestar de los demás'],
      [46.4, 32.2, 44.6, 'sans', 'por medio de esta institución.'], [47.8, 34.6, 42.3, 'sans', 'Santo Domingo, R. D.'], [48.8, 34.6, 42.5, 'sans', '09 de febrero de 2015']]
  },
  'reconocimiento-arcadia': {
    color: 'n', logos: [[34, 23, 40.8, 29, 'color']],
    l: [[31.1, 29.5, 45.7, 'sansB', 'UNIREMHOS'], [32.2, 29.6, 45.7, 'sansB', 'UNIVERSIDAD EUGENIO MARÍA DE HOSTOS'], [35.3, 29.1, 44.8, 'sans', 'Internas de Enfermería'], [39.2, 32.6, 41.5, 'sans', 'Reconocen a la'], [42.9, 28.8, 46.8, 'script', 'Lic. María Ramírez'],
      [45.5, 27.4, 48.2, 'sans', 'Por su valiosa colaboración de experiencia,'], [47, 27.3, 48.5, 'sans', 'y conocimiento, respeto, apoyo, honestidad,'],
      [48.5, 28, 47.1, 'sans', 'y por el esfuerzo para la nueva formación'], [49.9, 31.9, 42.9, 'sans', 'de las futuras enfermeras.'],
      [51.6, 33.3, 41.7, 'sans', 'Gracias por su apoyo'], [55, 27.7, 47.4, 'sans', 'Hosp. Salvador B. Gautier, Internado de Enfermería'], [56.1, 30.2, 45.3, 'sans', 'del 7 de marzo al 10 de junio de 2016']]
  },
  'reconocimiento-arcoiris': {
    logos: [[20.7, 33.4, 52.3, 42.3]],
    cuadros: [[24.9, 15.3, '#1e3fd0'], [28, 20.3, '#c0212e'], [32.2, 24.9, '#6b2fa8'], [37.6, 28.4, '#1d8a52'], [43.7, 31.1, '#e46b1e'], [50.4, 33, '#1aa0d8'], [57.2, 33.5, '#e7c228']],
    l: [[45.7, 34.4, 45.1, 'serif', 'Reconoce a la'], [49.9, 30, 49.9, 'script', 'Sra. Luisa Pérez'],
      [52.6, 28.3, 52.2, 'serif', 'En agradecimiento por su contribución'], [54.6, 28.9, 51.8, 'serif', 'y apoyo a esta fundación en beneficio'],
      [56.4, 30.5, 50.1, 'serif', 'de las comunidades pobres de la'], [58.2, 33.2, 47.4, 'serif', 'República Dominicana.'],
      [60.3, 34.9, 45.3, 'serif', 'Santo Domingo, R. D.'], [61.8, 35.1, 45.5, 'serif', '15 de marzo de 2016']]
  },
  'reconocimiento-argenta': {
    logos: [[35.4, 27.3, 47.5, 31.6]],
    l: [[33.7, 38.7, 43.7, 'serifI', 'Reconoce a'], [36.7, 34.7, 48, 'script', 'Luna Rodríguez'], [38.7, 39.5, 42.7, 'serif', 'M. A.'],
      [40.7, 34.2, 48.3, 'serifI', 'Por su excelente labor como'], [42.2, 33.1, 49.3, 'serifI', 'facilitadora durante el inicio de'],
      [43.7, 33.2, 49.2, 'serifI', 'este recorrido y estar dispuesta'], [45.1, 33.9, 48.4, 'serifI', 'como profesional para todos'],
      [46.5, 35.8, 44.6, 'serifI', 'los participantes.'], [49, 36, 44.5, 'serifI', 'Santo Domingo, R. D.'], [50.3, 36, 44.5, 'serifI', '19 de agosto de 2018.']]
  },
  'reconocimiento-arista': {
    logos: [[31.3, 20.8, 48, 24.7]],
    l: [[27.7, 37.7, 41.1, 'sans', 'Otorga'], [29.1, 32.5, 46.4, 'sans', 'el presente reconocimiento al'], [33.6, 31.7, 47, 'script', 'Ps. Joel Díaz Bueno'],
      [37.8, 30.8, 48.6, 'sans', 'Por su entrega y dedicación en su'], [39.6, 31.7, 46.9, 'sans', 'labor de guiar a la juventud'], [41.2, 32.5, 45.9, 'sans', 'por el camino del Señor.'],
      [43.8, 31.3, 47.7, 'sansI', 'Pondré sobre ellas pastores que las apacentarán,'], [45.1, 31.8, 47.2, 'sansI', 'y nunca más tendrán temor, ni se aterrarán,'],
      [46.3, 31.7, 47.3, 'sansI', 'ni faltará ninguna de ellas,” declara el Señor.'], [47.8, 41.4, 46.5, 'sans', 'Jeremías 23:4'],
      [52.3, 35.5, 42.6, 'sans', 'Santo Domingo, R. D.'], [53.3, 35.2, 43, 'sans', '20 de diciembre de 2015']]
  },
  'reconocimiento-armonia': {
    color: 'n', logos: [[33.5, 20.7, 42.9, 32.8]],
    l: [[35.1, 34.9, 42, 'serif', 'Reconoce a'], [39.1, 29.7, 47.3, 'script', 'Sandro Peña'],
      [42.6, 31, 45.9, 'serif', 'Gracias por su apoyo incansable, por'], [44.2, 30.5, 46.7, 'serif', 'siempre estar con nosotros y ser nuestro'],
      [45.5, 30.8, 46.4, 'serif', 'guía en este trayecto deportivo, que los'], [47, 31.5, 45.9, 'serif', 'poderes de la divinidad le entreguen'],
      [48.4, 29.9, 48.3, 'serif', 'sabiduría y la fuerza para que nunca cambie.'], [50.3, 33.9, 44, 'serif', 'Con gratitud y amor.'],
      [51.7, 35.4, 42.6, 'serif', 'Los Poderosos'], [54.3, 29.4, 48.3, 'serif', 'Santo Domingo, R. D. 24 de octubre de 2016']]
  },
  'reconocimiento-atlantis': {
    logos: [[32.5, 27.5, 47.3, 30]],
    l: [[32.7, 35.1, 45.2, 'serifB', 'Otorgado al:'], [36.6, 30, 50.3, 'script', 'Sr. Santiago Aponte'],
      [41.7, 27.4, 53.6, 'serifB', 'Por su compresión, amabilidad y empatía'], [43.7, 27.9, 53.1, 'serifB', 'con cada uno de sus empleados, por sus'],
      [45.6, 30.3, 50.7, 'serifB', 'grande aportes a la empresa tanto'], [47.5, 33.4, 47.6, 'serifB', 'nacional e internacional.'],
      [53.7, 32.8, 47.4, 'serif', 'Santo Domingo, R. D.'], [55.5, 34.6, 45.7, 'serif', 'Noviembre 2022']],
    orn: [38.4, 31.5, 48.5]
  },
  'reconocimiento-aura': {
    logos: [[33, 30.5, 51, 53.2, 'color']],
    l: [[30.9, 33.1, 50, 'condB', 'Arquidiócesis de Santo Domingo'], [32.4, 32, 51.3, 'condB', 'Parroquia Divino Niño de Maquiteria'],
      [33.9, 36.1, 46.7, 'condB', 'Santo Domingo Este'], [37.3, 38.6, 44, 'cond', 'Agradece a su'],
      [38.8, 33.1, 49.7, 'cond', 'Eminencia Reverendísima Monseñor Cardenal'], [42.7, 31.7, 51.2, 'script', 'Nicolás de Jesús López Rodríguez'],
      [44.8, 34.5, 47.9, 'cond', 'Arzobispo Metropolitano de Santo Domingo'], [45.8, 38, 43.7, 'cond', 'Primado de América'],
      [48.6, 33.1, 50.2, 'serifI', 'Su presencia en medio de nosotros como'], [49.9, 32.8, 49.6, 'serifI', 'el pastor que da su vida por las ovejas.'],
      [52.8, 37.3, 46.8, 'cond', 'Santo Domingo Este, Rep. Dom.'], [53.9, 38.8, 45, 'cond', '20 de julio de 2014']]
  },
  'reconocimiento-casiopea': {
    logos: [[33.7, 38.4, 37.2, 41.9]],
    l: [[41.6, 37.4, 44.1, 'sansB', 'SeNaSa'], [44.1, 31.9, 45.9, 'sans', 'El Seguro Nacional de Salud'], [45.1, 37.0, 40.8, 'sans', 'SeNaSa'], [46.4, 35.8, 42.0, 'sans', 'reconoce a:'],
      [50.1, 32.8, 45.0, 'script', 'Rafael Dujarric'], [53.6, 32.7, 45.2, 'sans', 'Por su compromiso'],
      [55.3, 30.5, 47.3, 'sans', 'en la creación del Sistema'], [57.1, 31.1, 46.8, 'sans', 'de Gestión de Cambio.'],
      [61, 33.5, 44.4, 'sans', 'Santo Domingo, R.D.'], [62.6, 33.9, 43.9, 'sans', '22 de abril de 2022']]
  },
  'reconocimiento-cima': {
    logos: [[33.4, 18, 40.2, 25.7]],
    l: [[28.2, 30.2, 44.4, 'serif', 'La Sección 01 del Monográfico:'], [29.5, 30.4, 44.2, 'serif', 'Cimentaciones en Roca Caliza'],
      [30.7, 30, 44.6, 'serif', 'en la Ciudad de Santo Domingo'], [34.7, 33.4, 42.2, 'serif', 'Reconoce al'], [38.9, 29.5, 46.2, 'script', 'Ing. Osiris Delgado'],
      [42.6, 30, 47.8, 'serif', 'Por su ardua labor de enseñanza, su'], [44.3, 30, 48.2, 'serif', 'dedicación y esfuerzo puesto en cada'],
      [46, 30.4, 46.2, 'serif', 'grupo para conseguir los mejores'], [47.9, 30.3, 47.5, 'serif', 'resultados a través de sus aportes'],
      [49.8, 33.2, 43.2, 'serif', 'como profesional.'], [53.1, 33.2, 43.6, 'serif', 'Santo Domingo, R. D.'], [54.4, 33.2, 43.6, 'serif', '22 de febrero de 2015']]
  },
  'reconocimiento-cumbre': {
    logos: [[40.8, 20.6, 49.6, 29.5]],
    l: [[31.8, 38.4, 51.5, 'sans', 'Ministerio de Iglesias'], [33.6, 37.1, 53, 'sans', 'Evangélicas Pentecostales'], [36, 38.5, 51.5, 'sans', 'Jesucristo es la Luz'],
      [37.8, 32.8, 56.4, 'sans', 'Mejor Trabajo de Evangelización 2017'], [40.6, 39.2, 50.3, 'sans', 'Iglesia El Licey'],
      [43.4, 34, 56.2, 'script', 'Pastor Lucas González'], [45.6, 37.8, 52.4, 'sans', 'Sembradores de Vida'],
      [47, 30.5, 56.2, 'sansI', '“Por tanto, id y haced discípulos a todas las naciones, bautizándolos'],
      [48.4, 30.5, 50.3, 'sansI', 'en el nombre del Padre, y del Hijo, y del Espíritu Santo”'], [50.4, 48.3, 54.3, 'sansI', 'Mateo 28:19'],
      [52.4, 32.7, 51.1, 'sans', 'Santo Domingo, República Dominicana'], [53.5, 36.5, 47.1, 'sans', '27 de febrero de 2017']]
  },
  'reconocimiento-danza-de-olas': {
    color: 'n', logos: [[36.2, 21, 46.2, 27.2]],
    l: [[28.8, 31.8, 51.8, 'serifB', 'LA ASOCIACIÓN DOMINICANA DE PROFESORES'], [30.5, 40.2, 43.3, 'serifB', 'ADP'],
      [33.2, 38.8, 44.4, 'serifB', 'Reconoce a:', '#55595f'], [36.2, 32.4, 50.9, 'serifI', 'Jefrey Medina Puello', 'b'],
      [39.7, 34.4, 50.8, 'serifB', 'Por su esfuerzo y dedicación al trabajo'], [41.3, 35.5, 49.4, 'serifB', 'realizado a favor de la educación'],
      [42.9, 37.9, 46.9, 'serifB', 'de San José de Ocoa.'], [45.7, 38.6, 46.4, 'serifB', 'Comite Ejecutivo'], [47, 40.8, 43.9, 'serifB', 'ADP'],
      [49.3, 39.5, 45.3, 'serifB', 'San Jose de Ocoa, R. D.'], [50.2, 39.9, 45, 'serifB', '25 de junio de 2016']]
  },
  'reconocimiento-diamond': { l: [] },
  'reconocimiento-diana': {
    logos: [[30.3, 26.8, 44, 33.6]],
    l: [[36.8, 33, 41.4, 'serifB', 'Reconoce a la:'], [40.8, 24.2, 50.4, 'script', 'Sra. Rosa Lucía Pérez Acosta'],
      [45.6, 23.8, 51.2, 'serifI', 'Por su apoyo, empatía, respeto y liderazgo como'], [47.8, 24, 51, 'serifI', 'encargada de servicio al cliente. Dando siempre'],
      [49.8, 23.8, 51.2, 'serifI', 'lo mejor de sí y preocupada por el cumplimiento'], [51.8, 26.8, 47.7, 'serifI', 'puntual del trabajo sin dejar cabida'],
      [54, 33.8, 40.9, 'serifI', 'a los errores.'], [57.2, 33, 41.9, 'serifI', 'Santo Domingo, R. D.'], [58.5, 35.4, 39.4, 'serifI', '5-6-2023']],
    orn: [43.2, 30, 46.5]
  },
  'reconocimiento-evolution': {
    logos: [[34.5, 21.6, 44.2, 30.7]],
    l: [[34, 35.4, 44.7, 'sans', 'Reconocimiento'], [36.1, 39.3, 40.8, 'sans', 'Al:'], [39.9, 33.8, 46.1, 'script', 'Rodrigo Lugo'],
      [44, 31.9, 49.2, 'sans', 'Por tu dedicación, entrega y óptimo'], [45.1, 33.4, 47.6, 'sans', 'desempeño en tus funciones.'],
      [46.3, 30.8, 50.2, 'sans', 'Te valoramos y nos sentimos orgullosos'], [47.7, 32.9, 48, 'sans', 'de que seas parte de nosotros.'],
      [49.8, 31.6, 49.5, 'sans', 'Gracias por tu entrega incondicional.'], [53.7, 32.2, 45.4, 'sans', 'Santo Domingo, República Dominicana'], [54.8, 34.4, 43.3, 'sans', '16 de diciembre de 2015']]
  },
  'reconocimiento-fenix': {
    l: [[27.6, 30.6, 44.2, 'sansB', 'SAMBIL', 'b', { esp: 0.45 }],
      [30.3, 34.3, 40.7, 'serifI', 'Reconocimiento a'], [34.3, 31.2, 43.1, 'script', 'Keila Aquino'],
      [37, 30.6, 44, 'serif', 'En agradecimiento porque en poco'], [38, 31, 43.6, 'serif', 'tiempo ha forjado de este equipo'],
      [39, 30.4, 44.2, 'serif', 'grandes cambios con grandes logros'], [40, 30.6, 44, 'serif', 'mostrando siempre sus virtudes y'],
      [41, 31.7, 42.9, 'serif', 'valores: Liderazgo, Empatía,'], [42, 31.2, 43.4, 'serif', 'Integridad, Responsabilidad y'], [42.9, 35.4, 39.2, 'serif', 'Respeto.'],
      [45, 34.8, 39.8, 'serif', 'Siendo un'], [46, 31.6, 43, 'serif', 'gran honor el haberla tenido'], [47, 32.4, 42.2, 'serif', 'con nosotros predicando'],
      [48, 34.2, 40.4, 'serif', 'con el ejemplo.'], [50.4, 32, 42.6, 'serif', 'Hoy nos toca decirle ¡GRACIAS!'],
      [52.3, 32.5, 42.1, 'serif', 'Sus hijos de Soluciones Sambil'], [54.2, 34.3, 40.3, 'serif', 'Santo Domingo, R. D.'], [55, 33.8, 40.8, 'serif', '17 de agosto de 2017']]
  },
  'reconocimiento-flama': {
    logos: [[39.4, 28.3, 46.8, 35.1]],
    l: [[37.5, 39, 42.4, 'serif', 'Otorga'], [39.1, 34.4, 47.1, 'serif', 'el Premio al Ecoesfuerzo a'], [42.1, 32.4, 48, 'script', 'Mauro Escalante de Oca'],
      [44.4, 33, 46.9, 'serif', 'Por su ardua labor y dedicación'], [45.9, 33, 46.5, 'serif', 'en las actividades dirigidas a la'],
      [47.3, 34.9, 44.4, 'serif', 'protección de los mas'], [48.6, 37, 42.1, 'serif', 'necesitados.'],
      [51.1, 36, 43.3, 'serif', 'Santo Domingo, R. D.'], [52.1, 35.8, 43.6, 'serif', '1 de diciembre de 2014']]
  },
  'reconocimiento-fogatta': {
    logos: [[36.1, 29.8, 42.7, 35.8]],
    l: [[37.2, 31.6, 47.1, 'serifB', 'Los Cuerpos de Bomberos del', 'n'], [38.7, 34.7, 44, 'serifB', 'Corredor Duarte', 'n'],
      [42.2, 36.6, 44.2, 'sans', 'Reconocen a:'], [45.5, 33.9, 46.8, 'script', 'José Andújar'],
      [48.5, 32.4, 48.4, 'sansI', 'En agradecimiento por la ayuda'], [50.2, 32.1, 48.1, 'sansI', 'desinteresada a los Cuerpos de'],
      [51.8, 32.1, 47.8, 'sansI', 'Bomberos del Corredor Duarte.'], [54.6, 34.6, 45.5, 'sansI', 'Santo Domingo Oeste, R. D.'], [55.6, 36.2, 44.2, 'sansI', '25 de junio de 2018']]
  },
  'reconocimiento-geminis': {
    color: 'n', logos: [[35.4, 27.4, 44.3, 35.3]],
    l: [[37.9, 37.7, 42, 'serif', 'Otorga'], [40, 31, 48.9, 'serif', 'el presente reconocimiento al'], [43.9, 30.2, 48.4, 'script', 'Sr. Marcos Salazar'],
      [47.1, 30.2, 49.7, 'serif', 'Por su colaboración y entrega en'], [48.9, 31.2, 48.7, 'serif', 'el crecimiento y desarrollo de'],
      [50.7, 34.9, 44.8, 'serif', 'esta cooperativa.'], [53.9, 35.1, 44.3, 'serif', 'Santo Domingo, R. D.'], [55.2, 35.3, 44.1, 'serif', '15 de octubre de 2104']]
  },
  'reconocimiento-genesis': {
    logos: [[34.4, 20.7, 43.6, 29]],
    l: [[31.4, 32.4, 45.4, 'serif', 'Iglesia Adventista Itabo'], [33.2, 37.2, 40.8, 'serif', 'Otorga'], [35.2, 32.7, 44.6, 'serif', 'el presente reconocimiento al:'],
      [39.7, 29.7, 47.3, 'script', 'Ptr. Luis Valenzuela'], [43.4, 31.9, 44.8, 'serif', 'Por su entrega y dedicación a la'],
      [45.1, 32.6, 44.5, 'serif', 'obra de Dios en éste distrito.'], [46.8, 31.2, 45.2, 'serif', 'Manténganse firmes, conscientes'],
      [48.6, 32.1, 44.2, 'serif', 'sabiendo que su trabajo en el'], [50.1, 34, 42.3, 'serif', 'señor no es en vano.'], [51.3, 40.8, 44, 'serif', 'I cor. 15:18'],
      [53, 34.5, 41.6, 'serif', 'Itabo, Bajos de Haina, R. D.'], [54, 35.2, 40.6, 'serif', '17 diciembre de 2016']]
  },
  'reconocimiento-helix': {
    logos: [[32.7, 16.1, 45, 27.5]],
    l: [[32.1, 31, 47.3, 'sansB', 'Vendedor'], [34.6, 30, 34.6, 'sansB', 'del'], [37.3, 29.7, 34.6, 'sansB', 'año'], [38, 36.7, 48, 'condB', '2016'],
      [41.1, 38.3, 39.3, 'serif', 'A'], [45.1, 29, 48.2, 'script', 'Mario Soto Díaz'], [52.1, 34.1, 43.8, 'serif', 'Santiago, R. D.'], [53.4, 35.2, 42.9, 'serif', 'Enero 2017']]
  },
  'reconocimiento-himalaya': {
    logos: [[30.8, 23.4, 49, 27.8]],
    l: [[31.3, 34.8, 45.2, 'serifB', 'Reconoce a la:'], [34.5, 31.6, 49.5, 'serifB', 'Lic. Sofía Méndez'],
      [39.1, 33.4, 47.8, 'serifB', 'Por su dedicación, entrega'], [40.8, 32.3, 48.9, 'serifB', 'y compromiso, para mantener'],
      [42.5, 33.4, 47.8, 'serifB', 'la compañía a flote, por su'], [44.1, 32.9, 48.1, 'serifB', 'consideración y generosidad'],
      [45.8, 33.9, 46.9, 'serifB', 'para con sus empleados.'], [52.8, 34.9, 46.4, 'serifB', 'Santo Domingo, R. D.'], [54.2, 36.4, 45.1, 'serifB', 'Noviembre 2022']],
    orn: [36.3, 33, 48]
  },
  'reconocimiento-iceberg': {
    logos: [[32.5, 17.1, 39.6, 25.4]],
    l: [[27.9, 28.6, 43.5, 'serif', 'Promoción 2010-2014'], [29.9, 27.1, 45.4, 'serif', 'de Obstetricia y Ginecología'], [31.8, 28.3, 44.2, 'serif', 'del Hospital Maternidad'],
      [33.6, 26.3, 46.6, 'serif', 'Nuestra Señora de la Altagracia'], [36.5, 32.2, 40.4, 'serif', 'Reconoce a'], [41.1, 26.5, 48.1, 'script', 'Dra. Lucia Cocco'],
      [44.9, 26.9, 46.7, 'serif', 'Por toda su entrega e interés en'], [46.9, 26.9, 46.9, 'serif', 'transmitirnos sus experiencias y'],
      [48.8, 25.9, 48.1, 'serif', 'conocimientos, sin dejar de lado su'], [50.7, 27, 47.1, 'serif', 'manifestación de amor y cariño.'],
      [53.9, 31.4, 42.6, 'serif', 'Santo Domingo, R. D.'], [55.3, 32, 42.1, 'serif', '21 de junio de 2014']]
  },
  'reconocimiento-jade': {
    color: 'n', logos: [[36.8, 32.2, 42.7, 38.2]],
    l: [[40.5, 33.9, 45.4, 'serif', 'Colegio Pitágoras'], [43.8, 36.1, 42.8, 'sansI', 'Reconoce a'], [47.3, 30.3, 48.9, 'script', 'María Jardines Conde', 'b'],
      [50.7, 30.5, 48.7, 'sansI', 'Por su entrega y dedicación.'], [52.2, 31.5, 47.6, 'sansI', 'Gracias por formar parte'],
      [53.9, 33.5, 45.6, 'sansI', 'de nuestra familia.'], [56.9, 33.9, 44.4, 'sans', 'Santo Domingo, R. D.'], [58, 34.8, 43.5, 'sans', '5 de julio de 2018']]
  },
  'reconocimiento-legend': {
    logos: [[35.3, 22.4, 44.8, 33.6]],
    l: [[36.8, 32, 47.8, 'condB', 'Reconoce y distingue'], [39, 39.5, 41, 'condB', 'al'], [44, 27, 50.3, 'script', 'Mag. Fausto Puello'],
      [49, 27.8, 46.8, 'cond', 'Por su tolerancia, amistad, apoyo,'], [51.5, 26.5, 48.8, 'cond', 'entrega y por su sentido de propiedad'],
      [54, 28.5, 46.8, 'cond', 'con el grupo. Gracias, sin usted'], [56.3, 31, 43.5, 'cond', 'no lo podíamos lograr!'],
      [61, 29.5, 38.5, 'cond', 'Santo Domingo, R. D.'], [62.5, 30.5, 37.8, 'cond', '7 de julio del 2016']]
  },
  'reconocimiento-marbella': {
    dibujos: [{d: "M 31.8 30.1 L 32.08 30.17 L 32.28 30.38 L 32.35 30.65 L 32.35 31.95 L 32.28 32.23 L 32.08 32.43 L 31.8 32.5 L 31.8 32.5 L 31.53 32.43 L 31.32 32.23 L 31.25 31.95 L 31.25 30.65 L 31.32 30.38 L 31.53 30.17 L 31.8 30.1 Z", relleno: "#34a4dc"}, {d: "M 33.79 30.83 L 33.96 31.06 L 33.98 31.34 L 33.86 31.6 L 33.02 32.6 L 32.79 32.76 L 32.51 32.78 L 32.25 32.66 L 32.25 32.66 L 32.09 32.43 L 32.06 32.15 L 32.18 31.89 L 33.02 30.89 L 33.25 30.73 L 33.53 30.7 L 33.79 30.83 Z", relleno: "#34a4dc"}, {d: "M 34.85 32.66 L 34.83 32.95 L 34.66 33.18 L 34.41 33.3 L 33.13 33.52 L 32.84 33.5 L 32.61 33.34 L 32.49 33.08 L 32.49 33.08 L 32.51 32.79 L 32.68 32.56 L 32.94 32.44 L 34.22 32.22 L 34.5 32.24 L 34.73 32.4 L 34.85 32.66 Z", relleno: "#34a4dc"}, {d: "M 34.48 34.75 L 34.28 34.95 L 34.01 35.03 L 33.73 34.95 L 32.61 34.3 L 32.41 34.1 L 32.33 33.83 L 32.41 33.55 L 32.41 33.55 L 32.61 33.35 L 32.88 33.28 L 33.16 33.35 L 34.28 34.0 L 34.48 34.2 L 34.56 34.48 L 34.48 34.75 Z", relleno: "#34a4dc"}, {d: "M 32.86 36.11 L 32.58 36.14 L 32.32 36.02 L 32.16 35.78 L 31.71 34.56 L 31.69 34.28 L 31.81 34.02 L 32.04 33.86 L 32.04 33.86 L 32.32 33.83 L 32.58 33.95 L 32.74 34.19 L 33.19 35.41 L 33.21 35.69 L 33.09 35.95 L 32.86 36.11 Z", relleno: "#34a4dc"}, {d: "M 30.74 36.11 L 30.51 35.95 L 30.39 35.69 L 30.41 35.41 L 30.86 34.19 L 31.02 33.95 L 31.28 33.83 L 31.56 33.86 L 31.56 33.86 L 31.79 34.02 L 31.91 34.28 L 31.89 34.56 L 31.44 35.78 L 31.28 36.02 L 31.02 36.14 L 30.74 36.11 Z", relleno: "#34a4dc"}, {d: "M 29.12 34.75 L 29.04 34.48 L 29.12 34.2 L 29.32 34.0 L 30.44 33.35 L 30.72 33.28 L 30.99 33.35 L 31.19 33.55 L 31.19 33.55 L 31.27 33.83 L 31.19 34.1 L 30.99 34.3 L 29.87 34.95 L 29.59 35.03 L 29.32 34.95 L 29.12 34.75 Z", relleno: "#34a4dc"}, {d: "M 28.75 32.66 L 28.87 32.4 L 29.1 32.24 L 29.38 32.22 L 30.66 32.44 L 30.92 32.56 L 31.09 32.79 L 31.11 33.08 L 31.11 33.08 L 30.99 33.34 L 30.76 33.5 L 30.47 33.52 L 29.19 33.3 L 28.94 33.18 L 28.77 32.95 L 28.75 32.66 Z", relleno: "#34a4dc"}, {d: "M 29.81 30.83 L 30.07 30.7 L 30.35 30.73 L 30.58 30.89 L 31.42 31.89 L 31.54 32.15 L 31.51 32.43 L 31.35 32.66 L 31.35 32.66 L 31.09 32.78 L 30.81 32.76 L 30.58 32.6 L 29.74 31.6 L 29.62 31.34 L 29.64 31.06 L 29.81 30.83 Z", relleno: "#34a4dc"}, {d: "M 32.5 33.2 L 32.47 33.42 L 32.37 33.61 L 32.21 33.77 L 32.02 33.87 L 31.8 33.9 L 31.58 33.87 L 31.39 33.77 L 31.23 33.61 L 31.13 33.42 L 31.1 33.2 L 31.13 32.98 L 31.23 32.79 L 31.39 32.63 L 31.58 32.53 L 31.8 32.5 L 32.02 32.53 L 32.21 32.63 L 32.37 32.79 L 32.47 32.98 Z", relleno: "#34a4dc"}, {d: "M 31.8 35.2 L 31.8 38.4", trazo: "#34a4dc", ancho: 0.35}],
    l: [[35.4, 34.6, 45.6, 'sansB', 'RAMOS', '#d9e8f3'], [37.2, 36.6, 41.8, 'sans', 'GRUPO', '#34a4dc', { esp: 0.25 }],
      [41.7, 32.3, 45.6, 'serif', 'Reconocimiento a'], [46.3, 28.1, 50.2, 'script', 'Manuel Heredia'],
      [50.8, 31.9, 46.9, 'serif', 'Por sus 25 años como'], [53, 29.5, 49.8, 'serif', 'colaborador de esta empresa.'],
      [57.9, 33.5, 46, 'serif', 'Santo Domingo, R. D.'], [59.2, 32.9, 46.6, 'serif', '20 de diciembre de 2015']]
  },
  'reconocimiento-mistral': {
    logos: [[37.3, 24.5, 51.5, 30]],
    l: [[33, 34.6, 44.5, 'serif', 'Reconocimiento'], [34.9, 39, 40.2, 'serif', 'a:'], [38.4, 31.1, 45.8, 'script', 'Milgry Sosa'],
      [41.3, 29.9, 47.3, 'serifI', 'Por tu dedicación, entrega y óptimo'], [42.8, 31.9, 46.3, 'serifI', 'desempeño en tus funciones.'],
      [44.3, 29.1, 49.1, 'serifI', 'Te valoramos y nos sentimos orgullosos'], [45.8, 31.4, 46.6, 'serifI', 'de que seas parte de nosotros.'],
      [49.6, 29, 36.4, 'serif', 'Santo Domingo, R. D.'], [50.6, 28.3, 37.2, 'serif', '16 de diciembre de 2015']]
  },
  'reconocimiento-mont-blanc': {
    logos: [[30.1, 16.1, 39.7, 26.7]],
    l: [[29.3, 28.8, 40, 'serif', 'Reconocimiento'], [31.7, 32.7, 36, 'serif', 'a la:'], [35.9, 24.9, 46.6, 'serifI', 'Cap. Sindia Pascual Lama'],
      [39.1, 27, 44.4, 'serif', 'Por ser una servidora ejemplar.'], [41, 24.7, 48.8, 'serif', 'Gracias por estos 13 años de dedicación'],
      [42.9, 30.1, 42.6, 'serif', 'y entrega sin medida.'], [44.7, 27, 45.5, 'serif', 'De sus subalternos agradecidos'],
      [46.7, 26.3, 47.2, 'serif', 'por ser más que una jefa, una líder.'],
      [49.3, 24.6, 50.3, 'serifI', '“A veces sentimos que lo que hacemos es tan solo una gota'], [51.2, 24.8, 49.5, 'serifI', 'en el mar, pero el mar sería menos si le faltara esa gota”.'],
      [53.6, 35.9, 48.4, 'serif', 'Santa Madre Teresa de Calcuta'], [56.8, 32.2, 43, 'serif', 'Santo Domingo, D. N.'], [58.6, 31.4, 43.9, 'serif', '11 de noviembre de 2016']]
  },
  'reconocimiento-monterrey': {
    logos: [[32, 24.9, 48.9, 31.3]],
    l: [[34, 35.9, 45.1, 'serif', 'XIV Congreso'], [35.9, 33.9, 47, 'serif', 'Sociedad Dominicana'], [37.4, 33.3, 47.7, 'serif', 'de Otorrinolaringología'],
      [39.9, 37.9, 43, 'serifI', 'Dedicado al'], [43.3, 33, 47.3, 'script', 'Dr. Santos Ventura Paz'],
      [46.3, 35.1, 45.2, 'serifI', 'Maestro y fundador de la'], [47.4, 33.8, 46.7, 'serifI', 'otorrinolaringología dominicana,'],
      [48.4, 34.2, 46.4, 'serifI', 'quien dejará una huella para la'], [49.5, 35.8, 44.9, 'serifI', 'eternidad, quien ha sido'],
      [50.6, 34.7, 45.8, 'serifI', 'inspirador de generaciones y'], [51.6, 34.7, 45.7, 'serifI', 'ha cultivado el arte supremo'],
      [52.7, 34.9, 45.6, 'serifI', 'de despertar el conocimiento'], [53.8, 34.9, 45.5, 'serifI', 'en los médicos dominicanos.'],
      [56.2, 35.9, 44.4, 'serifI', 'Santo Domingo, R. D.'], [57.1, 36.8, 43.4, 'serifI', '7 de julio del 2018']]
  },
  'reconocimiento-obelisco': {
    logos: [[32.4, 22.3, 44.7, 27.9], [34.6, 29.1, 42.5, 37.5]],
    l: [[40.5, 33.9, 44.3, 'sans', 'Reconoce al Señor'], [44.1, 31.9, 45.7, 'serifB', 'Luke Estrella'],
      [47.3, 27.5, 50.5, 'sans', 'Por su excelente labor y Lealtad durante los'], [49.5, 27.7, 50.3, 'sans', 'últimos 10 años de servicio ininterrumpido.'],
      [51.6, 30.9, 45.8, 'sans', 'Gracias por su dedicación!'], [52.9, 28.1, 47.7, 'sans', 'Dado en Santo Domingo, República Dominicana, a los'],
      [54.4, 31.3, 45.5, 'sans', '20 días del mes de diciembre del 2013'], [56.3, 26.6, 37.8, 'sans', 'Sr. Antonio de Jesús Torres'],
      [57.4, 30.2, 34.6, 'sans', 'Presidente'], [57, 42.1, 50.7, 'sans', 'Lic. Mario Martínez'], [58.1, 43.2, 49.2, 'sans', 'Vice-Presidente'],
      [60, 34.2, 41.7, 'sans', 'Lic. Jessica Torres'], [61.1, 31.2, 44.4, 'sans', 'Gerente de Recursos Humanos']]
  },
  'reconocimiento-orion': {
    logos: [[35, 30.7, 45.5, 40.3]],
    l: [[45.2, 33.1, 47.8, 'serifB', '1ER LUGAR'], [49.4, 34.8, 46.7, 'serif', 'Copa Navidad'],
      [52.8, 34.7, 44, 'serif', 'Santo Domingo, R. D.'], [54.1, 34.2, 44.9, 'serif', '22 de diciembre de 2015']]
  },
  'reconocimiento-oxford': {
    logos: [[34.6, 34.8, 47.1, 39.3]],
    l: [[42.7, 37.1, 44.1, 'serifB', 'Reconoce a.'], [46, 31.1, 50.4, 'script', 'Hector Emmanuel Encarnación'],
      [49.5, 30.4, 51, 'serifB', 'Por su apoyo, respaldo y confianza otorgada'], [51, 30.6, 50.8, 'serifB', 'en favor de esta empresa. su gesto de haber'],
      [52.5, 31.4, 49.9, 'serifB', 'contribuido al crecimiento y desarrollo'], [54.1, 31.9, 49.3, 'serifB', 'integral dejaron huellas imborrables.'],
      [57.6, 33.8, 47.1, 'serifB', 'Santo Domingo, R. D. 25-7-2023']],
    orn: [47.8, 33, 49]
  },
  'reconocimiento-pisa': {
    color: 'n', logos: [[36.3, 24.6, 47.6, 30.9]],
    l: [[33.6, 36.3, 45.8, 'script', 'Nicole Lora'], [36.4, 32.4, 48.5, 'serif', 'Por su larga trayectoria de más de 40'],
      [37.7, 31.4, 49.8, 'serif', 'años como miembro del comité financiero'], [39.1, 36.4, 44.1, 'serif', 'de esta compañía.'],
      [41.8, 33.5, 46.9, 'serif', '“Honor a quien honor merece”'], [43.2, 35.2, 45, 'serif', '¡Gracias querida Nico!'],
      [46.3, 29.9, 41.4, 'serif', 'Santo Domingo, República Dominicana'], [47.2, 31.9, 39.1, 'serif', '30 de noviembre de 2014']]
  },
  'reconocimiento-quattro': {
    logos: [[35.7, 22.7, 44.4, 29.8]],
    l: [[32.4, 36.2, 43.3, 'sans', 'Reconoce a'], [35.7, 32.2, 49, 'script', 'José Luis Mejía Gómez'],
      [38.4, 27.4, 54.7, 'sans', 'Gracias por ser el motor y guía para mantener un alto nivel de'],
      [39.8, 26.7, 56.6, 'sans', 'servicio en los diferentes departamentos como supervisor de área.'],
      [42.1, 30.8, 51.2, 'sans', 'Desde hace ocho (8) años, tu especial entrega e'], [43.4, 31.1, 51.1, 'sans', 'incansable empeño han hecho de esta empresa'],
      [44.8, 34, 48, 'sans', 'un gigante en el mercado laboral.'], [47.1, 37.9, 44.1, 'sans', '¡Gracias José!'],
      [49.6, 37.5, 44.8, 'sans', 'Santo Domingo, R. D.'], [50.7, 37.7, 44.8, 'sans', '23 de enero de 2017']]
  },
  'reconocimiento-radiante': {
    logos: [[31.4, 20.1, 42, 29.4]],
    l: [[31.8, 33.6, 40.7, 'sansB', 'Otorga al'], [36, 25.8, 51, 'serif', 'Ing. Paulino Díaz Ozoria'],
      [38.9, 27.9, 47.6, 'sans', 'El presente reconocimiento por'], [40.5, 30.2, 45.4, 'sans', 'su sensibilidad, entrega'],
      [42.1, 28.6, 47.2, 'sans', 'y devoción para que todo se'], [43.6, 29.4, 46.7, 'sans', 'realice adecuadamente en'],
      [45.2, 29.2, 47.6, 'sans', 'bienestar del funcionamiento'], [46.7, 29.2, 47.4, 'sans', 'de esta empresa automotriz.'],
      [48.5, 33.6, 43.2, 'sans', 'Santo Domingo, R. D.'], [49.7, 33.6, 43.3, 'sans', '18 de junio de 2018']]
  },
  'reconocimiento-saturno': {
    l: [[27.8, 32.5, 51.7, 'serif', 'FOTOGRAFÍA DEL AÑO'], [30.9, 37.5, 45.4, 'serif', 'Otorgado a:'], [33.9, 32.9, 50.9, 'serifI', 'Laura Elena Núñez'],
      [38, 29.9, 54, 'serifB', 'Por el excelente desempeño como fotógrafa'], [39.7, 31.5, 52.3, 'serifB', 'de eventos exteriores como interiores'],
      [41.2, 37.5, 45.9, 'serifB', 'en el año 2022.'], [43.1, 31, 52.7, 'serifI', '“La fotografía sólo puede representar el presente.'],
      [44.4, 32.1, 51.9, 'serifI', 'Una vez fotografiados, el sujeto se convierte'], [45.8, 36.9, 46.3, 'serifI', 'en parte del pasado.”'],
      [47.6, 43.9, 50.6, 'serif', 'Berenice Abbott'], [49.6, 37.1, 45.9, 'serif', 'Santo Domingo, R. D.'], [50.7, 39.4, 43.5, 'serif', 'Julio 2023']],
    orn: [35.4, 38.5, 46.5]
  },
  'reconocimiento-selene': {
    color: 'n', logos: [[35.2, 20.5, 41.4, 31.1, null, -2.3, 1.2]],
    l: [[33, 26.6, 50.3, 'sans', 'DIRECCIÓN DE RECURSOS HUMANOS'], [35.2, 35.6, 42.3, 'sans', 'Reconoce a'],
      [39.8, 32.2, 45, 'script', 'Ariel Peña', 'b'], [42.9, 29.4, 50.3, 'sans', 'Por su gran colaboración y dedicación'],
      [44.1, 26.8, 53, 'sans', 'en el cumplimiento de los objetivos propuestos'], [45.5, 32.2, 44.7, 'sans', 'por nuestra institución'],
      [49.7, 33.6, 44.6, 'sans', 'Santo Domingo Norte'], [50.8, 32.9, 45.4, 'sans', '21 de Diciembre de 2017']]
  },
  'reconocimiento-siria': {
    color: '#1f7a4a', logos: [[33.4, 40.7, 48.6, 45.5, 'color']],
    l: [[40.4, 36.4, 42.4, 'sans', 'BIBLIOTECA', '#3c4a44'], [47.2, 32.6, 49.9, 'sansB', 'INFANTIL Y JUVENIL'], [48.8, 33.6, 49.9, 'sans', 'REPÚBLICA DOMINICANA'],
[27.6, 32.8, 35.3, 'serif', '1', '#e2652a'], [24.7, 35.4, 37.9, 'serif', 'er', '#e2652a'], [28.8, 35.4, 41.3, 'serif', 'Lugar', '#e2652a'],
      [53.5, 30, 51.6, 'sansB', 'XIV Concurso de'], [56.9, 30.2, 51.6, 'sansB', 'lectura en público'], [59.7, 45, 51.4, 'sansB', '2016']]
  },
  'reconocimiento-stella': {
    color: 'n', logos: [[32.7, 24.9, 43.5, 35.1]],
    l: [[39.1, 36.1, 40.7, 'serif', 'Otorga a'], [44.4, 29.2, 47.9, 'script', 'Juan Ozuna'], [49.1, 32.1, 45.6, 'script', 'Primer Lugar'],
      [51.6, 32.7, 45.2, 'script', 'Cuerpos Hot'], [56.1, 34.5, 43.5, 'serif', 'Santo Domingo, R. D.'], [57.6, 34.2, 43.8, 'serif', '12 de diciembre de 2014']]
  },
  'reconocimiento-summa': {
    logos: [[31.8, 18.2, 44.4, 31.1], [48.6, 28.8, 61.3, 60.3, 'color']],
    l: [[33.3, 28.4, 44.3, 'serif', 'Estudiantes de Derecho'], [34.9, 30.4, 42.6, 'serif', 'Práctica Forense II'],
      [36.7, 26.6, 46.7, 'serif', 'Basada en los Procesos Penales'], [38.4, 32.7, 40.5, 'serif', 'Sección 022'],
      [41, 25.6, 46.2, 'serif', 'Otorgan el presente reconocimiento'], [42.9, 35.2, 37.7, 'serif', 'a la'],
      [46.9, 27.2, 45.7, 'script', 'Prof. Mauro Cruz'], [49.9, 26.6, 46.4, 'serif', 'Por su alta entrega, exigencia y'],
      [51.7, 27.5, 45.7, 'serif', 'dedicación incondicional a la'], [53.5, 28, 45.1, 'serif', 'enseñanza de esta materia.'],
      [57.3, 30, 41.4, 'serif', 'Santo Domingo, R. D.'], [58.7, 30, 41.4, 'serif', '19 de Diciembre 2018']]
  },
  'reconocimiento-triada': {
    logos: [[28.6, 16.3, 46.1, 27.7]],
    l: [[32.5, 26.8, 48.8, 'cond', 'Instituto de Formación'], [35.8, 28.1, 47.4, 'cond', 'Técnico Profesional'],
      [42.9, 33.4, 41.4, 'serifI', 'Reconoce a'], [49, 28.1, 46.9, 'script', 'Pedro Gómez Paulino'],
      [53.5, 28.2, 46.4, 'serifI', 'Por su gran contribución al desarrollo'], [55.5, 27.5, 46.9, 'serifI', 'de la educación y por su larga trayectoria'],
      [57.5, 31.9, 42.4, 'serifI', 'impartiendo docencia.'], [62.9, 31.6, 42.7, 'serifI', '24 de febrero de 2017']]
  },
  'reconocimiento-velara': {
    logos: [[36.5, 26.9, 44.8, 32.2]],
    l: [[34.2, 35.7, 46.7, 'sansB', 'Promoción Alexsus'], [37.3, 38.4, 42.6, 'serif', 'Reconoce al'], [40.6, 36.4, 45.7, 'script', 'Lic. Cristian Rincón'],
      [43.2, 36.5, 44.4, 'serif', 'Por su apoyo incondicional'], [44.5, 36.2, 44.5, 'serif', 'en todas nuestras actividades'],
      [45.7, 36.5, 44.1, 'serif', 'y por confiar en nosotros.'], [47, 37.7, 42.9, 'serif', '¡Gracias por tanto!'],
      [50, 36, 42.6, 'serif', 'Santo Domingo, R. D.'], [50.9, 36.4, 42.1, 'serif', '7 de julio del 2016']]
  },
  'reconocimiento-vesuvio': {
    logos: [[35, 26.7, 48.2, 30]],
    l: [[31.7, 41.1, 42.1, 'serifI', 'A'], [34.9, 35, 47.9, 'script', '“Don Papo”'],
      [37.6, 31.6, 50.7, 'serifI', 'Le agradecemos el tiempo dedicado'], [39.2, 29.8, 52.4, 'serifI', 'a la empresa, el esfuerzo y el compromiso'],
      [40.8, 30.2, 51.6, 'serifI', 'que usted forjó con su labor. Esperamos'], [42.4, 31.4, 49.9, 'serifI', 'que usted pueda seguir siendo una'],
      [44.3, 34.6, 46.2, 'serifI', 'motivación para todo'], [46.1, 36.2, 44.2, 'serifI', 'nuestro equipo.'],
      [48.4, 36, 43.9, 'serifI', 'Santo Domingo, R. D.'], [49.4, 36.3, 43.6, 'serifI', '30 de junio del 2018']]
  },
  'reconocimiento-victory': {
    color: 'n', logos: [[29, 16.8, 45.9, 26, 'color']],
    l: [[25.8, 30, 34.4, 'serifB', 'El'], [28.4, 29.8, 45.5, 'serifB', 'Domínico'], [30.6, 29.5, 45.8, 'serifB', 'Americano'],
      [35.7, 33, 41.8, 'serif', 'Reconoce a'], [42.8, 28.1, 47.5, 'script', 'María Pérez Fernández'],
      [48.1, 28.8, 48.1, 'serif', 'Por su excelente trayectoria, alto'], [50.1, 29.1, 47.9, 'serif', 'grado de compromiso y entrega,'],
      [52.1, 29.5, 47.9, 'serif', 'en beneficio de esta Institución.'], [57.5, 32.1, 45.5, 'serif', 'Santo Domingo, R. D.'], [59.3, 31.8, 46, 'serif', '18 de diciembre de 2017']]
  },
  'reconocimiento-pico-duarte': {
    dibujos: [{d: "M 29.8 36.4 L 29.75 37.03 L 29.6 37.64 L 29.36 38.22 L 29.04 38.75 L 28.63 39.23 L 28.15 39.64 L 27.62 39.96 L 27.04 40.2 L 26.43 40.35 L 25.8 40.4 L 25.17 40.35 L 24.56 40.2 L 23.98 39.96 L 23.45 39.64 L 22.97 39.23 L 22.56 38.75 L 22.24 38.22 L 22.0 37.64 L 21.85 37.03 L 21.8 36.4 L 21.85 35.77 L 22.0 35.16 L 22.24 34.58 L 22.56 34.05 L 22.97 33.57 L 23.45 33.16 L 23.98 32.84 L 24.56 32.6 L 25.17 32.45 L 25.8 32.4 L 26.43 32.45 L 27.04 32.6 L 27.62 32.84 L 28.15 33.16 L 28.63 33.57 L 29.04 34.05 L 29.36 34.58 L 29.6 35.16 L 29.75 35.77 Z", relleno: "#e68a2e"}, {d: "M 25.6 38.1 L 37.3 38.1 L 37.3 48.8 L 25.6 48.8 Z", trazo: "#aeb3ba", ancho: 0.45}, {d: "M 27 39.4 L 30.4 44 L 30.4 47.6 M 33.8 39.4 L 30.4 44", trazo: "#aeb3ba", ancho: 0.55}, {d: "M 29 45.6 C 30.5 43.2 34.6 43 35.6 45.6 C 34.6 47.8 30.6 48 29 45.6 Z", trazo: "#aeb3ba", ancho: 0.45}],
    l: [[41.3, 39.8, 55.8, 'bebas', 'RUMBO A', '#b6bbc2', { esp: 0.9 }], [49, 39.5, 55.8, 'bebas', 'LA CIMA', '#b6bbc2', { esp: 0.3 }],
      [51.2, 25.8, 56.1, 'geoB', 'CONVENCIÓN APAP 2025', '#b6bbc2', { esp: 0.35 }]]
  },
  'reconocimiento-andes': {
    dibujos: [{ d: 'M 44.5 27.7 L 44.47 28.28 L 44.39 28.85 L 44.25 29.41 L 44.05 29.96 L 43.8 30.48 L 43.51 30.98 L 43.16 31.44 L 42.77 31.87 L 42.34 32.26 L 41.88 32.61 L 41.38 32.9 L 40.86 33.15 L 40.31 33.35 L 39.75 33.49 L 39.18 33.57 L 38.6 33.6 L 38.02 33.57 L 37.45 33.49 L 36.89 33.35 L 36.34 33.15 L 35.82 32.9 L 35.32 32.61 L 34.86 32.26 L 34.43 31.87 L 34.04 31.44 L 33.69 30.98 L 33.4 30.48 L 33.15 29.96 L 32.95 29.41 L 32.81 28.85 L 32.73 28.28 L 32.7 27.7 L 32.73 27.12 L 32.81 26.55 L 32.95 25.99 L 33.15 25.44 L 33.4 24.92 L 33.69 24.42 L 34.04 23.96 L 34.43 23.53 L 34.86 23.14 L 35.32 22.79 L 35.82 22.5 L 36.34 22.25 L 36.89 22.05 L 37.45 21.91 L 38.02 21.83 L 38.6 21.8 L 39.18 21.83 L 39.75 21.91 L 40.31 22.05 L 40.86 22.25 L 41.38 22.5 L 41.88 22.79 L 42.34 23.14 L 42.77 23.53 L 43.16 23.96 L 43.51 24.42 L 43.8 24.92 L 44.05 25.44 L 44.25 25.99 L 44.39 26.55 L 44.47 27.12 Z', relleno: '#0f5a3e' }, { d: 'M 42.8 27.7 L 42.78 28.11 L 42.72 28.52 L 42.62 28.92 L 42.48 29.31 L 42.3 29.68 L 42.09 30.03 L 41.85 30.36 L 41.57 30.67 L 41.26 30.95 L 40.93 31.19 L 40.58 31.4 L 40.21 31.58 L 39.82 31.72 L 39.42 31.82 L 39.01 31.88 L 38.6 31.9 L 38.19 31.88 L 37.78 31.82 L 37.38 31.72 L 36.99 31.58 L 36.62 31.4 L 36.27 31.19 L 35.94 30.95 L 35.63 30.67 L 35.35 30.36 L 35.11 30.03 L 34.9 29.68 L 34.72 29.31 L 34.58 28.92 L 34.48 28.52 L 34.42 28.11 L 34.4 27.7 L 34.42 27.29 L 34.48 26.88 L 34.58 26.48 L 34.72 26.09 L 34.9 25.72 L 35.11 25.37 L 35.35 25.04 L 35.63 24.73 L 35.94 24.45 L 36.27 24.21 L 36.62 24.0 L 36.99 23.82 L 37.38 23.68 L 37.78 23.58 L 38.19 23.52 L 38.6 23.5 L 39.01 23.52 L 39.42 23.58 L 39.82 23.68 L 40.21 23.82 L 40.58 24.0 L 40.93 24.21 L 41.26 24.45 L 41.57 24.73 L 41.85 25.04 L 42.09 25.37 L 42.3 25.72 L 42.48 26.09 L 42.62 26.48 L 42.72 26.88 L 42.78 27.29 Z', relleno: '#8fd1b5' },
      { d: 'M 37.5 24.6 C 36.2 25.4 36.6 27.4 38.6 27.8 C 40.4 28.1 41 30 39.6 31.2 M 38.6 23.4 L 38.6 31.9 M 36.6 31.2 C 37.4 32.4 39.8 32.4 40.6 31.2', trazo: '#0f5a3e', ancho: 0.38 },
      { d: 'M 38.6 24.4 C 40 23.2 42 23.2 43 24.2 C 41.6 24.4 40.4 25 38.6 25.6 Z', relleno: '#0f5a3e' }],
    arcoTexto: [{ cx: 38.6, cy: 27.7, r: 4.85, texto: 'HOSPITAL CENTRAL FUERZAS ARMADAS', centro: 0, alto: 0.78, estilo: 'sansB', color: '#c9ecd9' },
      { cx: 38.6, cy: 27.7, r: 5.15, texto: 'ETICA - DISCIPLINA', centro: 180, alto: 0.72, estilo: 'sansB', color: '#c9ecd9', abajo: true }],
    l: [[37.5, 29.2, 49.3, 'serifI', 'La felicidad es disfrutar lo que se consigue.'], [41.3, 34.3, 44.3, 'serif', 'Otorgado a:'],
      [45.9, 27.6, 50.8, 'serifI', 'Dra. Llani Díaz M.'], [48.5, 33.6, 45.1, 'serif', 'Médico Radiólogo'],
      [54.6, 28, 49.7, 'serif', 'Por su innegable colaboración'], [57.1, 26.1, 51.5, 'serif', 'y arduo trabajo para con la residencia'],
      [59.4, 25.2, 53.1, 'serif', 'de radiología e imágenes diagnósticas del'], [61.8, 24, 53.6, 'serif', 'Hospital Central de las Fuerzas Armadas.'],
      [65.8, 31.3, 46.4, 'serifB', 'Santo Domingo, R. D.'], [67.7, 35.9, 43, 'serif', '19-06-2022']],
    orn: [50.9, 26.4, 51.6]
  },
  'reconocimiento-rombo': {
    marcas: [{ x: 30, y: 37.9, alto: 4.6, estilo: 'sansB', texto: 'GANADOR', color: '#b3304f', esp: 0.2 }, { x: 30, y: 49.6, alto: 12, estilo: 'sansB', texto: '5S', color: '#b3304f' }],
    l: [[17.15, 32.6, 47.4, 'sans', 'CLASIFICACIÓN', 'b', { esp: 0.18 }], [28.95, 44.4, 59.2, 'sans', 'ORGANIZACIÓN', 'b', { esp: 0.18 }], [40.75, 56.2, 71.0, 'sans', 'LIMPIEZA', 'b', { esp: 0.18 }], [52.55, 44.4, 59.2, 'sans', 'ESTANDARIZACIÓN', 'b', { esp: 0.18 }], [64.35, 32.6, 47.4, 'sans', 'AUTODISCIPLINA', 'b', { esp: 0.18 }]]
  },
  'reconocimiento-avion': {
    dibujos: [
      { d: 'M 9.2 25.4 C 9 22 12 20.6 16 20.6 L 70 21.2 C 74 21.4 76 23.4 75.7 25.4 C 75.4 27.6 72 29.2 68 29.2 L 15 28.8 C 11.6 28.8 9.4 27.6 9.2 25.4 Z', relleno: 'esm', alfa: 0.65 },
      { d: 'M 13.4 23.2 L 14.8 9.4 L 18.3 9.1 L 24 23.2 Z', relleno: 'esm', alfa: 0.55 },
      { d: 'M 37.4 27.3 L 49.8 26.9 L 64.2 33.5 L 61.6 34.9 Z', relleno: 'esm', alfa: 0.55 },
      { d: 'M 26.0 23.34 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 27.45 23.39 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 28.9 23.44 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 30.35 23.49 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 31.8 23.54 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 33.25 23.59 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 34.7 23.64 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 36.15 23.7 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 37.6 23.75 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 39.05 23.8 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 40.5 23.85 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 41.95 23.9 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 43.4 23.95 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 44.85 24.0 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 46.3 24.05 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 47.75 24.1 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 49.2 24.15 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 50.65 24.2 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 52.1 24.25 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 53.55 24.3 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 55.0 24.35 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 56.45 24.41 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 57.9 24.46 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 59.35 24.51 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 60.8 24.56 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 62.25 24.61 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 63.7 24.66 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 65.15 24.71 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 66.6 24.76 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0 M 68.05 24.81 m -0.28 0 a 0.28 0.4 0 1 0 0.56 0 a 0.28 0.4 0 1 0 -0.56 0', relleno: 'rgba(120,138,158,0.9)' },
      { d: 'M 69.5 22.6 C 71 22 73 22.4 74 23.6 L 70.6 24 Z', relleno: 'rgba(120,138,158,0.9)' },
      { d: 'M 57.9 31.2 L 57.85 31.7 L 57.69 32.18 L 57.44 32.61 L 57.11 32.98 L 56.7 33.28 L 56.24 33.48 L 55.75 33.59 L 55.25 33.59 L 54.76 33.48 L 54.3 33.28 L 53.89 32.98 L 53.56 32.61 L 53.31 32.18 L 53.15 31.7 L 53.1 31.2 L 53.15 30.7 L 53.31 30.22 L 53.56 29.79 L 53.89 29.42 L 54.3 29.12 L 54.76 28.92 L 55.25 28.81 L 55.75 28.81 L 56.24 28.92 L 56.7 29.12 L 57.11 29.42 L 57.44 29.79 L 57.69 30.22 L 57.85 30.7 Z', relleno: 'esm', alfa: 0.75 }, { d: 'M 57.0 31.2 L 56.97 31.51 L 56.87 31.81 L 56.71 32.08 L 56.5 32.31 L 56.25 32.5 L 55.96 32.63 L 55.66 32.69 L 55.34 32.69 L 55.04 32.63 L 54.75 32.5 L 54.5 32.31 L 54.29 32.08 L 54.13 31.81 L 54.03 31.51 L 54.0 31.2 L 54.03 30.89 L 54.13 30.59 L 54.29 30.32 L 54.5 30.09 L 54.75 29.9 L 55.04 29.77 L 55.34 29.71 L 55.66 29.71 L 55.96 29.77 L 56.25 29.9 L 56.5 30.09 L 56.71 30.32 L 56.87 30.59 L 56.97 30.89 Z', trazo: 'rgba(120,138,158,0.9)', ancho: 0.2 },
      { d: 'M 31 21.6 L 31 27.6 M 66 21.8 L 66 27.8', trazo: 'rgba(150,165,182,0.7)', ancho: 0.12 },
      { d: 'M 46 28.6 L 46 32.6 M 57 32.8 L 57 35.6', trazo: 'esm', ancho: 0.35 },
      { d: 'M 46.8 33.2 L 46.74 33.51 L 46.57 33.77 L 46.31 33.94 L 46.0 34.0 L 45.69 33.94 L 45.43 33.77 L 45.26 33.51 L 45.2 33.2 L 45.26 32.89 L 45.43 32.63 L 45.69 32.46 L 46.0 32.4 L 46.31 32.46 L 46.57 32.63 L 46.74 32.89 Z', relleno: 'esm' }, { d: 'M 57.8 36.2 L 57.74 36.51 L 57.57 36.77 L 57.31 36.94 L 57.0 37.0 L 56.69 36.94 L 56.43 36.77 L 56.26 36.51 L 56.2 36.2 L 56.26 35.89 L 56.43 35.63 L 56.69 35.46 L 57.0 35.4 L 57.31 35.46 L 57.57 35.63 L 57.74 35.89 Z', relleno: 'esm' },
      { d: 'M 46.6 36.1 L 52.4 36.1 L 49.4 41 L 43.6 41 Z', relleno: 'b' }, { d: 'M 51.2 38.6 L 51.16 38.95 L 51.05 39.29 L 50.88 39.6 L 50.64 39.86 L 50.35 40.07 L 50.03 40.22 L 49.68 40.29 L 49.32 40.29 L 48.97 40.22 L 48.65 40.07 L 48.36 39.86 L 48.12 39.6 L 47.95 39.29 L 47.84 38.95 L 47.8 38.6 L 47.84 38.25 L 47.95 37.91 L 48.12 37.6 L 48.36 37.34 L 48.65 37.13 L 48.97 36.98 L 49.32 36.91 L 49.68 36.91 L 50.03 36.98 L 50.35 37.13 L 50.64 37.34 L 50.88 37.6 L 51.05 37.91 L 51.16 38.25 Z', trazo: '#7c8fa6', ancho: 0.35 }],
    l: [[39.6, 25.8, 45.2, 'geoB', 'swissport', 'b'],
      [44, 32.6, 42.1, 'serif', 'Otorga'], [46.8, 24.2, 52.6, 'serif', 'el presente reconocimiento a:'],
      [53, 26.3, 50, 'script', 'Socorro Pucheu'], [57.8, 22.6, 51.6, 'caps', 'EMPLEADA DEL AÑO 2014'],
      [61.8, 24.2, 51.6, 'serif', 'Departamento Administrativo'], [64, 32.1, 43.7, 'serif', 'Estación POP'],
      [67.8, 24.6, 54, 'serif', 'Santo Domingo, R. D.   Mayo 2015']]
  },
  'reconocimiento-microfono': {
    // micrófono vintage grabado en dorado: dibujo vectorial (cabeza con lamas, collarín y cuerpo)
    dibujos: [{ d: 'M 55.69 10.29 L 56.79 10.11 L 57.91 10.13 L 59.0 10.34 L 60.04 10.74 L 61.0 11.32 L 61.84 12.05 L 62.54 12.92 L 63.08 13.89 L 63.45 14.95 L 64.95 20.96 L 65.12 22.06 L 65.1 23.18 L 64.89 24.28 L 64.49 25.32 L 63.92 26.27 L 63.18 27.11 L 62.32 27.82 L 61.34 28.36 L 60.29 28.72 L 59.51 28.91 L 58.41 29.09 L 57.29 29.07 L 56.2 28.86 L 55.16 28.46 L 54.2 27.88 L 53.36 27.15 L 52.66 26.28 L 52.12 25.31 L 51.75 24.25 L 50.25 18.24 L 50.08 17.14 L 50.1 16.02 L 50.31 14.92 L 50.71 13.88 L 51.28 12.93 L 52.02 12.09 L 52.88 11.38 L 53.86 10.84 L 54.91 10.48 Z', trazo: 'oro', ancho: 0.55 }, { d: 'M 51.49 13.29 L 60.03 11.16 M 51.71 15.19 L 60.73 12.94 M 51.93 17.1 L 61.44 14.73 M 52.14 19.0 L 62.14 16.51 M 52.36 20.91 L 62.84 18.29 M 53.06 22.69 L 63.06 20.2 M 53.76 24.47 L 63.27 22.1 M 54.47 26.26 L 63.49 24.01 M 55.17 28.04 L 63.71 25.91', trazo: 'oro', ancho: 0.62 },
      { d: 'M 53.4 28.8 C 53 31.5 53.6 33.6 54.8 35 L 57.6 35 C 58.4 33.4 58.6 31.2 58.2 29.6 Z', relleno: 'oro' },
      { d: 'M 53.6 35.4 L 58.6 35.4 L 58.2 38.2 L 54 38.2 Z M 54.4 38.8 L 57.8 38.8 L 57.4 47 L 54.8 47 Z M 54.9 47.8 L 57.3 47.8 L 57.3 72.6 L 54.9 72.6 Z', relleno: 'oro', alfa: 0.92 },
      { d: 'M 55.4 40 L 56.8 40 M 55.4 42.4 L 56.8 42.4 M 55.4 44.8 L 56.8 44.8 M 55.6 52 L 56.6 52 M 55.6 58 L 56.6 58 M 55.6 64 L 56.6 64', trazo: 'rgba(40,30,10,0.6)', ancho: 0.25 }],
    l: [[21.8, 14.9, 38.3, 'bebas', 'FEARLESS', 'b', { esp: 0.25 }], [24.8, 19.1, 33.5, 'script', 'Records', 'b'],
      [26.9, 25.4, 27.4, 'serifB', '&', 'b'], [33.1, 12.3, 40.3, 'sansB', 'RAZOR & TIE', '#e2477f'],
      [38.1, 10.6, 25.6, 'sans', 'Recognize', '#c6ced8'], [44.9, 10.8, 44.3, 'sansB', 'TRACY SIERRA', 'b'],
      [50.6, 10.8, 38.4, 'sans', 'As best vocalist', 'b'], [55.3, 10.8, 21.4, 'sans', 'of the', 'b'],
      [60, 10.8, 34.2, 'sans', '2020 season', 'b'], [67.2, 15.7, 36.7, 'sans', 'February 2020', 'b']]
  },
  'trofeo-ficha-poker': {
    dibujos: [{ d: 'M 39.13 15.78 C 39.41 13.28 41.19 12.12 43.9 12.57 C 45.89 12.87 47.02 12.34 48.07 12.82 C 49.0 13.27 49.33 14.11 48.95 14.67 C 48.29 14.78 47.72 15.05 47.32 15.73 C 46.82 16.9 46.15 17.65 46.08 19.17 L 45.22 18.99 L 45.44 17.37 L 44.14 17.48 L 43.88 18.7 L 43.02 18.52 L 43.07 17.12 C 41.69 16.96 40.96 16.8 40.52 16.45 L 40.21 17.92 L 39.36 17.74 L 39.52 16.37 Z', relleno: '#f2f4f6' }, {d: "M 43.82 24.04 L 44.37 24.17 L 44.91 24.33 L 45.45 24.5 L 45.98 24.69 L 46.51 24.89 L 47.02 25.12 L 47.53 25.36 L 48.03 25.62 L 48.53 25.89 L 49.01 26.18 L 47.1 29.24 L 46.72 29.01 L 46.33 28.79 L 45.94 28.59 L 45.54 28.4 L 45.13 28.22 L 44.71 28.06 L 44.3 27.91 L 43.87 27.77 L 43.45 27.65 L 43.01 27.54 Z", relleno: "#e5ad3c"}, {d: "M 44.38 24.8 L 44.77 24.91 L 45.15 25.03 L 45.53 25.16 L 45.9 25.3 L 46.28 25.45 L 46.64 25.61 L 47.01 25.77 L 47.37 25.95 L 47.72 26.13 L 48.08 26.33 L 46.99 28.24 L 46.69 28.07 L 46.38 27.91 L 46.07 27.76 L 45.75 27.62 L 45.43 27.48 L 45.11 27.35 L 44.79 27.23 L 44.46 27.12 L 44.13 27.01 L 43.79 26.92 Z", relleno: "#f7d47a"}, {d: "M 54.42 31.59 L 54.71 32.07 L 54.98 32.57 L 55.24 33.07 L 55.48 33.58 L 55.71 34.09 L 55.91 34.62 L 56.1 35.15 L 56.27 35.69 L 56.43 36.23 L 56.56 36.78 L 53.06 37.59 L 52.95 37.15 L 52.83 36.73 L 52.69 36.3 L 52.54 35.89 L 52.38 35.47 L 52.2 35.06 L 52.01 34.66 L 51.81 34.27 L 51.59 33.88 L 51.36 33.5 Z", relleno: "#e5ad3c"}, {d: "M 54.27 32.52 L 54.47 32.88 L 54.65 33.23 L 54.83 33.59 L 54.99 33.96 L 55.15 34.32 L 55.3 34.7 L 55.44 35.07 L 55.57 35.45 L 55.69 35.83 L 55.8 36.22 L 53.68 36.81 L 53.59 36.47 L 53.48 36.14 L 53.37 35.81 L 53.25 35.49 L 53.12 35.17 L 52.98 34.85 L 52.84 34.53 L 52.69 34.22 L 52.53 33.91 L 52.36 33.61 Z", relleno: "#f7d47a"}, {d: "M 56.56 44.42 L 56.43 44.97 L 56.27 45.51 L 56.1 46.05 L 55.91 46.58 L 55.71 47.11 L 55.48 47.62 L 55.24 48.13 L 54.98 48.63 L 54.71 49.13 L 54.42 49.61 L 51.36 47.7 L 51.59 47.32 L 51.81 46.93 L 52.01 46.54 L 52.2 46.14 L 52.38 45.73 L 52.54 45.31 L 52.69 44.9 L 52.83 44.47 L 52.95 44.05 L 53.06 43.61 Z", relleno: "#e5ad3c"}, {d: "M 55.8 44.98 L 55.69 45.37 L 55.57 45.75 L 55.44 46.13 L 55.3 46.5 L 55.15 46.88 L 54.99 47.24 L 54.83 47.61 L 54.65 47.97 L 54.47 48.32 L 54.27 48.68 L 52.36 47.59 L 52.53 47.29 L 52.69 46.98 L 52.84 46.67 L 52.98 46.35 L 53.12 46.03 L 53.25 45.71 L 53.37 45.39 L 53.48 45.06 L 53.59 44.73 L 53.68 44.39 Z", relleno: "#f7d47a"}, {d: "M 49.01 55.02 L 48.53 55.31 L 48.03 55.58 L 47.53 55.84 L 47.02 56.08 L 46.51 56.31 L 45.98 56.51 L 45.45 56.7 L 44.91 56.87 L 44.37 57.03 L 43.82 57.16 L 43.01 53.66 L 43.45 53.55 L 43.87 53.43 L 44.3 53.29 L 44.71 53.14 L 45.13 52.98 L 45.54 52.8 L 45.94 52.61 L 46.33 52.41 L 46.72 52.19 L 47.1 51.96 Z", relleno: "#e5ad3c"}, {d: "M 48.08 54.87 L 47.72 55.07 L 47.37 55.25 L 47.01 55.43 L 46.64 55.59 L 46.28 55.75 L 45.9 55.9 L 45.53 56.04 L 45.15 56.17 L 44.77 56.29 L 44.38 56.4 L 43.79 54.28 L 44.13 54.19 L 44.46 54.08 L 44.79 53.97 L 45.11 53.85 L 45.43 53.72 L 45.75 53.58 L 46.07 53.44 L 46.38 53.29 L 46.69 53.13 L 46.99 52.96 Z", relleno: "#f7d47a"}, {d: "M 36.18 57.16 L 35.63 57.03 L 35.09 56.87 L 34.55 56.7 L 34.02 56.51 L 33.49 56.31 L 32.98 56.08 L 32.47 55.84 L 31.97 55.58 L 31.47 55.31 L 30.99 55.02 L 32.9 51.96 L 33.28 52.19 L 33.67 52.41 L 34.06 52.61 L 34.46 52.8 L 34.87 52.98 L 35.29 53.14 L 35.7 53.29 L 36.13 53.43 L 36.55 53.55 L 36.99 53.66 Z", relleno: "#e5ad3c"}, {d: "M 35.62 56.4 L 35.23 56.29 L 34.85 56.17 L 34.47 56.04 L 34.1 55.9 L 33.72 55.75 L 33.36 55.59 L 32.99 55.43 L 32.63 55.25 L 32.28 55.07 L 31.92 54.87 L 33.01 52.96 L 33.31 53.13 L 33.62 53.29 L 33.93 53.44 L 34.25 53.58 L 34.57 53.72 L 34.89 53.85 L 35.21 53.97 L 35.54 54.08 L 35.87 54.19 L 36.21 54.28 Z", relleno: "#f7d47a"}, {d: "M 25.58 49.61 L 25.29 49.13 L 25.02 48.63 L 24.76 48.13 L 24.52 47.62 L 24.29 47.11 L 24.09 46.58 L 23.9 46.05 L 23.73 45.51 L 23.57 44.97 L 23.44 44.42 L 26.94 43.61 L 27.05 44.05 L 27.17 44.47 L 27.31 44.9 L 27.46 45.31 L 27.62 45.73 L 27.8 46.14 L 27.99 46.54 L 28.19 46.93 L 28.41 47.32 L 28.64 47.7 Z", relleno: "#e5ad3c"}, {d: "M 25.73 48.68 L 25.53 48.32 L 25.35 47.97 L 25.17 47.61 L 25.01 47.24 L 24.85 46.88 L 24.7 46.5 L 24.56 46.13 L 24.43 45.75 L 24.31 45.37 L 24.2 44.98 L 26.32 44.39 L 26.41 44.73 L 26.52 45.06 L 26.63 45.39 L 26.75 45.71 L 26.88 46.03 L 27.02 46.35 L 27.16 46.67 L 27.31 46.98 L 27.47 47.29 L 27.64 47.59 Z", relleno: "#f7d47a"}, {d: "M 23.44 36.78 L 23.57 36.23 L 23.73 35.69 L 23.9 35.15 L 24.09 34.62 L 24.29 34.09 L 24.52 33.58 L 24.76 33.07 L 25.02 32.57 L 25.29 32.07 L 25.58 31.59 L 28.64 33.5 L 28.41 33.88 L 28.19 34.27 L 27.99 34.66 L 27.8 35.06 L 27.62 35.47 L 27.46 35.89 L 27.31 36.3 L 27.17 36.73 L 27.05 37.15 L 26.94 37.59 Z", relleno: "#e5ad3c"}, {d: "M 24.2 36.22 L 24.31 35.83 L 24.43 35.45 L 24.56 35.07 L 24.7 34.7 L 24.85 34.32 L 25.01 33.96 L 25.17 33.59 L 25.35 33.23 L 25.53 32.88 L 25.73 32.52 L 27.64 33.61 L 27.47 33.91 L 27.31 34.22 L 27.16 34.53 L 27.02 34.85 L 26.88 35.17 L 26.75 35.49 L 26.63 35.81 L 26.52 36.14 L 26.41 36.47 L 26.32 36.81 Z", relleno: "#f7d47a"}, {d: "M 30.99 26.18 L 31.47 25.89 L 31.97 25.62 L 32.47 25.36 L 32.98 25.12 L 33.49 24.89 L 34.02 24.69 L 34.55 24.5 L 35.09 24.33 L 35.63 24.17 L 36.18 24.04 L 36.99 27.54 L 36.55 27.65 L 36.13 27.77 L 35.7 27.91 L 35.29 28.06 L 34.87 28.22 L 34.46 28.4 L 34.06 28.59 L 33.67 28.79 L 33.28 29.01 L 32.9 29.24 Z", relleno: "#e5ad3c"}, {d: "M 31.92 26.33 L 32.28 26.13 L 32.63 25.95 L 32.99 25.77 L 33.36 25.61 L 33.72 25.45 L 34.1 25.3 L 34.47 25.16 L 34.85 25.03 L 35.23 24.91 L 35.62 24.8 L 36.21 26.92 L 35.87 27.01 L 35.54 27.12 L 35.21 27.23 L 34.89 27.35 L 34.57 27.48 L 34.25 27.62 L 33.93 27.76 L 33.62 27.91 L 33.31 28.07 L 33.01 28.24 Z", relleno: "#f7d47a"}, {d: "M 39.31 28.32 L 39.66 28.3 L 40.0 28.3 L 40.34 28.3 L 40.69 28.32 L 40.65 28.92 L 40.33 28.9 L 40.0 28.9 L 39.67 28.9 L 39.35 28.92 Z", relleno: "#d39a34"}, {d: "M 42.52 28.56 L 42.85 28.63 L 43.18 28.72 L 43.51 28.81 L 43.84 28.92 L 43.65 29.49 L 43.34 29.39 L 43.03 29.3 L 42.71 29.22 L 42.39 29.15 Z", relleno: "#d39a34"}, {d: "M 45.55 29.62 L 45.85 29.78 L 46.15 29.95 L 46.45 30.12 L 46.74 30.31 L 46.41 30.81 L 46.13 30.63 L 45.85 30.47 L 45.56 30.31 L 45.28 30.16 Z", relleno: "#d39a34"}, {d: "M 48.2 31.43 L 48.45 31.66 L 48.7 31.9 L 48.94 32.15 L 49.17 32.4 L 48.72 32.8 L 48.5 32.56 L 48.27 32.33 L 48.04 32.1 L 47.8 31.88 Z", relleno: "#d39a34"}, {d: "M 50.29 33.86 L 50.48 34.15 L 50.65 34.45 L 50.82 34.75 L 50.98 35.05 L 50.44 35.32 L 50.29 35.04 L 50.13 34.75 L 49.97 34.47 L 49.79 34.19 Z", relleno: "#d39a34"}, {d: "M 51.68 36.76 L 51.79 37.09 L 51.88 37.42 L 51.97 37.75 L 52.04 38.08 L 51.45 38.21 L 51.38 37.89 L 51.3 37.57 L 51.21 37.26 L 51.11 36.95 Z", relleno: "#d39a34"}, {d: "M 52.28 39.91 L 52.3 40.26 L 52.3 40.6 L 52.3 40.94 L 52.28 41.29 L 51.68 41.25 L 51.7 40.93 L 51.7 40.6 L 51.7 40.27 L 51.68 39.95 Z", relleno: "#d39a34"}, {d: "M 52.04 43.12 L 51.97 43.45 L 51.88 43.78 L 51.79 44.11 L 51.68 44.44 L 51.11 44.25 L 51.21 43.94 L 51.3 43.63 L 51.38 43.31 L 51.45 42.99 Z", relleno: "#d39a34"}, {d: "M 50.98 46.15 L 50.82 46.45 L 50.65 46.75 L 50.48 47.05 L 50.29 47.34 L 49.79 47.01 L 49.97 46.73 L 50.13 46.45 L 50.29 46.16 L 50.44 45.88 Z", relleno: "#d39a34"}, {d: "M 49.17 48.8 L 48.94 49.05 L 48.7 49.3 L 48.45 49.54 L 48.2 49.77 L 47.8 49.32 L 48.04 49.1 L 48.27 48.87 L 48.5 48.64 L 48.72 48.4 Z", relleno: "#d39a34"}, {d: "M 46.74 50.89 L 46.45 51.08 L 46.15 51.25 L 45.85 51.42 L 45.55 51.58 L 45.28 51.04 L 45.56 50.89 L 45.85 50.73 L 46.13 50.57 L 46.41 50.39 Z", relleno: "#d39a34"}, {d: "M 43.84 52.28 L 43.51 52.39 L 43.18 52.48 L 42.85 52.57 L 42.52 52.64 L 42.39 52.05 L 42.71 51.98 L 43.03 51.9 L 43.34 51.81 L 43.65 51.71 Z", relleno: "#d39a34"}, {d: "M 40.69 52.88 L 40.34 52.9 L 40.0 52.9 L 39.66 52.9 L 39.31 52.88 L 39.35 52.28 L 39.67 52.3 L 40.0 52.3 L 40.33 52.3 L 40.65 52.28 Z", relleno: "#d39a34"}, {d: "M 37.48 52.64 L 37.15 52.57 L 36.82 52.48 L 36.49 52.39 L 36.16 52.28 L 36.35 51.71 L 36.66 51.81 L 36.97 51.9 L 37.29 51.98 L 37.61 52.05 Z", relleno: "#d39a34"}, {d: "M 34.45 51.58 L 34.15 51.42 L 33.85 51.25 L 33.55 51.08 L 33.26 50.89 L 33.59 50.39 L 33.87 50.57 L 34.15 50.73 L 34.44 50.89 L 34.72 51.04 Z", relleno: "#d39a34"}, {d: "M 31.8 49.77 L 31.55 49.54 L 31.3 49.3 L 31.06 49.05 L 30.83 48.8 L 31.28 48.4 L 31.5 48.64 L 31.73 48.87 L 31.96 49.1 L 32.2 49.32 Z", relleno: "#d39a34"}, {d: "M 29.71 47.34 L 29.52 47.05 L 29.35 46.75 L 29.18 46.45 L 29.02 46.15 L 29.56 45.88 L 29.71 46.16 L 29.87 46.45 L 30.03 46.73 L 30.21 47.01 Z", relleno: "#d39a34"}, {d: "M 28.32 44.44 L 28.21 44.11 L 28.12 43.78 L 28.03 43.45 L 27.96 43.12 L 28.55 42.99 L 28.62 43.31 L 28.7 43.63 L 28.79 43.94 L 28.89 44.25 Z", relleno: "#d39a34"}, {d: "M 27.72 41.29 L 27.7 40.94 L 27.7 40.6 L 27.7 40.26 L 27.72 39.91 L 28.32 39.95 L 28.3 40.27 L 28.3 40.6 L 28.3 40.93 L 28.32 41.25 Z", relleno: "#d39a34"}, {d: "M 27.96 38.08 L 28.03 37.75 L 28.12 37.42 L 28.21 37.09 L 28.32 36.76 L 28.89 36.95 L 28.79 37.26 L 28.7 37.57 L 28.62 37.89 L 28.55 38.21 Z", relleno: "#d39a34"}, {d: "M 29.02 35.05 L 29.18 34.75 L 29.35 34.45 L 29.52 34.15 L 29.71 33.86 L 30.21 34.19 L 30.03 34.47 L 29.87 34.75 L 29.71 35.04 L 29.56 35.32 Z", relleno: "#d39a34"}, {d: "M 30.83 32.4 L 31.06 32.15 L 31.3 31.9 L 31.55 31.66 L 31.8 31.43 L 32.2 31.88 L 31.96 32.1 L 31.73 32.33 L 31.5 32.56 L 31.28 32.8 Z", relleno: "#d39a34"}, {d: "M 33.26 30.31 L 33.55 30.12 L 33.85 29.95 L 34.15 29.78 L 34.45 29.62 L 34.72 30.16 L 34.44 30.31 L 34.15 30.47 L 33.87 30.63 L 33.59 30.81 Z", relleno: "#d39a34"}, {d: "M 36.16 28.92 L 36.49 28.81 L 36.82 28.72 L 37.15 28.63 L 37.48 28.56 L 37.61 29.15 L 37.29 29.22 L 36.97 29.3 L 36.66 29.39 L 36.35 29.49 Z", relleno: "#d39a34"}, {d: "M 51.2 40.6 L 51.14 41.77 L 50.96 42.93 L 50.65 44.06 L 50.23 45.16 L 49.7 46.2 L 49.06 47.18 L 48.32 48.09 L 47.49 48.92 L 46.58 49.66 L 45.6 50.3 L 44.56 50.83 L 43.46 51.25 L 42.33 51.56 L 41.17 51.74 L 40.0 51.8 L 38.83 51.74 L 37.67 51.56 L 36.54 51.25 L 35.44 50.83 L 34.4 50.3 L 33.42 49.66 L 32.51 48.92 L 31.68 48.09 L 30.94 47.18 L 30.3 46.2 L 29.77 45.16 L 29.35 44.06 L 29.04 42.93 L 28.86 41.77 L 28.8 40.6 L 28.86 39.43 L 29.04 38.27 L 29.35 37.14 L 29.77 36.04 L 30.3 35.0 L 30.94 34.02 L 31.68 33.11 L 32.51 32.28 L 33.42 31.54 L 34.4 30.9 L 35.44 30.37 L 36.54 29.95 L 37.67 29.64 L 38.83 29.46 L 40.0 29.4 L 41.17 29.46 L 42.33 29.64 L 43.46 29.95 L 44.56 30.37 L 45.6 30.9 L 46.58 31.54 L 47.49 32.28 L 48.32 33.11 L 49.06 34.02 L 49.7 35.0 L 50.23 36.04 L 50.65 37.14 L 50.96 38.27 L 51.14 39.43 Z", trazo: "#3a3f4a", ancho: 0.25}, {d: "M 37.6 32.8 L 42.4 38.2 M 42.4 32.8 L 37.6 38.2", trazo: "b", ancho: 0.55}, {d: "M 40 34.4 L 41 35.5 L 40 36.6 L 39 35.5 Z", relleno: "b"}, {d: "M 35.2 47.4 L 37 47.1 L 37.3 49.4 L 35.5 49.7 Z", relleno: "b"}, {d: "M 33 56.5 L 47 56.5 L 44.9 60 L 45.2 63.5 L 47.7 68 L 48.3 74.5 L 31.7 74.5 L 32.3 68 L 34.8 63.5 L 35.1 60 Z", relleno: "esm", alfa: 0.55}],
    marcas: [{ x: 40, y: 42.4, alto: 2.3, estilo: 'sansB', texto: 'CARIBBEAN', color: 'b' }, { x: 40, y: 44.9, alto: 2.3, estilo: 'sansB', texto: 'POKER', color: 'b' },
      { x: 40, y: 46.4, alto: 0.75, estilo: 'sans', texto: 'EXPERIENCE', color: 'b', esp: 0.2 }, { x: 34.4, y: 49.2, alto: 1, estilo: 'sansB', texto: 'by', color: 'b' },
      { x: 42.6, y: 49.4, alto: 2, estilo: 'sansB', texto: 'CLSOP', color: 'b' },
      { x: 30.3, y: 7.6, alto: 2.4, estilo: 'serifB', texto: 'A', color: '#16171b', rot: -0.21 }, { x: 30.4, y: 10.4, alto: 2.2, estilo: 'sans', texto: '♣', color: '#16171b', rot: -0.21 },
      { x: 33.4, y: 6.1, alto: 2.4, estilo: 'serifB', texto: 'A', color: '#1d4fbf', rot: -0.09 }, { x: 33.5, y: 8.9, alto: 2.2, estilo: 'sans', texto: '♠', color: '#1d4fbf', rot: -0.09 }]
  },
  'trofeo-bandera-meta': {
    dibujos: [{ d: 'M 8.6 8.75 L 73.2 16.67 L 73.2 43.68 L 30.4 52.98 Z', relleno: 'rgba(232,236,241,0.78)' }, { d: 'M 8.6 8.75 L 13.98 9.77 L 16.84 15.92 L 11.71 15.07 Z M 14.83 21.39 L 19.69 22.07 L 22.55 28.22 L 17.94 27.71 Z M 21.06 34.03 L 25.4 34.36 L 28.26 40.51 L 24.17 40.35 Z M 27.29 46.67 L 31.11 46.66 L 33.97 52.81 L 30.4 52.98 Z M 16.84 15.92 L 21.96 16.5 L 24.56 22.46 L 19.69 22.07 Z M 22.55 28.22 L 27.15 28.41 L 29.75 34.37 L 25.4 34.36 Z M 28.26 40.51 L 32.34 40.32 L 34.94 46.28 L 31.11 46.66 Z M 19.37 10.55 L 24.75 11.04 L 27.09 16.77 L 21.96 16.5 Z M 24.56 22.46 L 29.42 22.51 L 31.76 28.24 L 27.15 28.41 Z M 29.75 34.37 L 34.09 33.97 L 36.43 39.71 L 32.34 40.32 Z M 34.94 46.28 L 38.76 45.44 L 41.1 51.17 L 37.53 52.23 Z M 27.09 16.77 L 32.21 16.77 L 34.29 22.26 L 29.42 22.51 Z M 31.76 28.24 L 36.36 27.75 L 38.44 33.24 L 34.09 33.97 Z M 36.43 39.71 L 40.51 38.73 L 42.59 44.21 L 38.76 45.44 Z M 30.13 11.28 L 35.52 11.4 L 37.33 16.63 L 32.21 16.77 Z M 34.29 22.26 L 39.15 21.87 L 40.97 27.1 L 36.36 27.75 Z M 38.44 33.24 L 42.78 32.33 L 44.6 37.56 L 40.51 38.73 Z M 42.59 44.21 L 46.42 42.79 L 48.23 48.03 L 44.67 49.7 Z M 37.33 16.63 L 42.46 16.54 L 44.01 21.52 L 39.15 21.87 Z M 40.97 27.1 L 45.57 26.5 L 47.13 31.48 L 42.78 32.33 Z M 44.6 37.56 L 48.69 36.46 L 50.24 41.44 L 46.42 42.79 Z M 40.9 11.56 L 46.28 11.91 L 47.58 16.66 L 42.46 16.54 Z M 44.01 21.52 L 48.88 21.4 L 50.18 26.15 L 45.57 26.5 Z M 47.13 31.48 L 51.47 30.89 L 52.77 35.64 L 48.69 36.46 Z M 50.24 41.44 L 54.07 40.38 L 55.37 45.13 L 51.8 46.42 Z M 47.58 16.66 L 52.7 17.08 L 53.74 21.61 L 48.88 21.4 Z M 50.18 26.15 L 54.78 26.15 L 55.82 30.69 L 51.47 30.89 Z M 52.77 35.64 L 56.86 35.22 L 57.9 39.76 L 54.07 40.38 Z M 51.67 12.54 L 57.05 13.45 L 57.83 17.8 L 52.7 17.08 Z M 53.74 21.61 L 58.61 22.16 L 59.39 26.51 L 54.78 26.15 Z M 55.82 30.69 L 60.16 30.87 L 60.94 35.22 L 56.86 35.22 Z M 57.9 39.76 L 61.72 39.58 L 62.5 43.93 L 58.93 44.3 Z M 57.83 17.8 L 62.95 18.73 L 63.47 22.92 L 58.61 22.16 Z M 59.39 26.51 L 63.99 27.11 L 64.51 31.31 L 60.16 30.87 Z M 60.94 35.22 L 65.03 35.5 L 65.55 39.69 L 61.72 39.58 Z M 62.43 14.54 L 67.82 15.67 L 68.08 19.7 L 62.95 18.73 Z M 63.47 22.92 L 68.34 23.73 L 68.6 27.76 L 63.99 27.11 Z M 64.51 31.31 L 68.85 31.79 L 69.11 35.83 L 65.03 35.5 Z M 65.55 39.69 L 69.37 39.86 L 69.63 43.89 L 66.07 43.88 Z M 68.08 19.7 L 73.2 20.53 L 73.2 24.39 L 68.34 23.73 Z M 68.6 27.76 L 73.2 28.25 L 73.2 32.11 L 68.85 31.79 Z M 69.11 35.83 L 73.2 35.97 L 73.2 39.83 L 69.37 39.86 Z', relleno: '#101114' }]
  },
  'mapa-rd': {
    color: 'q',
    dibujos: [{ d: 'M 24.9 12 L 32.2 12 L 32.2 19.5 L 24.9 19.5 Z', trazo: 'q', ancho: 0.22 },
      { d: 'M 26.6 19 L 28 13.6 L 29.4 19 M 27.2 16.4 L 28.8 16.4 M 26.9 17.8 L 29.1 17.8 M 27.4 15 L 28.6 15 M 25.4 13.4 L 31.6 14.8 M 25.4 14.2 L 31.6 15.6', trazo: 'q', ancho: 0.16 },
      { d: 'M 30.6 13.6 L 29.9 15.4 L 30.7 15.3 L 30 17.2 L 31.4 14.8 L 30.6 14.9 Z', relleno: 'q' }],
    l: [[19, 29.3, 31.9, 'sansB', 'ETED'], [22.9, 14.5, 46.5, 'script', 'José Felino Ramírez Santalis'],
      [25.1, 14.2, 46.2, 'sans', 'Por entregado, dispuesto, colaborador, responsable, fiel defensor del'],
      [26.3, 12.1, 48.3, 'sans', 'cumplimiento de las normas, reglas y procedimientos de seguridad; empeñado'],
      [27.5, 11.9, 49.1, 'sans', 'siempre en la búsqueda de la solución del problema comprometiendo, por igual,'],
      [28.7, 10.8, 49.9, 'sans', 'al grupo, quien junto a ti y la MICAFIL alarga la vida y da eficiencia al transformador.'],
      [30.3, 19.4, 39.7, 'sansBI', '“Eres garante del Sistema Eléctrico”'], [31.9, 26.9, 33, 'serifBI', '¡Felicidades!'],
      [33.3, 18.6, 41.3, 'sans', 'Empresa de Transmisión Eléctrica Dominicana'],
      [34.7, 17.6, 29.6, 'sans', 'Santo Domingo, D. N., Rep. Dom.'], [34.5, 39, 42.1, 'sans', 'Julio 2011']]
  },
  'reconocimiento-saturno-doble': {
    // letras de la foto: sans geométrica, serif tipo Bookman, nombre en script grueso
    l: [[29.3, 31.4, 50.9, 'geo', 'Depto. Cuadre de Pasivos'], [31.8, 37.7, 45.9, 'libro', 'Reconoce a:'], [35, 31.2, 50.4, 'scriptB', 'Ariel Vásquez Guzmán'],
      [37.6, 29.2, 52.8, 'libroB', 'Por su liderazgo excepcional, su compromiso'], [39, 29.7, 52.3, 'libroB', 'inquebrantable y su capacidad de guiar con'],
      [40.4, 29.3, 53, 'libroB', 'claridad, empatía y visión. Su ejemplo inspira,'], [41.7, 30.9, 51.4, 'libroB', 'motiva y eleva la excelencia del equipo'],
      [43.1, 30.8, 51.9, 'libroB', 'cada día, dejando una huella profunda en'], [44.5, 30.4, 51.9, 'libroB', 'nuestro crecimiento profesional y humano.'],
      [46, 33.6, 50.2, 'libroI', '“Un líder es aquel que conoce el camino,'], [47.1, 33.6, 50, 'libroI', 'recorre el camino y muestra el camino.”'],
      [48.1, 38.6, 45.6, 'libroI', '— John C. Maxwell'], [49.1, 38.2, 45.6, 'libro', 'Santo Domingo, R. D.'], [50.1, 39.7, 44.1, 'libro', 'Marzo 2026']]
  },
  'reconocimiento-fenix-ole': {
    color: 'n',
    dibujos: [{ d: 'M 39.2 21.9 L 40.3 20.7 L 41.8 20.3 L 41.2 21.5 L 40.1 22.2 Z', relleno: '#58b947' }],
    l: [[26.4, 31.9, 40.9, 'redonda', 'Ole', '#e8613f'], [27.9, 32.4, 40.5, 'sansBI', 'EL ROMPE PRECIOS!', '#e03a2f'],
      [30.7, 32.8, 38.9, 'sans', 'Reconoce al:'], [34.1, 29.3, 42.1, 'script', 'Sr. Manuel Abreu', 'b'],
      [37.8, 30.4, 40.4, 'sansBI', 'Por su entrega, dedicación y'], [38.8, 30.2, 40.5, 'sansBI', 'fidelidad durante sus 20 años'],
      [39.9, 30.8, 39.9, 'sansBI', 'que estuvo laborando con'], [41, 30.3, 40.7, 'sansBI', 'nosotros, entregando lo mejor'],
      [42, 30.6, 40.1, 'sansBI', 'de sí y demostrando ser un'], [43.1, 30.4, 40.5, 'sansBI', 'hombre de hermosos valores'],
      [44.2, 31.6, 39.5, 'sansBI', 'como son el respeto y'], [45.3, 33.2, 37.9, 'sansBI', 'la honestidad.'],
      [46.6, 33, 37.7, 'sansBI', 'Siendo un gran'], [47.6, 31.6, 38.8, 'sansBI', 'honor el haberlo tenido'],
      [48.6, 31.4, 38.8, 'sansBI', 'con nosotros predicando'], [49.6, 33.4, 38.1, 'sansBI', 'con el ejemplo.'],
      [51.7, 33.4, 39.3, 'serifI', 'Santo Domingo, R. D.'], [52.7, 33.2, 38.9, 'serifI', '12 de julio de 2019']],
    orn: [36.1, 31, 40.5]
  }
};
