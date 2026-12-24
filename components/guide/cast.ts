/** Puff-Puff, his friends, and everything he picks up. Pictures live in public/art. */
export const NAME = "Puff-Puff";
export const ART = "/art/";

export type Place = "hello" | "map" | "home" | "kitchen" | "road" | "market" | "power" | "result";

/** One thing for him to do: how he stands, what is with him, and what he says about it. */
export interface Act {
  pose: Sprite; prop?: Sprite;
  /** Where the thing goes. In his hands means over his head. */
  at?: "beside" | "hands" | "behind" | "sky";
  size?: number; count?: 1 | 2 | 3; friends?: number;
  fx?: "smoke" | "steam" | "drive" | "stroll" | "fly" | "glow";
  say?: string;
}

/** Pictures drawn smaller or larger than life on their sheet, brought back to his scale. */
export const SCALE: Partial<Record<Sprite, number>> = { car: 1.12, carfull: 1.12, taxi: 1.12, danfo: 1.02, keke: 1.12, okada: 1.05, bus: 0.98, plane: 0.9, sunbathe: 1.05, thrift: 1.04 };
export const FRIENDS: Sprite[] = ["friend-1", "friend-2", "friend-4", "friend-3", "friend-6", "friend-5"];

export type Sprite = keyof typeof CAST;
/** Width and height of each picture. Written by the script that prepares them. */
export const CAST = {
  ac: [465, 329],
  basket: [415, 432],
  beans: [477, 329],
  beef: [459, 332],
  bicycle: [536, 386],
  binbag: [432, 418],
  bins: [475, 433],
  bottle: [183, 446],
  breeze: [548, 406],
  bulb: [416, 474],
  bundle: [465, 333],
  bungalow: [498, 317],
  bus: [517, 344],
  car: [370, 321],
  carfull: [436, 366],
  clothes: [426, 412],
  cloud: [497, 319],
  coal: [335, 433],
  coalsack: [370, 419],
  cold: [353, 441],
  cough: [322, 436],
  cylinder: [258, 435],
  danfo: [439, 309],
  delight: [263, 429],
  drum: [301, 446],
  duplex: [475, 421],
  eat: [461, 449],
  electric: [478, 340],
  fanning: [472, 437],
  flat: [405, 432],
  "friend-1": [415, 427],
  "friend-2": [307, 434],
  "friend-3": [266, 431],
  gas: [460, 362],
  gen1: [384, 383],
  gen2: [456, 383],
  gen3: [448, 418],
  globe: [366, 469],
  hot: [267, 435],
  jump: [363, 392],
  keg: [314, 398],
  keke: [376, 351],
  kero: [294, 437],
  lantern: [382, 396],
  lift: [376, 431],
  noise: [365, 463],
  notes: [316, 458],
  okada: [357, 366],
  panel: [430, 362],
  phone: [228, 436],
  plane: [526, 454],
  plant: [443, 412],
  present: [394, 430],
  proud: [340, 449],
  ready: [262, 429],
  room: [552, 319],
  selfie: [387, 461],
  shock: [272, 448],
  shopbag: [407, 434],
  shopper: [507, 446],
  sleep: [275, 412],
  stink: [424, 443],
  stir: [343, 448],
  strain: [390, 428],
  strong: [407, 443],
  sunbathe: [534, 399],
  takeaway: [403, 420],
  taxi: [380, 348],
  think: [265, 431],
  thrift: [373, 454],
  thumbs: [327, 431],
  traveller: [442, 413],
  tree: [420, 433],
  "walk-2": [293, 429],
  walk: [372, 399],
  wave: [378, 447],
  wood: [462, 404],
  worry: [274, 440],
  "friend-4": [415, 427],
  "friend-5": [415, 427],
  "friend-6": [415, 427],
} as const;
/** Poses with a second frame where his eyes are closed. */
export const BLINKS = new Set<string>(["bins", "delight", "eat", "friend-1", "lantern", "lift", "plant", "present", "ready", "stir", "thrift", "walk-2", "walk", "wave", "worry"]);
