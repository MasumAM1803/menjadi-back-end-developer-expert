const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const pool = require('../../database/postgres/pool');
const NewThread = require('../../../Domains/threads/entities/NewThread');
const AddedThread = require('../../../Domains/threads/entities/AddedThread');
const ThreadRepositoryPostgres = require('../ThreadRepositoryPostgres');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');

describe('ThreadRepositoryPostgres', () => {
  afterEach(async () => {
    await ThreadsTableTestHelper.cleanTable();
    await UsersTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('addThread function', () => {
    it('should persist new thread and return added thread correctly', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });

      // Arrange
      const newThread = new NewThread({
        title: 'lorem ipsum',
        body: 'lorem ipsum do equas',
        owner: 'user-123',
      });
      const fakeIdGenerator = () => '123'; // stub!
      const threadRepositoryPostgres = new ThreadRepositoryPostgres(pool, fakeIdGenerator);

      // Action
      const addedThread = await threadRepositoryPostgres.addThread(newThread);
      const thread = await ThreadsTableTestHelper.findThreadsById('thread-123');

      // Assert
      expect(addedThread).toStrictEqual(new AddedThread({
        id: 'thread-123',
        title: 'lorem ipsum',
        owner: 'user-123',
      }));
      expect(thread).toHaveLength(1);
    });
  });

  describe('checkAvailabilityThread function', () => {
    it('should throw NotFoundError when thread not available', async () => {
      // Arrange
      const threadRepository = new ThreadRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });

      // Assert
      await expect(threadRepository.checkAvailabilityThread('thread-123')).rejects.toThrow(NotFoundError);
    });
    it('should not throw NotFoundError when thread available', async () => {
      // Arrange
      const threadRepository = new ThreadRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({
        id: 'thread-123', title: 'lorem ipsum', body: 'lorem ipsum do equas', owner: 'user-123',
      });

      // Assert
      await expect(threadRepository.checkAvailabilityThread('thread-123')).resolves.not.toThrow(NotFoundError);
    });
  });

  describe('getThreadById function', () => {
    it('should throw NotFoundError when thread not available', async () => {
      // Arrange
      const threadRepository = new ThreadRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({
        id: 'thread-123', title: 'lorem ipsum', body: 'lorem ipsum do equas', owner: 'user-123',
      });

      // Assert
      await expect(threadRepository.getThreadById('thread-1234')).rejects.toThrow(NotFoundError);
    });
    
    it('should get thread by id', async () => {
      // Arrange
      const threadRepository = new ThreadRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({
        id: 'thread-123', title: 'lorem ipsum', body: 'lorem ipsum do equas', owner: 'user-123',
      });
      // Action
      const thread = await threadRepository.getThreadById('thread-123');

      // Assert
      expect(thread.id).toEqual('thread-123');
      expect(thread.title).toEqual('lorem ipsum');
      expect(thread.body).toEqual('lorem ipsum do equas');
      expect(thread.username).toEqual('abdul123');
    });
  });
});
