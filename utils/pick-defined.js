'use strict';

// devuelve solo las claves indicadas que llegaron con valor, para no pisar datos con undefined en un update parcial
function pickDefined(data, fields) {
  return Object.fromEntries(fields.filter((f) => data[f] !== undefined).map((f) => [f, data[f]]));
}

module.exports = pickDefined;
