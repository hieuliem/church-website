/** Avoid querying Payload while building the production image without its database. */
export function shouldSkipPayloadStaticParams() {
  return process.env.SKIP_PAYLOAD_BUILD_PRERENDER === '1'
}
