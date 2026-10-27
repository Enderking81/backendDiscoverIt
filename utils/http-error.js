'use strict';

// error con código HTTP: los services lo lanzan y el error-handler lo convierte en respuesta JSON
class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}

module.exports = HttpError;
