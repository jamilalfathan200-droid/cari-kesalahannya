import { AsyncLocalStorage } from 'node:async_hooks'

// How long each AI call of one request took. The handler sends it along so the
// owner can see on the phone where the waiting time goes; it holds no content.
export const aiTrace = new AsyncLocalStorage<string[]>()
