import type { ReactNode } from 'react'

interface HomeLayoutProps {
  children: ReactNode
}

/** Hero-critical preloads — home route only so /projects/* avoids bandwidth contention. */
export default function HomeLayout({ children }: HomeLayoutProps) {
  return (
    <>
      <link rel="preload" href="/env/workshop-studio-1k.hdr" as="fetch" crossOrigin="anonymous" />
      <link rel="preload" href="/textures/coil/torus-brass-albedo.png" as="image" />
      <link rel="preload" href="/textures/workshop/wood-grain-albedo.png" as="image" />
      <link rel="preload" href="/distral/scenes/readme-desktop-1.png" as="image" />
      <link rel="preload" href="/distral/scenes/readme-desktop-2.png" as="image" />
      <link rel="preload" href="/distral/scenes/readme-desktop-3.png" as="image" />
      {children}
    </>
  )
}
