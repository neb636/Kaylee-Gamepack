// DimSum's bundler (esbuild) gives a stylesheet imported `with { type: "text" }` as its text.
declare module "*.css" {
  const text: string;
  export default text;
}
