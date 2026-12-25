/** The one word of the library that the tests use. It comes without types. */
declare module "qrcode" {
  const QRCode: { create(text: string, options: { errorCorrectionLevel: "M" }): { modules: { size: number; data: Uint8Array } } };
  export default QRCode;
}
