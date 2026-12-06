import { localClient } from './client.js'
import { insightStateSchema, notificationStateSchema } from '../domain/schemas/state.js'

export const notifications = localClient('notifications', notificationStateSchema)
export const insights = localClient('insights', insightStateSchema)
