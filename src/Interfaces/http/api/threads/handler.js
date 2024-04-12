const AddThreadUseCase = require('../../../../Applications/use_case/threads/AddThreadUseCase');
// const GetThreadUseCase = require('../../../../Applications/use_case/threads/GetThreadUseCase');

class ThreadsHandler {
  constructor(container) {
    this._container = container;

    this.postThreadHandler = this.postThreadHandler.bind(this);
    // this.getThreadDetailsHandler = this.getThreadDetailsHandler.bind(this);
  }

  async postThreadHandler(request, h) {
    const addThreadUseCase = this._container.getInstance(AddThreadUseCase.name);
    const { id: owner } = request.auth.credentials;
    const useCasePayload = {
      title: request.payload.title,
      body: request.payload.body,
      owner,
    };

    const addedThread = await addThreadUseCase.execute(useCasePayload);

    const response = h.response({
      status: 'success',
      data: {
        addedThread,
      },
    });
    response.code(201);
    return response;
  }

  // async getThreadDetailsHandler(request, h) {
  //   const getDetailThreadUseCase = this._container.getInstance(GetThreadUseCase.name);
  //   const { threadId } = request.params;
  //   const thread = await getDetailThreadUseCase.execute(threadId);

  //   const response = h.response({
  //     status: 'success',
  //     data: {
  //       thread,
  //     },
  //   });
  //   response.code(201);
  //   return response;
  // }
}

module.exports = ThreadsHandler;
