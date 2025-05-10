import type React from "react"
import MainLayout from "../components/layout/MainLayout"
import Card from "../components/ui/Card"

const HelpPage: React.FC = () => {
  return (
    <MainLayout>
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Ayuda y Soporte</h1>
        <p className="text-gray-600">Encuentra respuestas a tus preguntas y aprende a usar FacturaSimplePY</p>
      </div>

      <Card className="mb-6">
        <h2 className="text-xl font-bold text-primary mb-6">Preguntas Frecuentes</h2>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              ¿Qué sucede si el RUC no coincide con mi factura?
            </h3>
            <p className="text-gray-700">
              Si el RUC de la factura no coincide con tu RUC (ni como emisor ni como adquiriente), el sistema marcará la
              factura como "RUC no coincidente" y no la incluirá en tus declaraciones. Podrás ver estas facturas en una
              sección separada y decidir si deseas eliminarlas.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">¿Qué formatos de facturas puedo subir?</h3>
            <p className="text-gray-700">
              Puedes subir imágenes en formato JPG, PNG o documentos PDF. Asegúrate de que la imagen sea clara y legible
              para obtener mejores resultados en la extracción de datos.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">¿Cómo se genera el archivo Excel para la DNIT?</h3>
            <p className="text-gray-700">
              El sistema agrupa automáticamente tus facturas por período fiscal (mes y año) y genera un archivo Excel
              con el formato requerido por la DNIT, separando compras y ventas, y calculando los totales de IVA
              correspondientes.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">
              ¿Qué hago si la IA no extrae correctamente los datos?
            </h3>
            <p className="text-gray-700">
              Puedes editar manualmente los datos extraídos de cualquier factura. El sistema te mostrará la imagen
              original junto a los campos editables para que puedas corregir cualquier error.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">¿Mis datos están seguros?</h3>
            <p className="text-gray-700">
              Sí, utilizamos encriptación de extremo a extremo y seguimos las mejores prácticas de seguridad para
              proteger tus datos. No compartimos tu información con terceros y solo la utilizamos para los fines
              específicos del servicio.
            </p>
          </div>
        </div>
      </Card>

      <Card className="mb-6">
        <h2 className="text-xl font-bold text-primary mb-6">Guía de Uso</h2>

        <div className="space-y-6">
          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">1. Carga de Facturas</h3>
            <p className="text-gray-700 mb-2">
              Para cargar facturas, ve a la sección "Cargar Facturas" en el menú lateral. Puedes arrastrar y soltar tus
              archivos o hacer clic para seleccionarlos desde tu dispositivo.
            </p>
            <p className="text-gray-700">
              Una vez cargadas, el sistema procesará automáticamente las facturas y extraerá los datos relevantes.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">2. Gestión de Facturas</h3>
            <p className="text-gray-700 mb-2">
              En el Dashboard, verás tus facturas organizadas por período fiscal. Haz clic en un período para ver todas
              las facturas correspondientes.
            </p>
            <p className="text-gray-700">
              Puedes ver la imagen original, editar los datos extraídos o eliminar facturas según sea necesario.
            </p>
          </div>

          <div>
            <h3 className="text-lg font-medium text-gray-900 mb-2">3. Generación de Declaraciones</h3>
            <p className="text-gray-700 mb-2">
              En la vista de un período fiscal, encontrarás un resumen de tus compras y ventas, así como un botón para
              generar el archivo Excel para la DNIT.
            </p>
            <p className="text-gray-700">
              Haz clic en "Generar Excel para DNIT" para descargar el archivo listo para presentar.
            </p>
          </div>
        </div>
      </Card>

      <Card>
        <h2 className="text-xl font-bold text-primary mb-6">Contacto</h2>
        <p className="text-gray-700 mb-4">
          Si tienes alguna pregunta o problema que no se aborda en esta sección, no dudes en contactarnos:
        </p>

        <div className="space-y-2">
          <p className="text-gray-700">
            <strong>Email:</strong> soporte@facturasimplepy.com
          </p>
          <p className="text-gray-700">
            <strong>Teléfono:</strong> +595 21 123 4567
          </p>
          <p className="text-gray-700">
            <strong>Horario de atención:</strong> Lunes a Viernes, 8:00 - 17:00
          </p>
        </div>
      </Card>
    </MainLayout>
  )
}

export default HelpPage
