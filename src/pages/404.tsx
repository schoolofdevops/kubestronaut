import React from 'react';
import Link from '@docusaurus/Link';
import Layout from '@theme/Layout';
import Head from '@docusaurus/Head';

export default function NotFound(): React.JSX.Element {
  return (
    <Layout title="Page not found" description="This page does not exist. The course catalogue shows which courses are open.">
      <Head><meta name="robots" content="noindex" /></Head>
      <main className="page-narrow">
        <h1>We could not find that page</h1>
        <p>
          If you were looking for a course, it may not be open yet. The courses are built one at a time.
          The catalogue shows the true state of each one, and links to the courses that are open.
        </p>
        <p><Link to="/courses/">Go to the course catalogue</Link> or <Link to="/">back to the home page</Link>.</p>
      </main>
    </Layout>
  );
}
