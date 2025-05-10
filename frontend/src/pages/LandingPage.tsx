import type React from "react"
import { Link } from "react-router-dom"
import LandingLayout from "../components/layout/LandingLayout"
import Button from "../components/ui/Button"

const LandingPage: React.FC = () => {
  return (
    <LandingLayout>
      {/* Hero Section */}
      <section className="bg-primary bg-opacity-10 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="lg:grid lg:grid-cols-12 lg:gap-8">
            <div className="sm:text-center md:max-w-2xl md:mx-auto lg:col-span-6 lg:text-left">
              <h1 className="text-4xl tracking-tight font-extrabold text-gray-900 sm:text-5xl md:text-6xl">
                <span className="block">Simplifica tus</span>
                <span className="block text-primary">Declaraciones de IVA</span>
              </h1>
              <p className="mt-3 text-base text-gray-700 sm:mt-5 sm:text-lg sm:max-w-xl sm:mx-auto md:mt-5 md:text-xl lg:mx-0">
                FacturaSimplePY extrae automáticamente los datos de tus facturas y prepara tus declaraciones mensuales
                de IVA para la DNIT en Paraguay.
              </p>
              <div className="mt-8 sm:max-w-lg sm:mx-auto sm:text-center lg:text-left lg:mx-0">
                <Link to="/register">
                  <Button variant="primary" size="lg">
                    Comenzar Ahora
                  </Button>
                </Link>
                <Link to="/login" className="ml-4">
                  <Button variant="outline" size="lg">
                    Iniciar Sesión
                  </Button>
                </Link>
              </div>
            </div>
            <div className="mt-12 relative sm:max-w-lg sm:mx-auto lg:mt-0 lg:max-w-none lg:mx-0 lg:col-span-6 lg:flex lg:items-center">
              <div className="relative mx-auto w-full rounded-lg shadow-lg lg:max-w-md">
                <img className="w-full" src="/images/hero-image.svg" alt="Dashboard de FacturaSimplePY" />
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* How it Works Section */}
      <section id="como-funciona" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Cómo Funciona</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
              Tres simples pasos para simplificar tus declaraciones de IVA
            </p>
          </div>

          <div className="mt-16">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-3">
              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-white text-2xl font-bold mx-auto">
                  1
                </div>
                <h3 className="mt-6 text-xl font-medium text-gray-900">Sube tus Facturas</h3>
                <p className="mt-2 text-base text-gray-500">
                  Simplemente sube las imágenes o PDFs de tus facturas a través de nuestra plataforma.
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-white text-2xl font-bold mx-auto">
                  2
                </div>
                <h3 className="mt-6 text-xl font-medium text-gray-900">Extracción Automática</h3>
                <p className="mt-2 text-base text-gray-500">
                  Nuestra IA extrae automáticamente todos los datos relevantes de tus facturas.
                </p>
              </div>

              <div className="text-center">
                <div className="flex items-center justify-center h-16 w-16 rounded-full bg-primary text-white text-2xl font-bold mx-auto">
                  3
                </div>
                <h3 className="mt-6 text-xl font-medium text-gray-900">Genera tu Declaración</h3>
                <p className="mt-2 text-base text-gray-500">
                  Descarga un archivo Excel listo para presentar a la DNIT con todos los datos organizados.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section id="beneficios" className="py-16 bg-gray-lighter">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Beneficios</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
              Ahorra tiempo y reduce errores en tus declaraciones de IVA
            </p>
          </div>

          <div className="mt-16">
            <div className="grid grid-cols-1 gap-8 md:grid-cols-2 lg:grid-cols-3">
              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 8v4l3 3m6-3a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Ahorra Tiempo</h3>
                <p className="mt-2 text-base text-gray-500">
                  Reduce el tiempo dedicado a la carga manual de datos de facturas en hasta un 90%.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 12l2 2 4-4m6 2a9 9 0 11-18 0 9 9 0 0118 0z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Minimiza Errores</h3>
                <p className="mt-2 text-base text-gray-500">
                  Elimina errores de transcripción manual y validación automática de RUC.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Reduce Costos</h3>
                <p className="mt-2 text-base text-gray-500">
                  Ahorra en costos administrativos y evita multas por errores en declaraciones.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Reportes Detallados</h3>
                <p className="mt-2 text-base text-gray-500">
                  Obtén resúmenes claros de tus compras y ventas para cada período fiscal.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M12 15v2m-6 4h12a2 2 0 002-2v-6a2 2 0 00-2-2H6a2 2 0 00-2 2v6a2 2 0 002 2zm10-10V7a4 4 0 00-8 0v4h8z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Seguridad Garantizada</h3>
                <p className="mt-2 text-base text-gray-500">
                  Tus datos están protegidos con los más altos estándares de seguridad.
                </p>
              </div>

              <div className="bg-white rounded-lg shadow-sm p-6">
                <div className="text-primary mb-4">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-8 w-8"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth={2}
                      d="M4 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2V6zM14 6a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2V6zM4 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2H6a2 2 0 01-2-2v-2zM14 16a2 2 0 012-2h2a2 2 0 012 2v2a2 2 0 01-2 2h-2a2 2 0 01-2-2v-2z"
                    />
                  </svg>
                </div>
                <h3 className="text-lg font-medium text-gray-900">Acceso desde Cualquier Lugar</h3>
                <p className="mt-2 text-base text-gray-500">
                  Accede a tu cuenta desde cualquier dispositivo, en cualquier momento.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Pricing Section */}
      <section id="precios" className="py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Planes y Precios</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">
              Elige el plan que mejor se adapte a tus necesidades
            </p>
          </div>

          <div className="mt-16 grid grid-cols-1 gap-8 md:grid-cols-3">
            {/* Basic Plan */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <h3 className="text-2xl font-medium text-gray-900">Básico</h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-5xl font-extrabold text-primary">Gs 150.000</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/mes</span>
                </div>
                <p className="mt-5 text-lg text-gray-500">Ideal para pequeños contribuyentes</p>
              </div>
              <div className="px-6 pt-6 pb-8">
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Hasta 50 facturas por mes</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Extracción automática de datos</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Generación de Excel para DNIT</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Soporte por email</p>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link to="/register">
                    <Button variant="primary" fullWidth>
                      Comenzar
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Pro Plan */}
            <div className="bg-white rounded-lg shadow-lg overflow-hidden border-2 border-primary">
              <div className="p-6">
                <h3 className="text-2xl font-medium text-gray-900">Profesional</h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-5xl font-extrabold text-primary">Gs 300.000</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/mes</span>
                </div>
                <p className="mt-5 text-lg text-gray-500">Para empresas en crecimiento</p>
              </div>
              <div className="px-6 pt-6 pb-8">
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Hasta 200 facturas por mes</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Extracción automática de datos</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Generación de Excel para DNIT</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Soporte prioritario</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Reportes avanzados</p>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link to="/register">
                    <Button variant="primary" fullWidth>
                      Comenzar
                    </Button>
                  </Link>
                </div>
              </div>
            </div>

            {/* Enterprise Plan */}
            <div className="bg-white rounded-lg shadow-sm overflow-hidden">
              <div className="p-6">
                <h3 className="text-2xl font-medium text-gray-900">Empresarial</h3>
                <div className="mt-4 flex items-baseline">
                  <span className="text-5xl font-extrabold text-primary">Gs 500.000</span>
                  <span className="ml-1 text-xl font-medium text-gray-500">/mes</span>
                </div>
                <p className="mt-5 text-lg text-gray-500">Para grandes empresas</p>
              </div>
              <div className="px-6 pt-6 pb-8">
                <ul className="space-y-4">
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Facturas ilimitadas</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Extracción automática de datos</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Generación de Excel para DNIT</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">Soporte 24/7</p>
                  </li>
                  <li className="flex items-start">
                    <div className="flex-shrink-0">
                      <svg
                        className="h-6 w-6 text-green-500"
                        xmlns="http://www.w3.org/2000/svg"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                        aria-hidden="true"
                      >
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <p className="ml-3 text-base text-gray-700">API para integración</p>
                  </li>
                </ul>
                <div className="mt-8">
                  <Link to="/register">
                    <Button variant="primary" fullWidth>
                      Comenzar
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* FAQ Section */}
      <section id="faq" className="py-16 bg-gray-lighter">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-gray-900 sm:text-4xl">Preguntas Frecuentes</h2>
            <p className="mt-4 max-w-2xl text-xl text-gray-500 mx-auto">Respuestas a las preguntas más comunes</p>
          </div>

          <div className="mt-12 max-w-3xl mx-auto">
            <dl className="space-y-6">
              <div className="bg-white p-6 rounded-lg shadow-sm">
                <dt className="text-lg font-medium text-gray-900">¿Qué sucede si el RUC no coincide con mi factura?</dt>
                <dd className="mt-2 text-base text-gray-500">
                  Si el RUC de la factura no coincide con tu RUC (ni como emisor ni como adquiriente), el sistema
                  marcará la factura como "RUC no coincidente" y no la incluirá en tus declaraciones. Podrás ver estas
                  facturas en una sección separada y decidir si deseas eliminarlas.
                </dd>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <dt className="text-lg font-medium text-gray-900">¿Qué formatos de facturas puedo subir?</dt>
                <dd className="mt-2 text-base text-gray-500">
                  Puedes subir imágenes en formato JPG, PNG o documentos PDF. Asegúrate de que la imagen sea clara y
                  legible para obtener mejores resultados en la extracción de datos.
                </dd>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <dt className="text-lg font-medium text-gray-900">¿Cómo se genera el archivo Excel para la DNIT?</dt>
                <dd className="mt-2 text-base text-gray-500">
                  El sistema agrupa automáticamente tus facturas por período fiscal (mes y año) y genera un archivo
                  Excel con el formato requerido por la DNIT, separando compras y ventas, y calculando los totales de
                  IVA correspondientes.
                </dd>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <dt className="text-lg font-medium text-gray-900">
                  ¿Qué hago si la IA no extrae correctamente los datos?
                </dt>
                <dd className="mt-2 text-base text-gray-500">
                  Puedes editar manualmente los datos extraídos de cualquier factura. El sistema te mostrará la imagen
                  original junto a los campos editables para que puedas corregir cualquier error.
                </dd>
              </div>

              <div className="bg-white p-6 rounded-lg shadow-sm">
                <dt className="text-lg font-medium text-gray-900">¿Mis datos están seguros?</dt>
                <dd className="mt-2 text-base text-gray-500">
                  Sí, utilizamos encriptación de extremo a extremo y seguimos las mejores prácticas de seguridad para
                  proteger tus datos. No compartimos tu información con terceros y solo la utilizamos para los fines
                  específicos del servicio.
                </dd>
              </div>
            </dl>
          </div>
        </div>
      </section>

      {/* CTA Section */}
      <section className="py-16 bg-primary">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <h2 className="text-3xl font-extrabold text-white sm:text-4xl">
              Simplifica tus declaraciones de IVA hoy mismo
            </h2>
            <p className="mt-4 max-w-2xl text-xl text-white opacity-80 mx-auto">
              Únete a cientos de contribuyentes que ya están ahorrando tiempo y evitando errores
            </p>
            <div className="mt-8">
              <Link to="/register">
                <Button variant="outline" size="lg" className="bg-white text-primary border-white hover:bg-gray-100">
                  Comenzar Ahora
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </section>
    </LandingLayout>
  )
}

export default LandingPage
