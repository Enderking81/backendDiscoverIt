// variables de entorno propias de los tests: no dependen del .env de cada máquina
process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'secreto-solo-para-tests';
