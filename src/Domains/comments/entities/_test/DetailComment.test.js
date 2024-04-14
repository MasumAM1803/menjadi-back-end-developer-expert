const DetailComment = require('../DetailComment');

describe('a DetailComment entities', () => {
  it('should throw error when payload did not contain needed property', () => {
    const payload = {};

    expect(() => new DetailComment(payload)).toThrowError('DETAIL_COMMENT.NOT_CONTAIN_NEEDED_PROPERTY');
  });

  it('should throw error when payload did not meet data type specification', () => {
    const payload = {
      comments: true,
    };

    expect(() => new DetailComment(payload)).toThrowError('DETAIL_COMMENT.NOT_MEET_DATA_TYPE_SPECIFICATION');
  });

  it('should create new thread object correctly', () => {
    const payload = {
      comments: [
        {
          id: 'comment-123',
          username: 'abdul123',
          date: '2024-04-14 11:25:30.561463',
          content: 'lorem ipsum',
          is_deleted: 0,
        },
      ],
    };

    const { comments } = new DetailComment(payload);

    expect(comments).toEqual([
      {
        id: 'comment-123',
        username: 'abdul123',
        date: '2024-04-14 11:25:30.561463',
        content: 'lorem ipsum',
      },
    ]);
  });
});
