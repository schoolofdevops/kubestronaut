import React from 'react';
import Layout from '@theme/Layout';
import useBaseUrl from '@docusaurus/useBaseUrl';

export default function About(): React.JSX.Element {
  return (
    <Layout title="About" description="Why the Kubestronaut Path exists, its mission and vision, and Gourav J Shah, who builds it for School of DevOps.">
      <main className="page-narrow">
        <h1>About</h1>

        <h2>Why this exists</h2>
        <p>
          A Kubernetes exam is not hard because the topics are strange. It is hard because you have a
          terminal, a clock and a lot to do. You need to have done the work many times before the day.
        </p>
        <p>
          The Kubestronaut Path puts the whole route in one place. One course for each exam. Each course
          has lessons you read, labs you run, and a plan by week. We build them in the open, so you can see
          what exists today and what is coming.
        </p>

        <h2>Mission</h2>
        <p>
          Help working engineers pass these exams by doing the real work, with free lessons and labs that
          anyone can use.
        </p>

        <h2>Vision</h2>
        <p>
          One clear path from your first Kubernetes exam to the last one in the program, where each step
          builds on the one before.
        </p>

        <h2>Who builds it</h2>
        <img className="author-photo" src={useBaseUrl('/img/author.jpg')} alt="Gourav J Shah" />
        <p>
          <strong>Gourav J Shah</strong> is the founder of School of DevOps, Agentix Academy and Initcron AI.
          He builds, he simplifies, and he teaches.
        </p>
        <p>
          He has done DevOps in the real world for more than twenty years, and he led Ops teams at Adobe.
          He has taught DevOps and cloud for more than fifteen years. Today he builds and teaches production
          AI engineering, which brings reliability, scale and safety to AI and agents.
        </p>
        <div className="fact-tiles">
          <div className="fact-tile"><strong>20+</strong>years of real-world DevOps</div>
          <div className="fact-tile"><strong>12,000+</strong>hours of corporate training</div>
          <div className="fact-tile"><strong>300,000+</strong>students on Udemy, in 25+ courses</div>
          <div className="fact-tile"><strong>2</strong>books published, more in work</div>
        </div>
        <p>
          This is an independent project of School of DevOps. It is not part of the Cloud Native Computing
          Foundation or The Linux Foundation.
        </p>
      </main>
    </Layout>
  );
}
