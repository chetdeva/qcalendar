// Landing pages for the searches parents actually make: one per grade band and one per goal. Each has its own copy.
export type Faq = { q: string; a: string };
export type SeoPageData = {
  slug: string; short: string; title: string; description: string; h1: string; intro: string;
  who: string[]; lesson: string[]; faq: Faq[]; plan?: 0 | 1 | 2; // index into pricing.plans, for grade pages
  linkLabel?: string;
  challenges?: string[];
  gradeTopics?: { grade: number; description: string }[];
  example?: { title: string; question: string; steps: string[] };
  relatedTutoring?: { description: string; slug: string; label: string };
};

export const pages: SeoPageData[] = [
  {
    slug: 'grades-1-2', short: 'Grades 1–2', plan: 0,
    linkLabel: 'Math Coaching for Grades 1–2',
    title: 'Online Math Coach for Grades 1-2 | Quanttoria',
    description: '1-on-1 online math coaching for 1st and 2nd graders: number sense, addition, subtraction and place value taught with pictures and play. First class free.',
    h1: 'Online math coaching for Grades 1–2',
    intro: 'The first two years set how a child feels about math for a long time. We build number sense with pictures, objects and games, so counting, adding and subtracting make sense before they are memorized.',
    who: ['Children who count on fingers and want to move beyond it', 'Kids who find worksheets boring or stressful', 'Families who want a strong start before 3rd grade'],
    lesson: ['A short warm-up game with numbers', 'New idea shown with drawings and manipulatives on a shared whiteboard', 'Guided practice where your child explains their thinking', 'A quick recap sent to you as a parent'],
    faq: [
      { q: 'Is a one-hour class too long for a 6- or 7-year-old?', a: 'Classes mix short activities and movement breaks, and the teacher paces each class to your child’s attention.' },
      { q: 'Do we need any materials?', a: 'Only a laptop or tablet, paper and a pencil. Everything else is on the shared whiteboard.' },
    ],
  },
  {
    slug: 'grades-3-5', short: 'Grades 3–5', plan: 0,
    linkLabel: 'Math Coaching for Grades 3–5',
    title: 'Online Math Tutoring for Grades 3–5 | Quanttoria',
    description: 'Live 1:1 online math tutoring for 3rd through 5th grade. Get Common Core help with multiplication, division, fractions, and word problems. First class free.',
    h1: 'Online math tutoring for Grades 3–5',
    intro: 'Book a free first class for live 1:1 online math tutoring in Grades 3–5. We use pictures and step-by-step practice to help your child make sense of multiplication, division, fractions, and word problems from their Common Core schoolwork.',
    gradeTopics: [
      { grade: 3, description: 'Use arrays to understand multiplication and division, place simple fractions on a number line, and draw models for word problems. We also cover area, perimeter and telling time.' },
      { grade: 4, description: 'Use area models for multi-digit multiplication and fraction bars to compare fractions and find equivalent fractions. We work with tenths and hundredths as decimals, measure and draw angles, and convert units.' },
      { grade: 5, description: 'Add and subtract fractions with different denominators, multiply and divide fractions, work with decimals to the hundredths, divide with two-digit divisors, and find volume. We also plot points on the coordinate plane and break multi-step word problems into smaller questions.' },
    ],
    challenges: [
      'Fractions. A fraction is a new kind of number, and common ideas feel backwards: many children think 1/8 is bigger than 1/4 because 8 is bigger than 4.',
      'Multi-digit multiplication and long division. These need place value and the basic facts to be secure, and one slip early on spoils the whole answer.',
      'Decimals. Reading 0.45 and 0.5 correctly depends on place value, which is easy to miss when it was only memorized.',
      'Word problems. Reading the problem, choosing the operation and checking the answer are three separate skills, and children often need help with the first two.',
      'Confidence. This is often when a child first decides they are “bad at math”, so a few early wins matter as much as the method.',
    ],
    example: {
      title: 'Worked example: adding fractions with fraction bars',
      question: 'You drink 1/2 cup of water, then another 1/4 cup. How much did you drink altogether?',
      steps: [
        'Draw two bars of equal length. Each full bar represents one cup.',
        'Split the first bar into two equal parts and shade one. Split that shaded half in two again to see that 1/2 is the same as 2/4.',
        'Split the second bar into four equal parts and shade one. Combine the shaded amounts: 2/4 + 1/4 = 3/4 cup.',
      ],
    },
    who: ['4th and 5th graders struggling with fractions or long division', 'Children who know the facts but freeze on word problems', 'Children whose homework takes much longer than it used to', 'Kids who say “I’m bad at math” or avoid showing their work', '5th graders who want a strong start before middle school math', 'Kids ready for more challenge than the classroom gives'],
    lesson: ['Review of last week’s homework, mistakes treated as clues', 'A visual model of the new idea, such as fraction bars or area diagrams', 'Word problems built step by step until your child can do them alone', 'A short note to you on what to practice'],
    faq: [
      { q: 'Do you follow what my child’s school is teaching?', a: 'Yes. We follow Common Core and your state’s standards and can work alongside the current unit or fill earlier gaps.' },
      { q: 'Can you help with 4th grade fractions?', a: 'Fractions are one of the most common reasons families come to us. We use bars, number lines and real-world sharing before any rules.' },
      { q: 'What math do 3rd, 4th and 5th graders learn?', a: 'Third grade focuses on multiplication, division and early fractions. Fourth grade adds multi-digit multiplication, equivalent fractions and decimals. Fifth grade covers fractions with different denominators, decimals, long division and volume. We follow whichever your child’s school teaches.' },
      { q: 'My child is stuck on fractions. Where do you start?', a: 'We start with pictures: bars, number lines and sharing a real object. Once your child can show why two fractions are equal, we move to the written rules, so they know what each step means.' },
      { q: 'Can you help with homework?', a: 'Yes. Bring the homework to the class and we use it to teach the method behind it, so your child can do the next problem alone.' },
      { q: 'Can you help before a state math test?', a: 'Yes. Tell us your state and the test date on the booking form, and we plan the classes around the topics and question types your child will see.' },
      { q: 'How often should we meet?', a: 'Classes are one hour. Most families start with one or two a week, and we adjust as your child’s confidence grows.' },
      { q: 'Is online tutoring as good as in person for young children?', a: 'For one-to-one teaching, yes. The teacher sees your child’s working on a shared screen, asks questions as they go, and keeps lessons short and varied. Younger children usually settle in within a class or two, and you are welcome to sit nearby.' },
    ],
  },
  {
    slug: 'grades-6-8', short: 'Grades 6–8', plan: 1,
    linkLabel: 'Middle School Math Coaching',
    title: 'Online Math Tutoring for Grades 6–8 | Quanttoria',
    description: 'Live 1:1 online math tutoring for Grades 6–8. Get help with Common Core ratios, pre-algebra, equations, or early Algebra 1. Book a free first class.',
    h1: 'Online math tutoring for Grades 6–8',
    intro: 'Book a free first class for live 1:1 online math tutoring in Grades 6–8. Your child can get help with Common Core ratios and equations, build pre-algebra skills, or work on Algebra 1 if they take it early. We start with what they’re learning at school and revisit earlier skills as needed.',
    gradeTopics: [
      { grade: 6, description: 'Build ratio and unit-rate skills with tables and number lines, divide fractions, make sense of negative numbers, write simple expressions, and find area and volume. We also cover mean and median.' },
      { grade: 7, description: 'Use proportional relationships to solve percent problems, practice operations with signed numbers, and solve equations and inequalities. In geometry we work on angles, circles, area and volume, and we introduce probability.' },
      { grade: 8, description: 'Connect linear equations to graphs, compare rates of change, solve systems of equations, and work with exponents, transformations and the Pythagorean theorem. This is the pre-algebra year, and we also support students taking Algebra 1 early.' },
    ],
    challenges: [
      'New kinds of numbers. Negative numbers, fractions and percents all arrive within a couple of years, and each comes with its own set of rules.',
      'Ratios and proportions. Many children can find an answer but cannot say why it works, so a slightly different question stops them.',
      'Letters in place of numbers. Variables and equations are the first real algebra, and a child who memorized steps can lose the thread.',
      'Gaps that add up. A shaky idea about fractions in 5th grade can show up again as a problem with ratios in 7th and with equations in 8th.',
    ],
    example: {
      title: 'Worked example: solving a ratio with a double number line',
      question: 'A recipe uses 2 cups of oats for 3 servings. How many cups do you need for 9 servings?',
      steps: [
        'Draw two number lines, one for servings and one for cups of oats. Line up 0 with 0, then line up 3 servings with 2 cups.',
        'Keep the spacing equal as you mark 3, 6, and 9 servings on the first line and 2, 4, and 6 cups directly below them.',
        'Read the aligned values: 9 servings need 6 cups. Tripling the servings triples the oats and keeps the recipe in proportion.',
      ],
    },
    who: ['Students whose math grades dropped after elementary school', 'Kids who need pre-algebra confidence before 8th or 9th grade', 'Children who can follow the lesson in class but get stuck on homework', 'Students preparing for a state math test or a unit test', 'Learners aiming for advanced math or competitions'],
    lesson: ['Quick diagnostic questions to see what is solid', 'The “why” of the new topic shown on graphs and diagrams', 'Practice problems that rise in difficulty', 'Test-prep and homework help when a deadline is near'],
    faq: [
      { q: 'My child is behind on earlier topics. Can you go back?', a: 'Yes. Most middle schoolers need a mix of catching up and keeping up with the class, and the plan covers both.' },
      { q: 'Do you teach Algebra 1 in 8th grade?', a: 'Yes, for students who take it early, along with pre-algebra for everyone else.' },
      { q: 'What is pre-algebra?', a: 'It is the set of skills a student needs before Algebra 1: negative numbers, fractions and percents, ratios, expressions, and solving simple equations. Schools teach it across Grades 6 to 8, and we follow whichever course your child takes.' },
      { q: 'My child did well in elementary school but is struggling now. Why?', a: 'Middle school adds abstract ideas such as negative numbers and variables, and the pace is faster. Most children need a few classes to firm up those foundations, and then the current unit starts to make sense.' },
      { q: 'Can you help with this week’s homework?', a: 'Yes. Share the assignment at the start of the class and we use it to teach the method, so your child can do the next problem alone.' },
      { q: 'Do you follow my child’s school textbook?', a: 'Yes. Tell us the course, the textbook and any upcoming tests on the booking form, and the classes follow what is happening at school.' },
      { q: 'Can you help before a state math test?', a: 'Yes. Tell us your state and the test date on the booking form, and we plan the classes around the topics and question types your child will see.' },
      { q: 'How often should we meet?', a: 'Classes are one hour. Most families start with one or two a week and add a class before a big test. We adjust as your child’s confidence grows.' },
    ],
  },
  {
    slug: 'grades-9-10', short: 'Grades 9–10', plan: 2,
    linkLabel: 'High School Math Coaching for Grades 9–10',
    title: 'Online Math Tutoring for Grades 9–10 | Quanttoria',
    description: 'Live 1:1 online math tutoring for 9th and 10th graders in Algebra 1, Geometry, and Algebra 2. Get help with equations, functions, and proofs.',
    h1: 'Online math tutoring for Grades 9–10',
    intro: 'Book a free first class for live 1:1 online math tutoring in Grades 9–10, covering Algebra 1, Geometry, and Algebra 2. Bring a current assignment or an upcoming test topic, and we’ll work through equations, functions, or proofs at your child’s pace.',
    who: ['Students in Algebra 1, Geometry or Algebra 2 who want a stronger grade', 'Teens whose homework now takes twice as long as it did in middle school', 'Students who understand the lesson in class but freeze on tests', 'Teens planning AP Calculus or AP Statistics in 11th or 12th grade', 'Students preparing for the PSAT, the SAT or math contests'],
    challenges: [
      'The jump from arithmetic to algebra. Middle school math is mostly about calculating. In high school, students work with variables and relationships, and steps that were memorized stop working.',
      'Proofs. Geometry asks students to explain why something is true, one reason at a time. Many have never written mathematical reasoning before.',
      'Old gaps. Fractions, negative numbers and the order of operations need to be solid for Algebra 1. If they are not, the new work keeps breaking in the same places.',
      'A fast pace. A high school course covers a full year of content with little time to revisit. One missed idea in September can hold back a unit in November.',
    ],
    gradeTopics: [
      { grade: 9, description: 'Most 9th graders take Algebra 1; some schools use Geometry or Integrated Math 1. We cover linear equations and inequalities, functions and graphs, systems of equations, exponent rules, factoring, and an introduction to quadratics, with word problems throughout.' },
      { grade: 10, description: 'Most 10th graders take Geometry; students on an earlier track take Algebra 2. In Geometry we work on angle and triangle theorems, congruence and similarity, right triangles and trigonometry, circles, coordinate geometry and proofs. In Algebra 2 we cover quadratics, polynomials, rational expressions and exponential functions.' },
    ],
    lesson: ['Review of the current school unit, using your child’s own homework or textbook', 'Worked examples where the student leads and the teacher guides', 'Exam-style questions with feedback on reasoning, not just answers', 'A study plan for the next two weeks'],
    example: {
      title: 'Worked example: a two-column geometry proof',
      question: 'Lines AB and CD cross at point E. Prove that angle AEC equals angle BED (vertical angles).',
      steps: [
        'Reason 1: angles AEC and CEB lie on a straight line, so they add up to 180°. Write AEC + CEB = 180°.',
        'Reason 2: angles CEB and BED also lie on a straight line, so CEB + BED = 180°.',
        'Both sums equal 180°, so AEC + CEB = CEB + BED. Subtract the shared angle CEB from both sides to get AEC = BED, which is what we set out to prove.',
      ],
    },
    faq: [
      { q: 'Which courses do you cover?', a: 'Algebra 1, Geometry, Integrated Math and Algebra 2, following Common Core and your state’s standards. Tell us your child’s course and textbook on the booking form so the first class uses their real work.' },
      { q: 'My child is behind from earlier grades. Is it too late to catch up?', a: 'No. We start by finding the exact skill that is missing, often fractions, negative numbers or solving equations, and rebuild from there while keeping up with the current unit.' },
      { q: 'Can you help with geometry proofs?', a: 'Yes. We start with what a proof is for, then practice setting out one reason per step until your child can begin a proof without a model to copy.' },
      { q: 'How often should we meet?', a: 'Classes are one hour. Most families start with one or two a week and add a class before a big test. We adjust as your child’s confidence grows.' },
      { q: 'Do you follow my child’s school textbook?', a: 'Yes. Share the current unit, the textbook and any upcoming test dates, and the classes follow what is happening at school.' },
      { q: 'Can you help with PSAT or SAT math?', a: 'Yes. Both lean heavily on Algebra 1 and Geometry, so we can add timed practice on those topics to regular classes. Tell us the test date on the booking form.' },
      { q: 'Do you teach AP Calculus?', a: 'Grades 9 and 10 build the foundation for it. We map the path from Algebra 2 and Precalculus toward AP Calculus and AP Statistics.' },
      { q: 'Can you help right before a test?', a: 'Yes. Tell us the date on the booking form and we plan the classes around it.' },
    ],
  },
  {
    slug: 'closing-gaps', short: 'Closing gaps',
    title: 'Math Coach to Close Learning Gaps | Quanttoria',
    description: 'Is your child behind in math? Our 1-on-1 online coach finds the missing skills, fills them in order and gets your child back on track.',
    h1: 'Closing gaps in your child’s math',
    intro: 'Math builds on itself, so one missing idea quietly breaks the next five. We find the exact point where understanding stopped and rebuild from there, at your child’s pace.',
    relatedTutoring: {
      description: 'In Grades 6–8, gaps in fractions or signed numbers can make ratios and equations harder. See how we rebuild those skills in',
      slug: 'grades-6-8',
      label: 'middle school math tutoring',
    },
    who: ['Children who say “I don’t get it” in class', 'Kids who changed schools or missed weeks of learning', 'Students whose grades fall even though they study'],
    lesson: ['A friendly diagnostic in the free class, no scores shared with the school', 'A short list of the gaps, in the order to fix them', 'Lessons that rebuild each idea with pictures first', 'Regular check-ins so you can see progress'],
    faq: [
      { q: 'How do you know where the gaps are?', a: 'In the free class the teacher asks questions that reveal how your child thinks, then explains what she found.' },
      { q: 'How long does it take to catch up?', a: 'It depends on the gap. Many families see more confidence within the first month, and we give you an honest estimate after the free class.' },
    ],
  },
  {
    slug: 'confidence-and-math-anxiety', short: 'Math anxiety',
    title: 'Math Anxiety Coach for Kids Online | Quanttoria',
    description: 'A patient 1-on-1 online coach for children who fear math. We turn mistakes into clues and rebuild confidence one small win at a time.',
    h1: 'Help for kids who are anxious about math',
    intro: 'Math anxiety is real and common: tears over homework, stomachaches before tests, “I’m just not a math person”. It comes from fear of being wrong, not from lack of ability. Our classes make being wrong safe.',
    who: ['Children who cry or avoid math homework', 'Kids who freeze on timed tests', 'Parents who feel anxious about math themselves and don’t know how to help'],
    lesson: ['Easy wins first, so the class starts with success', 'Mistakes treated like detective clues, never failures', 'Challenge raised slowly and only when your child is ready', 'Praise for effort and smart questions, not only right answers'],
    faq: [
      { q: 'Have you taught children with autism or other learning differences?', a: 'Yes. Parents of autistic students have written about Princy’s patience in their reviews. Tell us about your child before the first class.' },
      { q: 'Should I sit in on the class?', a: 'You are welcome to for the free class. Many parents step back once their child is comfortable.' },
    ],
  },
  {
    slug: 'math-olympiad-coaching', short: 'Olympiad coaching',
    title: 'Math Olympiad Coaching for Kids Online | Quanttoria',
    description: '1-on-1 online coaching for kids preparing for math competitions such as MATHCOUNTS and AMC 8: problem-solving strategies, not memorized tricks.',
    h1: 'Math Olympiad and competition coaching',
    intro: 'Competition math rewards creative thinking over speed of recall. We teach strategies for unfamiliar problems: drawing, working backwards, patterns and clean logical writing.',
    who: ['Strong students who want more than school math', 'Kids preparing for contests like MATHCOUNTS or AMC 8', 'Children who enjoy puzzles and want to learn how to think about them'],
    lesson: ['A new problem-solving strategy each class', 'Past-style contest problems solved together', 'Timed practice once the ideas are secure', 'Review of every mistake to build stamina and calm'],
    faq: [
      { q: 'Which competitions do you prepare for?', a: 'Common US ones for these grades, such as MATHCOUNTS and AMC 8, plus school and regional contests. Tell us which one when you book.' },
      { q: 'Is it only for top students?', a: 'No. Curious students who like challenge do well. We start where your child is.' },
    ],
  },
  {
    slug: 'common-core-math-help', short: 'Common Core help',
    title: 'Common Core Math Help for Parents and Kids | Quanttoria',
    description: 'Confused by your child’s Common Core math homework? A 1-on-1 online coach explains the methods so your child and you understand them.',
    h1: 'Common Core math help',
    intro: 'Number bonds, area models and “friendly numbers” can look strange to parents who learned another way. The ideas are sound once explained. We teach your child the school method and the reasoning behind it, so homework stops being a fight.',
    relatedTutoring: {
      description: 'In Grades 6–8, we use ratio tables, number lines, and graphs to explain proportions and equations. See what students cover in',
      slug: 'grades-6-8',
      label: 'middle school math tutoring',
    },
    who: ['Parents who can’t follow their child’s homework', 'Children who get answers by the old method but lose marks for “showing the strategy”', 'Families who want school and coaching to agree'],
    lesson: ['Your child’s actual homework as the starting point', 'The school’s method explained step by step with pictures', 'A comparison with the shortcut, so both make sense', 'A one-page note for you on how to help at home'],
    faq: [
      { q: 'Do you follow my child’s school?', a: 'We follow Common Core and state standards and can work from your child’s homework and textbook.' },
      { q: 'Will you teach my child tricks that conflict with school?', a: 'No. We teach the school method first and add shortcuts only after the reasoning is understood.' },
    ],
  },
];

export const bySlug = (slug: string) => pages.find((p) => p.slug === slug);
