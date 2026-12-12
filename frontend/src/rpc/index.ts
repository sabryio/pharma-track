/**
 * Public RPC entry point.
 *
 *   import { client } from "./rpc";
 *
 *   const config = await client.screen_config();
 *
 *   const stream = await client.watch_sale(undefined, { signal });
 *   for await (const sale of stream) { ... }
 *
 * The transport is the oRPC bridge vendored from sabryio/orpc-pywebview: the
 * same PywebviewLink, the same protocol constants, the same state channel.
 */

import { createORPCClient } from "@orpc/client";
import type { RouterContractClient } from "@orpc/contract";

import { contract } from "./contract";
import { PywebviewLink } from "./link";

export { contract } from "./contract";
export type * from "./contract";
export { PywebviewLink } from "./link";
export type { LinkOptions } from "./link";
export {
  BridgeAbortError,
  BridgeMethodError,
  BridgeNotReadyError,
  BridgeProtocolError,
  BridgeTimeoutError,
} from "./pywebview-core";

// The link options are written out with their documented defaults (see
// DEFAULT_LINK_OPTIONS in ./pywebview-core) so the wiring is visible here.
// callTimeoutMs stays 0 (no timeout): a procedure answers from the same
// process, and a slow disk write must not be reported as a dead bridge.
export const client: RouterContractClient<typeof contract> = createORPCClient(
  new PywebviewLink({
    readyMethod: "sub_ready",
    cancelMethod: "sub_cancel",
    frameStateKey: "orpc_frame",
    subKey: "$orpc",
    subValue: "subscription",
    callTimeoutMs: 0,
    streamReadyTimeoutMs: 15_000,
    maxBufferedFrames: 1024,
    retry: { attempts: 2, delayMs: 100 },
  }),
);
