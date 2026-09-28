'use client';

import dynamic from 'next/dynamic';

// App reads localStorage during initial state, so render it on the client only.
const App = dynamic(() => import('./App'), { ssr: false });

export default function PetShowcase() {
  return <App />;
}
