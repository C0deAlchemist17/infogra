import { redirect } from 'next/navigation'

// The legacy /store/pc-builder page relied on a static product array that is
// no longer populated. The canonical PC builder lives at /build-your-pc.
export default function StorePcBuilderRedirect() {
  redirect('/build-your-pc')
}
