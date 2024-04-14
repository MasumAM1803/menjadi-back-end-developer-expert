const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');
const pool = require('../../database/postgres/pool');
const NewComment = require('../../../Domains/comments/entities/NewComment');
const AddedComment = require('../../../Domains/comments/entities/AddedComment');
const CommentRepositoryPostgres = require('../CommentRepositoryPostgres');
const ThreadsTableTestHelper = require('../../../../tests/ThreadsTableTestHelper');
const UsersTableTestHelper = require('../../../../tests/UsersTableTestHelper');
const NotFoundError = require('../../../Commons/exceptions/NotFoundError');
const UserRepositoryPostgres = require('../UserRepositoryPostgres');
const AuthorizationError = require('../../../Commons/exceptions/AuthorizationError');
const ThreadRepositoryPostgres = require('../ThreadRepositoryPostgres');

describe('CommentRepositoryPostgres', () => {
  afterEach(async () => {
    await UsersTableTestHelper.cleanTable();
    await ThreadsTableTestHelper.cleanTable();
    await CommentsTableTestHelper.cleanTable();
  });

  afterAll(async () => {
    await pool.end();
  });

  describe('addComment function', () => {
    it('should persist new comment and return added comment correctly', async () => {
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', body: 'lorem ipsum', owner: 'user-123' });

      // Arrange
      const newComment = new NewComment({
        content: 'lorem ipsum',
        threadId: 'thread-123',
        owner: 'user-123',
      });
      const fakeIdGenerator = () => '123'; // stub!
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool, fakeIdGenerator);

      // Action
      const addedComment = await commentRepositoryPostgres.addComment(newComment);
      const comment = await CommentsTableTestHelper.findCommentsById('comment-123');

      // Assert
      expect(addedComment).toStrictEqual(new AddedComment({
        id: 'comment-123',
        content: 'lorem ipsum',
        owner: 'user-123',
      }));
      expect(comment).toHaveLength(1);
    });
  });

  describe('checkAvailabilityComment function', () => {
    it('should throw NotFoundError if comment not available', async () => {
      // Arrange
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool, {});
      const commentId = '123';

      // Assert
      await expect(commentRepositoryPostgres.checkAvailabilityComment(commentId))
        .rejects.toThrow(NotFoundError);
    });

    it('should not throw InvariantError when comment available', async () => {
      // Arrange
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', body: 'lorem ipsum', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123', content: 'lorem ipsum', thread: 'thread-123', owner: 'user-123',
      });

      // Action & Assert
      await expect(commentRepositoryPostgres.checkAvailabilityComment('comment-123'))
        .resolves.not.toThrow(NotFoundError);
    });
  });

  describe('verifyCommentOwner function', () => {
    it('should throw AuthorizationError if the comment not the owner', async () => {
      // Arrange
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await UsersTableTestHelper.addUser({ id: 'user-1234', username: 'abdul1234' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', body: 'lorem ipsum', owner: 'user-123' });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123', content: 'lorem ipsum', thread: 'thread-123', owner: 'user-123',
      });
      const comment = 'comment-123';
      const owner = 'user-1234';

      // Action & Assert
      await expect(commentRepositoryPostgres.verifyCommentOwner(comment, owner))
        .rejects.toThrow(AuthorizationError);
    });

    it('should not throw AuthorizationError if this comment is the owner', async () => {
      // Arrange
      const comment = 'comment-123';
      const owner = 'user-1234';
      const commentRepositoryPostgres = new CommentRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: owner, username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({ id: 'thread-123', body: 'lorem ipsum', owner });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123', content: 'lorem ipsum', threadId: 'thread-123', owner,
      });
      // Action & Assert
      await expect(commentRepositoryPostgres.verifyCommentOwner(comment, owner))
          .resolves.not.toThrow(AuthorizationError);
    });
  });

  describe('deleteComment function', () => {
    it('should soft delete comment from database', async () => {
      // Arrange
      const commentRepository = new CommentRepositoryPostgres(pool, {});
      const owner = 'user-123';
      const threadId = 'user-123';
      await UsersTableTestHelper.addUser({ id: owner, username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({ id: threadId, body: 'lorem ipsum', owner });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123', content: 'lorem ipsum', threadId, owner,
      });

      // Action
      await commentRepository.deleteComment('comment-123');
      const comment = await CommentsTableTestHelper.checkCommentIsDeletedById('comment-123');

      // Assert
      expect(comment).toEqual(true);
    });
  });

  describe('getCommentById function', () => {
    it('should get comment by id', async () => {
      // Arrange
      const commentRepository = new CommentRepositoryPostgres(pool, {});
      await UsersTableTestHelper.addUser({ id: 'user-123', username: 'abdul123' });
      await ThreadsTableTestHelper.addThread({
        id: 'thread-123', title: 'lorem ipsum', body: 'lorem ipsum do equas', owner: 'user-123',
      });
      await CommentsTableTestHelper.addComment({
        id: 'comment-123', content: 'lorem ipsum', threadId: 'thread-123', owner: 'user-123',
      });
      // Action
      const comments = await commentRepository.getCommentById('thread-123');

      // Assert
      expect(Array.isArray(comments)).toBe(true);
      expect(comments[0].id).toEqual('comment-123');
      expect(comments[0].content).toEqual('lorem ipsum');
      expect(comments[0].username).toEqual('abdul123');
      expect(comments[0].date).toBeDefined();
    });
  });
});
