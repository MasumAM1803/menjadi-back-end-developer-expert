const CommentRepository = require('../../../../Domains/comments/CommentRepository');
const ThreadRepository = require('../../../../Domains/threads/ThreadRepository');
const GetThreadUseCase = require('../GetThreadUseCase');

describe('GetThreadUseCase', () => {
  it('should orchestrating the get thread action correctly', async () => {
    const useCasePayload = {
      threadId: 'thread-123',
    };

    const mockThreadRepository = new ThreadRepository();
    const mockCommentRepository = new CommentRepository();

    mockThreadRepository.checkAvailabilityThread = jest.fn()
      .mockImplementation(() => Promise.resolve());

    mockThreadRepository.getThreadById = jest.fn()
      .mockImplementation(() => Promise.resolve({
        id: 'thread-123',
        title: 'lorem ipsum',
        body: 'lorem ipsum do equas',
        date: '2024-04-14 11:25:30.561463',
        username: 'abdul123',
      }));

    mockCommentRepository.getCommentById = jest.fn()
      .mockImplementation(() => Promise.resolve([
        {
          id: 'comment-123',
          username: 'abdul123',
          date: '2024-04-14 11:25:30.561463',
          content: 'lorem ipsum',
          is_deleted: 0,
        }]));

    const detailThread = new GetThreadUseCase({
      threadRepository: mockThreadRepository,
      commentRepository: mockCommentRepository,
    });

    const thread = await detailThread.execute(useCasePayload);

    expect(mockThreadRepository.getThreadById)
      .toHaveBeenCalledWith(useCasePayload.threadId);
    expect(mockCommentRepository.getCommentById)
      .toHaveBeenCalledWith(useCasePayload.threadId);
    expect(thread).toStrictEqual({
      id: 'thread-123',
      title: 'lorem ipsum',
      body: 'lorem ipsum do equas',
      date: '2024-04-14 11:25:30.561463',
      username: 'abdul123',
      comments: [
        {
          id: 'comment-123',
          username: 'abdul123',
          date: '2024-04-14 11:25:30.561463',
          content: 'lorem ipsum',
        },
      ],
    });
  });
});
