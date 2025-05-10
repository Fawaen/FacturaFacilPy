# FacturaSimplePY

FacturaSimplePY es una aplicación SaaS que ayuda a los usuarios en Paraguay a simplificar sus declaraciones mensuales de IVA a la DNIT. La aplicación permite cargar imágenes de facturas, extraer datos automáticamente mediante IA, almacenar y validar los datos, agrupar facturas por período fiscal y generar archivos Excel para la DNIT.

## Características Principales

- Carga de facturas (imágenes JPG, PNG o PDF)
- Extracción automática de datos mediante IA
- Validación de RUC
- Gestión de facturas por período fiscal
- Generación de archivos Excel para la DNIT
- Interfaz de usuario intuitiva y responsiva

## Estructura del Proyecto

El proyecto está dividido en dos partes principales:

- **Backend**: API RESTful desarrollada con FastAPI y PostgreSQL
- **Frontend**: Aplicación web desarrollada con React y TypeScript

## Requisitos Previos

Para ejecutar el proyecto localmente, necesitarás:

- Node.js (v14 o superior)
- Python (v3.9 o superior)
- PostgreSQL (v13 o superior)
- Docker y Docker Compose (opcional, para ejecución con contenedores)

## Configuración Local

### Backend

1. Navega al directorio del backend:
   \`\`\`bash
   cd backend
   \`\`\`

2. Crea un entorno virtual de Python:
   \`\`\`bash
   python -m venv venv
   source venv/bin/activate  # En Windows: venv\Scripts\activate
   \`\`\`

3. Instala las dependencias:
   \`\`\`bash
   pip install -r requirements.txt
   \`\`\`

4. Configura las variables de entorno (crea un archivo `.env` en el directorio `backend`):
   \`\`\`
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres
   POSTGRES_HOST=localhost
   POSTGRES_PORT=5432
   POSTGRES_DB=facturasimplepy
   SECRET_KEY=supersecretkey
   OPENAI_API_KEY=your_openai_api_key  # Si utilizas OpenAI para la extracción de datos
   \`\`\`

5. Inicia el servidor:
   \`\`\`bash
   uvicorn app.main:app --host 0.0.0.0 --port 8000 --reload
   \`\`\`

### Frontend

1. Navega al directorio del frontend:
   \`\`\`bash
   cd frontend
   \`\`\`

2. Instala las dependencias:
   \`\`\`bash
   npm install
   \`\`\`

3. Configura las variables de entorno (crea un archivo `.env` en el directorio `frontend`):
   \`\`\`
   REACT_APP_API_URL=http://localhost:8000/api/v1
   \`\`\`

4. Inicia el servidor de desarrollo:
   \`\`\`bash
   npm start
   \`\`\`

5. Abre tu navegador y visita `http://localhost:3000`

## Configuración con Docker

Para ejecutar todo el proyecto utilizando Docker:

1. Asegúrate de tener Docker y Docker Compose instalados en tu sistema.

2. Crea un archivo `.env` en el directorio raíz del proyecto con las siguientes variables:
   \`\`\`
   POSTGRES_USER=postgres
   POSTGRES_PASSWORD=postgres
   POSTGRES_DB=facturasimplepy
   SECRET_KEY=supersecretkey
   REACT_APP_API_URL=http://localhost:8000/api/v1
   OPENAI_API_KEY=your_openai_api_key  # Si utilizas OpenAI para la extracción de datos
   \`\`\`

3. Ejecuta Docker Compose:
   \`\`\`bash
   docker-compose up -d
   \`\`\`

4. Abre tu navegador y visita:
   - Frontend: `http://localhost:3000`
   - Backend API docs: `http://localhost:8000/docs`

## Implementación de la IA para Extracción de Datos

La funcionalidad de extracción de datos de facturas está integrada directamente en la aplicación FastAPI. Para implementar tu propia lógica de extracción con IA:

1. Modifica el archivo `backend/app/services/ai_service.py` para integrar el modelo de IA que prefieras (OpenAI, Gemini, Claude, etc.).

2. Asegúrate de configurar la variable de entorno correspondiente para tu API key (por defecto `OPENAI_API_KEY`).

3. Si necesitas crear endpoints adicionales para la IA, puedes agregarlos en un nuevo archivo de router, por ejemplo `backend/app/routers/ai.py`.

## Uso de la Aplicación

1. **Registro e Inicio de Sesión**:
   - Crea una cuenta con tu correo electrónico y RUC
   - Inicia sesión con tus credenciales

2. **Carga de Facturas**:
   - Navega a la sección "Cargar Facturas"
   - Arrastra y suelta tus archivos de facturas o selecciónalos desde tu dispositivo
   - Espera a que se procesen automáticamente

3. **Gestión de Facturas**:
   - Visualiza tus facturas organizadas por período fiscal
   - Revisa el estado de procesamiento de cada factura
   - Edita manualmente los datos si es necesario
   - Elimina facturas incorrectas

4. **Generación de Declaraciones**:
   - Selecciona un período fiscal
   - Revisa el resumen de compras y ventas
   - Genera y descarga el archivo Excel para la DNIT

## Solución de Problemas

### Problemas Comunes

1. **Error de conexión a la base de datos**:
   - Verifica que PostgreSQL esté en ejecución
   - Comprueba las credenciales en las variables de entorno

2. **Error de RUC no coincidente**:
   - Asegúrate de que el RUC en la factura coincida con tu RUC registrado
   - Verifica que la imagen de la factura sea clara y legible

3. **Problemas con la extracción de datos**:
   - Asegúrate de que la imagen tenga buena calidad
   - Edita manualmente los datos si la extracción automática falla

## Contribución

Si deseas contribuir al proyecto, por favor:

1. Haz un fork del repositorio
2. Crea una rama para tu característica (`git checkout -b feature/amazing-feature`)
3. Haz commit de tus cambios (`git commit -m 'Add some amazing feature'`)
4. Haz push a la rama (`git push origin feature/amazing-feature`)
5. Abre un Pull Request

## Licencia

Este proyecto está licenciado bajo la Licencia MIT - ver el archivo LICENSE para más detalles.
