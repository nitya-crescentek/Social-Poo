// Fills the database named in .env with demo users and posts, for trying out
// the Feed and profiles.
//
//   npm run db:seed          add the demo data, or refresh it if it's there
//   npm run db:seed:remove   delete every demo user and their posts
//
// Every demo user can log in with DEMO_PASSWORD. Running the seed again
// replaces the demo posts with fresh ones dated relative to now, so the feed
// always looks recent. Accounts that real people registered are never touched:
// a demo user is one with a username below AND an email at DEMO_EMAIL_DOMAIN.
import mongoose, { type Types } from 'mongoose';

import { hashPassword } from '@/server/auth';
import { connectToDatabase } from '@/server/db';
import { PostModel } from '@/server/models/post';
import { UserModel } from '@/server/models/user';

const DEMO_PASSWORD = 'demo-password';
// .test is reserved for testing, so no real inbox can have this address.
const DEMO_EMAIL_DOMAIN = 'demo.social-poo.test';

const MINUTE = 60_000;
const HOUR = 60 * MINUTE;
const DAY = 24 * HOUR;

const DEMO_USERS = [
  { username: 'ava_writes', displayName: 'Ava Chen', bio: 'Notes on the small things that make cities nicer.' },
  { username: 'marco_rides', displayName: 'Marco Ruiz', bio: 'Bike commuter. Rain or shine, mostly rain.' },
  { username: 'priya_dev', displayName: 'Priya Nair', bio: 'Frontend developer. Tea over coffee, always.' },
  { username: 'sam_cooks', displayName: 'Sam Okafor', bio: 'Home cook. Soups, stews and the occasional disaster.' },
  { username: 'lena_grows', displayName: 'Lena Fischer', bio: 'Too many houseplants, not enough windowsills.' },
  { username: 'theo_reads', displayName: 'Theo Martin', bio: 'One book a week, give or take a week.' },
] as const;

type DemoUsername = (typeof DEMO_USERS)[number]['username'];

// [author, how long ago, text]. More than one page (PAGE_SIZE is 20), so
// scrolling to the end of the feed loads a second page.
const DEMO_POSTS: [DemoUsername, number, string][] = [
  ['priya_dev', 4 * MINUTE, 'Spent an hour chasing a layout bug. It was a missing flex: 1. It is always a missing flex: 1.'],
  ['sam_cooks', 18 * MINUTE, "Tonight's soup: roasted tomato with far too much garlic. No regrets."],
  ['lena_grows', 47 * MINUTE, "The monstera put out a new leaf overnight and I'm acting like it graduated."],
  ['ava_writes', 90 * MINUTE, 'Someone on my street put a little bench under the big oak. Three neighbours were sitting on it by lunchtime. Small things!'],
  ['marco_rides', 2 * HOUR + 10 * MINUTE, "Headwind both ways today. I don't know how that's physically possible, but here we are."],
  ['theo_reads', 3 * HOUR + 20 * MINUTE, "Finished 'The Remains of the Day'. Quietly devastating. Going for a walk."],
  ['priya_dev', 5 * HOUR, 'Hot take: the best code review comment is a question, not an instruction.'],
  ['sam_cooks', 7 * HOUR, "Made bread for the first time. It's dense enough to use as a doorstop, but it tastes great."],
  ['ava_writes', 9 * HOUR, 'The library opened a seed exchange next to the returns desk. Took basil, left chillies.'],
  ['lena_grows', 12 * HOUR, 'PSA: if your plant looks sad, check the roots before you buy another fertiliser. Ask me how I know.'],
  ['marco_rides', 16 * HOUR, 'The new bike lane on Harbour Road is finally open. Rode it twice just because.'],
  ['theo_reads', 20 * HOUR, "What's a book you wish you could read again for the first time? Mine is 'Piranesi'."],
  ['priya_dev', 1 * DAY + 2 * HOUR, "Dark mode isn't just inverting colours. Spent the afternoon fixing the contrast of every grey in the app."],
  ['sam_cooks', 1 * DAY + 8 * HOUR, 'Leftover rice into fried rice is the most reliable glow-up in the kitchen.'],
  ['ava_writes', 1 * DAY + 14 * HOUR, 'Counted eleven dogs on my morning walk. A personal best.'],
  ['lena_grows', 2 * DAY, 'Repotted six plants today. My floor is now mostly soil.'],
  ['marco_rides', 2 * DAY + 6 * HOUR, "Got a flat 2 km from home. Walked it back and found a café I'd ridden past for years. Good flat."],
  ['theo_reads', 2 * DAY + 20 * HOUR, 'A bookshop owner picked a novel for me after asking three questions. Nailed it. Algorithms could never.'],
  ['priya_dev', 3 * DAY, 'Shipped the thing! Celebrating with a very large pot of chai.'],
  ['sam_cooks', 3 * DAY + 10 * HOUR, "Lentil stew, day three. It gets better every day, which is lucky, because there's so much of it."],
  ['ava_writes', 4 * DAY, "The bakery on the corner writes a new joke on its chalkboard every morning. Today: 'Our bread is so fresh it's still in school.'"],
  ['lena_grows', 4 * DAY + 12 * HOUR, "Propagation update: the pothos cuttings have roots! Six new plants I definitely don't have room for."],
  ['marco_rides', 5 * DAY, 'Bike maintenance Sunday. Chain is clean, brakes are tight, hands are permanently black.'],
  ['theo_reads', 5 * DAY + 18 * HOUR, 'Reading on the train beats scrolling on the train. I say this while scrolling on the train.'],
  ['priya_dev', 6 * DAY, "Accessibility tip: use your app with the screen reader on for ten minutes. You'll find something to fix."],
  ['theo_reads', 6 * DAY + 12 * HOUR, "The best books don't give you answers, they give you better questions. I've carried one question from a novel I read at school for fifteen years. I still haven't answered it, and honestly, I don't want to. Some questions are better company than answers."],
  ['sam_cooks', 8 * DAY, "Tried a recipe that said 'serves 4'. It served 2 very happy people."],
  ['ava_writes', 10 * DAY, 'Our street held a plant swap on the pavement today. Met more neighbours in two hours than in two years.'],
  ['lena_grows', 12 * DAY, "My calathea raises its leaves at night. I've been watching it like a nature documentary."],
  ['marco_rides', 14 * DAY, '500 km of commuting this year. Mostly in the rain, as promised.'],
  ['theo_reads', 17 * DAY, 'Starting a reading list for winter. Long Russian novels only. Send help, and tea.'],
  ['priya_dev', 20 * DAY, 'First commit on a new side project: a recipe app, mostly so I stop getting soup photos at midnight.'],
  ['sam_cooks', 25 * DAY, 'First post. Obviously it is about soup.'],
];

