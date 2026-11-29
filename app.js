'use strict';
const path = require('path');
const fs = require('fs');
const express = require('express');
const cors = require('cors');
const morgan = require('morgan');
const swaggerUi = require('swagger-ui-express');
const YAML = require('yaml');
const { corsOrigin, nodeEnv } = require('./config/env');
const apiRoutes = require('./routes');
const errorHandler = require('./middlewares/error-handler');

// la app se exporta sin levantar el servidor: bin/www la escucha y los tests la usan directo con supertest
const app = express();

app.disable('x-powered-by');
// en Render hay un proxy delante: sin esto todos los clientes parecerían tener la misma IP y el límite de intentos no distinguiría a nadie
app.set('trust proxy', 1);

app.use(cors({ origin: corsOrigin }));
app.use(express.json());
if (nodeEnv !== 'test') app.use(morgan('dev'));

app.use('/api', apiRoutes);

// documentación interactiva de la API (OpenAPI 3)
const openApiDoc = YAML.parse(fs.readFileSync(path.join(__dirname, 'docs', 'openapi.yaml'), 'utf8'));
app.use('/api-docs', swaggerUi.serve, swaggerUi.setup(openApiDoc));

app.use((req, res) => {
  res.status(404).json({ error: `Ruta ${req.method} ${req.path} no encontrada` });
});

// middleware de errores global: va al final para capturar lo que lancen las rutas
app.use(errorHandler);

module.exports = app;
