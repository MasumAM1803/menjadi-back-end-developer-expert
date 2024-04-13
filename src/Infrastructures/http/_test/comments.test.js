const CommentsTableTestHelper = require('../../../../tests/CommentsTableTestHelper');
const pool = require('../../database/postgres/pool');
const container = require('../../container');
const createServer = require('../createServer');

describe('/threads/{threadId}/comments endpoint', () => {
  afterAll(async () => {
    await pool.end();
  });

  afterEach(async () => {
    await CommentsTableTestHelper.cleanTable();
  });

  describe('when POST /threads/{threadId}/comments', () => {
    it('should response 401 if payload not access token', async () => {
      // Arrange
      const server = await createServer(container);
      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads/thread-123/comments',
        payload: {},
      });

      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(401);
      expect(responseJson.error).toEqual('Unauthorized');
      expect(responseJson.message).toEqual('Missing authentication');
    });

    it('should response 400 if payload not contain needed property', async () => {
      // Arrange
      const loginPayload = {
        username: 'abdul123',
        password: 'qwerty123',
      };

      const server = await createServer(container);

      await server.inject({
        method: 'POST',
        url: '/users',
        payload: {
          username: 'abdul123',
          password: 'qwerty123',
          fullname: 'AbdulMatin',
        },
      });

      const authentication = await server.inject({
        method: 'POST',
        url: '/authentications',
        payload: loginPayload,
      });

      const responseAuth = JSON.parse(authentication.payload);
      // Action
      const thread = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: {
          title: 'lorem ipsum',
          body: 'lorem ipsum do equas',
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const threadResponse = JSON.parse(thread.payload);

      // Action
      const response = await server.inject({
        method: 'POST',
        url: `/threads/${threadResponse.data.addedThread.id}/comments`,
        payload: {},
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(400);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('tidak dapat membuat comment baru karena properti yang dibutuhkan tidak ada');
    });

    it('should response 400 if not meet data type specification', async () => {
      const loginPayload = {
        username: 'abdul123',
        password: 'qwerty123',
      };

      const server = await createServer(container);

      await server.inject({
        method: 'POST',
        url: '/users',
        payload: {
          username: 'abdul123',
          password: 'qwerty123',
          fullname: 'AbdulMatin',
        },
      });

      const authentication = await server.inject({
        method: 'POST',
        url: '/authentications',
        payload: loginPayload,
      });

      const responseAuth = JSON.parse(authentication.payload);

      // Action
      const thread = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: {
          title: 'lorem ipsum',
          body: 'lorem ipsum do equas',
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const threadResponse = JSON.parse(thread.payload);
      // Action
      const response = await server.inject({
        method: 'POST',
        url: `/threads/${threadResponse.data.addedThread.id}/comments`,
        payload: {
          content: 123,
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(400);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('tidak dapat membuat comment baru karena tipe data tidak sesuai');
    });

    it('should response 404 if thread id not valid', async () => {
      const loginPayload = {
        username: 'abdul123',
        password: 'qwerty123',
      };

      const server = await createServer(container);

      await server.inject({
        method: 'POST',
        url: '/users',
        payload: {
          username: 'abdul123',
          password: 'qwerty123',
          fullname: 'AbdulMatin',
        },
      });

      const authentication = await server.inject({
        method: 'POST',
        url: '/authentications',
        payload: loginPayload,
      });

      const responseAuth = JSON.parse(authentication.payload);
      // Action
      const response = await server.inject({
        method: 'POST',
        url: '/threads/123/comments',
        payload: {
          content: 'lorem ipsum',
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(404);
      expect(responseJson.status).toEqual('fail');
      expect(responseJson.message).toEqual('thread tidak ditemukan di database');
    });

    it('should response 201 and new comment', async () => {
      const loginPayload = {
        username: 'abdul123',
        password: 'qwerty123',
      };

      const server = await createServer(container);

      await server.inject({
        method: 'POST',
        url: '/users',
        payload: {
          username: 'abdul123',
          password: 'qwerty123',
          fullname: 'AbdulMatin',
        },
      });

      const authentication = await server.inject({
        method: 'POST',
        url: '/authentications',
        payload: loginPayload,
      });

      const responseAuth = JSON.parse(authentication.payload);

      // Action
      const thread = await server.inject({
        method: 'POST',
        url: '/threads',
        payload: {
          title: 'lorem ipsum',
          body: 'lorem ipsum do equas',
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const threadResponse = JSON.parse(thread.payload);

      // Action
      const response = await server.inject({
        method: 'POST',
        url: `/threads/${threadResponse.data.addedThread.id}/comments`,
        payload: {
          content: 'lorem ipsum',
        },
        headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
      });

      const responseJson = JSON.parse(response.payload);
      expect(response.statusCode).toEqual(201);
      expect(responseJson.status).toEqual('success');
      expect(responseJson.data.addedComment.content).toEqual('lorem ipsum');
    });
  });

  // describe('when GET /comments/{threadId}', () => {
  //   it('should response 404 when thread not valid', async () => {
  //     const loginPayload = {
  //       username: 'abdul123',
  //       password: 'qwerty123',
  //     };

  //     const server = await createServer(container);

  //     await server.inject({
  //       method: 'POST',
  //       url: '/users',
  //       payload: {
  //         username: 'abdul123',
  //         password: 'qwerty123',
  //         fullname: 'AbdulMatin',
  //       },
  //     });

  //     const authentication = await server.inject({
  //       method: 'POST',
  //       url: '/authentications',
  //       payload: loginPayload,
  //     });

  //     const responseAuth = JSON.parse(authentication.payload);

  //     // Action
  //     const response = await server.inject({
  //       method: 'GET',
  //       url: '/comments/xxxx',
  //       headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
  //     });

  //     const responseJson = JSON.parse(response.payload);
  //     expect(response.statusCode).toEqual(404);
  //     expect(responseJson.status).toEqual('fail');
  //     expect(responseJson.message).toEqual('thread tidak ditemukan di database');
  //   });

  //   it('should response 200 and return detail thread', async () => {
  //     const loginPayload = {
  //       username: 'abdul123',
  //       password: 'qwerty123',
  //     };

  //     const server = await createServer(container);

  //     await server.inject({
  //       method: 'POST',
  //       url: '/users',
  //       payload: {
  //         username: 'abdul123',
  //         password: 'qwerty123',
  //         fullname: 'AbdulMatin',
  //       },
  //     });

  //     const authentication = await server.inject({
  //       method: 'POST',
  //       url: '/authentications',
  //       payload: loginPayload,
  //     });

  //     const responseAuth = JSON.parse(authentication.payload);

  //     const thread = await server.inject({
  //       method: 'POST',
  //       url: '/comments',
  //       payload: {
  //         title: 'sebuah thread',
  //         body: 'lorem ipsum dolorr sit amet',
  //       },
  //       headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
  //     });

  //     const threadResponse = JSON.parse(thread.payload);

  //     // Action
  //     const response = await server.inject({
  //       method: 'GET',
  //       url: `/comments/${threadResponse.data.addedComment.id}`,
  //       headers: { Authorization: `Bearer ${responseAuth.data.accessToken}` },
  //     });

  //     const responseJson = JSON.parse(response.payload);
  //     expect(response.statusCode).toEqual(200);
  //     expect(responseJson.status).toEqual('success');
  //     expect(responseJson.data.thread.id).toEqual(threadResponse.data.addedComment.id);
  //     expect(responseJson.data.thread.title).toEqual('sebuah thread');
  //     expect(responseJson.data.thread.body).toEqual('lorem ipsum dolorr sit amet');
  //     expect(responseJson.data.thread.username).toEqual('abdul123');
  //     expect(Array.isArray(responseJson.data.thread.comments)).toBe(true);
  //   });
  // });
});