function demoEmail(username: string) {
  return `${username}@${DEMO_EMAIL_DOMAIN}`;
}

/** The demo accounts already in the database: the right username and a demo email. */
async function findDemoUsers() {
  return UserModel.find({
    username: { $in: DEMO_USERS.map((user) => user.username) },
    email: { $in: DEMO_USERS.map((user) => demoEmail(user.username)) },
  });
}

async function seed() {
  const passwordHash = await hashPassword(DEMO_PASSWORD);
  const now = Date.now();
  const idByUsername = new Map<string, Types.ObjectId>();

  for (const demo of DEMO_USERS) {
    const existing = await UserModel.findOne({ username: demo.username });
    if (existing && existing.email !== demoEmail(demo.username)) {
      console.warn(`  skipped @${demo.username}: a real account already has that username`);
      continue;
    }
    if (existing) {
      existing.displayName = demo.displayName;
      existing.bio = demo.bio;
      await existing.save();
      idByUsername.set(demo.username, existing._id);
    } else {
      const created = await UserModel.create({
        ...demo,
        email: demoEmail(demo.username),
        passwordHash,
        // Joined before their oldest post.
        createdAt: new Date(now - 30 * DAY),
      });
      idByUsername.set(demo.username, created._id);
    }
  }

  // Replace rather than add, so running the seed twice doesn't double the posts.
  const authorIds = [...idByUsername.values()];
  const { deletedCount } = await PostModel.deleteMany({ author: { $in: authorIds } });

  const posts = DEMO_POSTS.flatMap(([username, age, text]) => {
    const author = idByUsername.get(username);
    return author ? [{ author, text, createdAt: new Date(now - age) }] : [];
  });
  await PostModel.insertMany(posts);

  console.log(`Demo users: ${idByUsername.size} (password "${DEMO_PASSWORD}")`);
  for (const username of idByUsername.keys()) console.log(`  @${username}`);
  console.log(`Demo posts: ${posts.length} added${deletedCount ? `, ${deletedCount} old ones replaced` : ''}`);
}

async function removeDemoData() {
  const users = await findDemoUsers();
  const ids = users.map((user) => user._id);
  const posts = await PostModel.deleteMany({ author: { $in: ids } });
  const removed = await UserModel.deleteMany({ _id: { $in: ids } });
  console.log(`Removed ${removed.deletedCount} demo users and ${posts.deletedCount} demo posts.`);
}

async function main() {
  await connectToDatabase();
  console.log(`Connected to database "${mongoose.connection.name}"\n`);
  if (process.argv.includes('--remove')) await removeDemoData();
  else await seed();
}

main()
  .catch((error: unknown) => {
    console.error('\nSeeding failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
