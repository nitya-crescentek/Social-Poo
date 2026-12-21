// Creates the collections and indexes defined in src/server/models in the
// database named in .env.
//
//   npm run db:migrate
//
// Safe to run any number of times: it only changes what differs from the
// models. Indexes that are in the database but no longer in a model are
// dropped, so the models stay the single source of truth.
import mongoose from 'mongoose';

import { connectToDatabase } from '@/server/db';
import { PostModel } from '@/server/models/post';
import { UserModel } from '@/server/models/user';

const models = [UserModel, PostModel];

async function migrate() {
  await connectToDatabase();
  console.log(`Connected to database "${mongoose.connection.name}"\n`);

  for (const model of models) {
    await model.init(); // creates the collection and any missing indexes
    const dropped = await model.syncIndexes();
    const indexes = await model.listIndexes();

    console.log(`${model.collection.collectionName}`);
    for (const index of indexes) {
      const unique = index.unique ? '  (unique)' : '';
      console.log(`  ${index.name}${unique}`);
    }
    if (dropped.length > 0) {
      console.log(`  dropped: ${dropped.join(', ')}`);
    }
  }

  console.log('\nMigration complete.');
}

migrate()
  .catch((error: unknown) => {
    console.error('\nMigration failed:', error instanceof Error ? error.message : error);
    process.exitCode = 1;
  })
  .finally(() => mongoose.disconnect());
