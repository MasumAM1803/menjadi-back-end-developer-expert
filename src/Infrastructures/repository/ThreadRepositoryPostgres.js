// const NotFoundError = require('../../Commons/exceptions/NotFoundError');
const ThreadRepository = require('../../Domains/threads/ThreadRepository');
const AddedThread = require('../../Domains/threads/entities/AddedThread');

class ThreadRepositoryPostgres extends ThreadRepository {
  constructor(pool, idGenerator) {
    super();
    this._pool = pool;
    this._idGenerator = idGenerator;
  }

  async addThread(thread) {
    const { title, body, owner } = thread;
    const id = `thread-${this._idGenerator()}`;

    const query = {
      text: 'INSERT INTO threads VALUES($1, $2, $3, $4) Returning id, title, owner',
      values: [id, title, body, owner],
    };

    const result = await this._pool.query(query);

    return new AddedThread({
      id: result.rows[0].id,
      title: result.rows[0].title,
      owner: result.rows[0].owner,
    });

    // return new AddedThread({ ...result.rows[0] });
  }

  // async checkAvailabilityThread(threadId) {
  //   const query = {
  //     text: 'SELECT * FROM threads WHERE id = $1',
  //     values: [threadId],
  //   };

  //   const result = await this._pool.query(query);

  //   if (result.rows.length === 0) {
  //     throw new NotFoundError('thread tidak ditemukan di database');
  //   }
  // }

  // async getThreadById(threadId) {
  //   const query = {
  //     text: 'SELECT * FROM threads WHERE id = $1',
  //     values: [threadId],
  //   };

  //   const result = await this._pool.query(query);

  //   if (!result.rowCount) {
  //     throw new NotFoundError('thread not found');
  //   }

  //   const thread = result.rows[0];

  //   return thread;
  // }
}

module.exports = ThreadRepositoryPostgres;
