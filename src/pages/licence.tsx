import React from 'react';
import Layout from '@theme/Layout';
import useDocusaurusContext from '@docusaurus/useDocusaurusContext';

export default function Licence(): React.JSX.Element {
  const { siteConfig } = useDocusaurusContext();
  const notice = siteConfig.customFields?.licenceNotice as string;
  return (
    <Layout title="Licence" description="Lessons, labs and slide decks are CC BY-NC-SA 4.0. Quizzes, drills, mock exams and videos are paid and not open.">
      <main className="page-narrow">
        <h1>Licence</h1>

        <h2>Open: lessons, labs and slide decks</h2>
        <p>
          The lessons, the labs and the slide decks of every course are under the{' '}
          <a href="https://creativecommons.org/licenses/by-nc-sa/4.0/">CC BY-NC-SA 4.0</a> licence. The
          notice is:
        </p>
        <blockquote>{notice}</blockquote>
        <p>In plain words: you may share and adapt them. You must give credit. You may not use them for commercial purposes. If you adapt them, you share your work under the same licence.</p>

        <h2>Paid: not under an open licence</h2>
        <p>
          The quizzes, the timed drills, the mock exams and the videos are part of the paid courses. They
          are not under an open licence. Please do not copy or share them.
        </p>

        <h2>Credit to other work</h2>
        <p>
          Some lessons adapt work from other people. Each course page that uses such work keeps the credit
          and the licence of the original, in the course itself. The exam pages on this site adapt the
          exam curricula, with credit: Curriculum (c) Cloud Native Computing Foundation, CC BY 4.0.
        </p>

        <h2>This site</h2>
        <p>
          The text of this site is under the same CC BY-NC-SA 4.0 licence. The code that builds it is under
          the MIT licence. Both are in the LICENSE file of the repository on GitHub.
        </p>

        <h2>Trademarks</h2>
        <p>
          Kubestronaut, Kubernetes and the exam names are trademarks of The Linux Foundation. This site uses
          none of their logos or artwork.
        </p>
      </main>
    </Layout>
  );
}
