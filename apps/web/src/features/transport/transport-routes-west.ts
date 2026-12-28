import { stop, type TransportRoute } from "./transport-types"

export const westTransportRoutes: readonly TransportRoute[] = [
  {
    id: "r4",
    code: "R4",
    name: "Santa Rosa",
    stops: [
      stop("Santa Rosa", "En el puente de la Cruz", "04:55", "12:55", "20:55"),
      stop(
        "Santa Rosa",
        "En el puente de las Rosas",
        "04:57",
        "12:57",
        "20:57"
      ),
      stop(
        "Santa Rosa",
        "C. Independencia, parada de camiones Primaria Emiliano Zapata",
        "05:02",
        "13:02",
        "21:02"
      ),
      stop("Montenegro", "Lonchería Lili", "05:07", "13:07", "21:07"),
      stop(
        "Hacienda Santa Rosa",
        "Farmacia Guadalajara",
        "05:12",
        "13:12",
        "21:12"
      ),
      stop(
        "Hacienda Santa Rosa",
        "Frente al Water House",
        "05:15",
        "13:15",
        "21:15"
      ),
      stop(
        "Fraccionamiento Montenegro",
        "Parada de camiones Huizache",
        "05:22",
        "13:22",
        "21:22"
      ),
      stop(
        "Fraccionamiento Montenegro",
        "Parada en la calle Yuca y Blvd. Montenegro",
        "05:23",
        "13:23",
        "21:23"
      ),
      stop(
        "Puerto Aguirre",
        "Parada en la tortillería",
        "05:33",
        "13:33",
        "21:33"
      ),
      stop(
        "Puerto Aguirre",
        "Parada en el mezquite",
        "05:35",
        "13:35",
        "21:35"
      ),
      stop("ViñoPlastic", "Planta", "05:50", "13:50", "21:50"),
    ],
  },
  {
    id: "r5",
    code: "R5",
    name: "Av. de la Luz",
    stops: [
      stop(
        "Av. de la Luz",
        "Esq. Matlazincas, en la Farmacia Guadalajara",
        "04:48",
        "12:48",
        "20:48"
      ),
      stop(
        "Prol. Bernardo Quintana",
        "Parada de camiones, frente al taller de motos Crys Rider",
        "04:50",
        "12:50",
        "20:50"
      ),
      stop(
        "Prol. Bernardo Quintana",
        "Parada en la esquina del camino a San Pedro Mártir",
        "04:53",
        "12:53",
        "20:53"
      ),
      stop("Plaza del Sol", "En el KFC", "04:58", "12:58", "20:58"),
      stop(
        "Obrera",
        "Parada de camiones, en el Oxxo de la calle Coahuila",
        "05:05",
        "13:05",
        "21:05"
      ),
      stop(
        "5 de Febrero",
        "Parada en el puente peatonal de Tremec",
        "05:15",
        "13:15",
        "21:15"
      ),
      stop("Salitre", "Frente al jardín", "05:25", "13:25", "21:25"),
      stop("Santa Catarina", "Parada de camiones", "05:40", "13:40", "21:40"),
      stop("San Isidro", "Parada de camiones", "05:43", "13:43", "21:43"),
      stop("Corea", "Parada de camiones", "05:45", "13:45", "21:45"),
      stop("ViñoPlastic", "Planta", "05:50", "13:50", "21:50"),
    ],
  },
  {
    id: "r6",
    code: "R6",
    name: "Paseo Querétaro",
    stops: [
      stop("Peñaflor", "Bodega Aurrera Peñaflor", "04:35", "12:35", "20:35"),
      stop(
        "Av. de la Luz",
        "Parada de camiones esq. Mayas",
        "04:45",
        "12:45",
        "20:45"
      ),
      stop(
        "Av. de la Luz",
        "Parada de camiones, frente a Bodega Aurrera",
        "04:48",
        "12:48",
        "20:48"
      ),
      stop(
        "Paseo Querétaro",
        "Paseo Querétaro esq. Pirineos",
        "04:58",
        "12:58",
        "20:58"
      ),
      stop(
        "Paseo Querétaro",
        "Parada de camiones, frente al Inspire Gym",
        "05:00",
        "13:00",
        "21:00"
      ),
      stop(
        "Paseo Querétaro",
        "Paseo Querétaro esq. Plan de San Luis",
        "05:04",
        "13:04",
        "21:04"
      ),
      stop(
        "Paseo Querétaro",
        "Parada de camiones en el Asturiano Av. San Daniel",
        "05:07",
        "13:07",
        "21:07"
      ),
      stop(
        "Paseo Querétaro",
        "Parada en la panadería Lecaroz",
        "05:10",
        "13:10",
        "21:10"
      ),
      stop(
        "Paseo Querétaro",
        "Parada en el Oxxo de Puertas de San Miguel",
        "05:13",
        "13:13",
        "21:13"
      ),
      stop(
        "Paseo Querétaro",
        "Parada en Oxxo de Juncos",
        "05:15",
        "13:15",
        "21:15"
      ),
      stop(
        "Mompaní",
        "Parada en el tope, frente a la ferretería Josué",
        "05:20",
        "13:20",
        "21:20"
      ),
      stop("ViñoPlastic", "Planta", "05:50", "13:50", "21:50"),
    ],
  },
]
