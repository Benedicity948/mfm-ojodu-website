/// <reference types="vite/client" />

declare module "*.JPG" {
  const image: string;
  export default image;
}

declare module "*.PNG" {
  const image: string;
  export default image;
}
