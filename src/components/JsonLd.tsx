import React from 'react';
import Head from '@docusaurus/Head';

// Renders one JSON-LD block into the page head at build time.
export default function JsonLd({ data }: { data: object | object[] }): React.JSX.Element {
  return (
    <Head>
      <script type="application/ld+json">{JSON.stringify(data)}</script>
    </Head>
  );
}
