declare module 'shp-write' {
  export function zip(geojson: object, options?: object): string
  export function write(geojson: object, options?: object): object
  export function download(geojson: object, options?: object): void
}
