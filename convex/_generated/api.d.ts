/* eslint-disable */
/**
 * Generated `api` utility.
 *
 * THIS CODE IS AUTOMATICALLY GENERATED.
 *
 * To regenerate, run `npx convex dev`.
 * @module
 */

import type * as analytics from "../analytics.js";
import type * as auth from "../auth.js";
import type * as debug from "../debug.js";
import type * as events from "../events.js";
import type * as movies from "../movies.js";
import type * as orders from "../orders.js";
import type * as performers from "../performers.js";
import type * as seats from "../seats.js";
import type * as tickets from "../tickets.js";
import type * as users from "../users.js";
import type * as venues from "../venues.js";
import type * as waitingList from "../waitingList.js";

import type {
  ApiFromModules,
  FilterApi,
  FunctionReference,
} from "convex/server";

declare const fullApi: ApiFromModules<{
  analytics: typeof analytics;
  auth: typeof auth;
  debug: typeof debug;
  events: typeof events;
  movies: typeof movies;
  orders: typeof orders;
  performers: typeof performers;
  seats: typeof seats;
  tickets: typeof tickets;
  users: typeof users;
  venues: typeof venues;
  waitingList: typeof waitingList;
}>;

/**
 * A utility for referencing Convex functions in your app's public API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = api.myModule.myFunction;
 * ```
 */
export declare const api: FilterApi<
  typeof fullApi,
  FunctionReference<any, "public">
>;

/**
 * A utility for referencing Convex functions in your app's internal API.
 *
 * Usage:
 * ```js
 * const myFunctionReference = internal.myModule.myFunction;
 * ```
 */
export declare const internal: FilterApi<
  typeof fullApi,
  FunctionReference<any, "internal">
>;

export declare const components: {};
