// One real page for each exam in data/courses.json, under /exams/<id>/.
// Exam ids are reserved for the course sites (/cka/, /ckad/, ...). This plugin never makes a route at /<id>/.
const courses = require('../data/courses.json');

module.exports = function examPages() {
  return {
    name: 'exam-pages',
    async contentLoaded({ actions }) {
      const { addRoute } = actions;
      for (const c of courses) {
        const path = `/exams/${c.id}/`;
        if (path.split('/')[1] === c.id) throw new Error(`route ${path} collides with a course site`);
        addRoute({ path, component: '@site/src/components/ExamPage.tsx', exact: true, props: { examId: c.id } });
      }
    },
  };
};
