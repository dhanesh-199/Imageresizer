declare module 'upng-js' {
  const UPNG: {
    encode(
      bufs: ArrayBuffer[],
      w: number,
      h: number,
      cnum?: number,
      dels?: number[],
      forbidPlte?: boolean
    ): ArrayBuffer;
  };
  export default UPNG;
}
