import { park } from './park.js'
import { hazards } from './hazards.js'
import { arcade } from './arcade.js'
export const extras = { ...park, ...hazards, ...arcade }
