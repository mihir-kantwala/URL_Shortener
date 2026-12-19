import { customAlphabet } from "nanoid";

const BASE62_ALPHABET =
  "0123456789abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ";

const generateNanoId = customAlphabet(BASE62_ALPHABET, 7);

export const generateShortCode = () => generateNanoId();
