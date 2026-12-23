import { PrismaClient } from '@prisma/client';
import { slugify } from '../src/common/utils/slugify';

// Adds 8 sample blog posts to the demo school so the blog list, pagination
// and card layouts have real content to show. Safe to re-run — skips any
// post whose slug already exists for that school.
const SCHOOL_SLUG = 'green-valley-high-school';
const AUTHOR_EMAIL = 'admin@greenvalley.edu';

const prisma = new PrismaClient();

const POSTS: {
  title: string;
  excerpt: string;
  content: string;
  published: boolean;
  coverImageUrl?: string;
}[] = [
  {
    title:
      'Student Council Elections 2026: Everything You Need to Know Before You Cast Your Vote',
    excerpt:
      'Polls open next week. Here is how nominations worked, who is running, and how to vote from the dashboard.',
    content:
      'Nominations closed on Friday and voting officially opens next Monday for Head Girl and Head Boy. ' +
      'Every registered voter account can cast one ballot per poll, and results are tallied automatically ' +
      'the moment a campaign closes.\n\nIf you have not logged in yet, check your email for your account ' +
      'details from the school admin office.',
    published: true,
    coverImageUrl: 'https://picsum.photos/seed/voteitup-elections/900/600',
  },
  {
    title: 'New Library Hours Starting Next Term',
    excerpt: 'The library will now stay open until 6pm on weekdays, with new weekend hours too.',
    content:
      'Starting next term, the library will be open from 7:30am to 6:00pm Monday through Friday, ' +
      'and 9:00am to 1:00pm on Saturdays. The extended hours are in response to student feedback ' +
      'collected during last term\'s survey.',
    published: true,
    coverImageUrl: 'https://picsum.photos/seed/voteitup-library/900/600',
  },
  {
    title: 'Meet Your 2026 Head Girl and Head Boy Candidates',
    excerpt: 'Four candidates are running this year. Here is a short introduction to each of them.',
    content:
      'This year we have four candidates running for Head Girl and Head Boy. Each candidate submitted ' +
      'a short statement on what they would focus on if elected — from more clubs and sports funding to ' +
      'better communication between students and staff.\n\nCandidate statements are posted on the notice ' +
      'board outside the main hall.',
    published: true,
  },
  {
    title:
      "A Beginner's Guide to Understanding How School Elections Actually Work, From Nomination to Results Day",
    excerpt:
      'New to voting at Green Valley? This walks through the whole process, step by step.',
    content:
      'Every campaign on VoteItUp goes through three stages: Draft, while the admin team sets up polls; ' +
      'Active, when voting is open to every student; and Closed, once the result is final.\n\nEach poll ' +
      'only allows one vote per student, enforced automatically, so results are always accurate and fair.',
    published: true,
    coverImageUrl: 'https://picsum.photos/seed/voteitup-guide/900/600',
  },
  {
    title: "Spirit Week Highlights: Photos From This Year's Theme Days",
    excerpt: 'Pajama day, decades day, and a lot of school spirit. Here is a recap.',
    content:
      'This year\'s Spirit Week was one of the best yet, with every class taking part in the daily themes. ' +
      'Friday\'s pep rally closed out the week with the announcement of the winning class.',
    published: true,
    coverImageUrl: 'https://picsum.photos/seed/voteitup-spirit/900/600',
  },
  {
    title: 'Why Your Vote Matters: A Message From the Student Government Association',
    excerpt: 'A short note from this year\'s outgoing student government on why turnout matters.',
    content:
      'Every year, the students who show up to vote decide who represents the rest of us. Turnout has ' +
      'grown every year since we moved voting onto VoteItUp, and we want to keep that going. ' +
      'Make sure your voice is counted this year.',
    published: true,
  },
  {
    title: 'Upcoming Changes to the Cafeteria Menu — Have Your Say',
    excerpt: 'A draft post the admin team is still working on before publishing.',
    content:
      'We are considering a few changes to the lunch menu next term based on the Best Lunch Menu Poll ' +
      'results. This post is still a draft while we confirm the final details with the kitchen staff.',
    published: false,
  },
  {
    title: 'Term 2 Calendar: Key Dates for Exams, Breaks, and Events',
    excerpt: 'Mark your calendars — here are the key dates for the rest of the term.',
    content:
      'Midterm exams begin in three weeks, followed by a short break. The term closes with the annual ' +
      'awards assembly, where election results and other achievements will be announced.',
    published: true,
    coverImageUrl: 'https://picsum.photos/seed/voteitup-calendar/900/600',
  },
];

async function main() {
  const school = await prisma.school.findUnique({ where: { slug: SCHOOL_SLUG } });
  if (!school) {
    throw new Error(`No school with slug "${SCHOOL_SLUG}" — run the main seed first.`);
  }
  const author = await prisma.user.findUnique({ where: { email: AUTHOR_EMAIL } });
  if (!author) {
    throw new Error(`No user with email "${AUTHOR_EMAIL}" — run the main seed first.`);
  }

  for (const post of POSTS) {
    const slug = slugify(post.title);
    const existing = await prisma.blogPost.findUnique({
      where: { schoolId_slug: { schoolId: school.id, slug } },
    });
    if (existing) {
      console.log(`Skipping "${post.title}" — already exists.`);
      continue;
    }
    await prisma.blogPost.create({
      data: {
        title: post.title,
        slug,
        excerpt: post.excerpt,
        content: post.content,
        coverImageUrl: post.coverImageUrl,
        published: post.published,
        schoolId: school.id,
        authorId: author.id,
      },
    });
    console.log(`Created "${post.title}"`);
  }
}

main()
  .catch((err) => {
    console.error(err);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
