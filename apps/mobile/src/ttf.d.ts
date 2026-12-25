// Metro bundles an imported font file and gives back its asset id, which `useFonts` takes as its source.
declare module "*.ttf" {
  const asset: number;

  export default asset;
}
