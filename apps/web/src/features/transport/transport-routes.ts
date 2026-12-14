import { northTransportRoutes } from "./transport-routes-north"
import { westTransportRoutes } from "./transport-routes-west"
import type { TransportRoute } from "./transport-types"

export {
  transportShifts,
  transportShiftShortLabels,
  type TransportRoute,
  type TransportStop,
} from "./transport-types"

export const transportRoutes: readonly TransportRoute[] = [
  ...northTransportRoutes,
  ...westTransportRoutes,
]
