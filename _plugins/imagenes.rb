# frozen_string_literal: true

# Prepara las imágenes de portada durante el build, para que quien publica
# desde el panel pueda subir cualquier foto sin pensar en medidas ni en peso.
#
# Para cada entrada o página con `image`:
#   - Si la imagen NO es un JPG de 1200x675 de menos de 250 KB (lo que WhatsApp,
#     Facebook y X necesitan para mostrar la miniatura grande), se genera una
#     versión que sí lo cumple y se usa solo para la previsualización del enlace.
#     Las apaisadas se recortan a 16:9; las verticales o cuadradas se centran
#     sobre Imperial Purple.
#   - La imagen original pasa a `cover` (la que se ve en la página), salvo que la
#     entrada ya tenga su propio `cover`.
#   - Si la imagen que se ve en la página es muy pesada, se sirve una versión
#     reducida (máx. 1600 px de ancho).
#
# Los archivos generados van a assets/img/auto/ (no se guardan en git).
# Requiere ImageMagick (`convert`, `identify`). Si no está, el build sigue
# igual y las imágenes se publican tal como se subieron.

require "open3"
require "digest"
require "fileutils"

module Creamos
  module Imagenes
    ANCHO = 1200
    ALTO = 675
    PESO_MAX = 250 * 1024
    FONDO = "#63055d"
    DIR = "assets/img/auto"
    WEB_ANCHO = 1600
    WEB_PESO = 600 * 1024

    module_function

    def disponible?
      return @disponible unless @disponible.nil?

      @disponible = system("convert -version > /dev/null 2>&1") && system("identify -version > /dev/null 2>&1")
    end

    def info(ruta)
      salida, estado = Open3.capture2e("identify", "-format", "%w %h %m", "#{ruta}[0]")
      return nil unless estado.success?

      ancho, alto, formato = salida.split
      [ancho.to_i, alto.to_i, formato]
    rescue StandardError
      nil
    end

    def nombre(ruta, sufijo)
      base = File.basename(ruta, ".*").downcase.gsub(/[^a-z0-9]+/, "-").gsub(/^-|-$/, "")
      "#{base}-#{Digest::MD5.file(ruta).hexdigest[0, 8]}-#{sufijo}.jpg"
    end

    def social_ok?(ruta, datos)
      ancho, alto, formato = datos
      formato == "JPEG" && ancho == ANCHO && alto == ALTO && File.size(ruta) <= PESO_MAX
    end

    def generar_social(origen, destino, datos)
      ancho, alto, = datos
      apaisada = ancho.to_f / alto >= 1.3
      geometria = apaisada ? "#{ANCHO}x#{ALTO}^" : "#{ANCHO}x#{ALTO}"
      [85, 78, 70, 62, 54, 46, 38].each do |calidad|
        ok = system("convert", "#{origen}[0]", "-auto-orient", "-background", (apaisada ? "white" : FONDO),
                    "-alpha", "remove", "-alpha", "off", "-resize", geometria, "-gravity", "center",
                    "-extent", "#{ANCHO}x#{ALTO}", "-strip", "-interlace", "Plane", "-quality", calidad.to_s, destino)
        return false unless ok
        return true if File.size(destino) <= PESO_MAX
      end
      true
    end

    def generar_web(origen, destino)
      system("convert", "#{origen}[0]", "-auto-orient", "-background", "white", "-alpha", "remove", "-alpha", "off",
             "-resize", "#{WEB_ANCHO}x#{WEB_ANCHO * 3}>", "-strip", "-interlace", "Plane", "-quality", "84", destino)
    end

    def local(site, valor)
      return nil unless valor.is_a?(String) && !valor.empty? && valor !~ %r{\A(https?:)?//}

      relativa = valor.sub(%r{\A/}, "")
      ruta = File.join(site.source, relativa)
      File.file?(ruta) ? ruta : nil
    end

    def publicar(site, nombre)
      relativa = "/#{DIR}/#{nombre}"
      unless site.static_files.any? { |f| f.relative_path == relativa }
        site.static_files << Jekyll::StaticFile.new(site, site.source, "/#{DIR}", nombre)
      end
      relativa
    end

    def procesar(site)
      unless disponible?
        Jekyll.logger.warn "Imágenes:", "ImageMagick no está instalado; se publican tal como se subieron."
        return
      end
      FileUtils.mkdir_p(File.join(site.source, DIR))
      documentos = site.collections.values.flat_map(&:docs) + site.pages
      documentos.each do |doc|
        begin
          procesar_documento(site, doc)
        rescue StandardError => e
          Jekyll.logger.warn "Imágenes:", "no se pudo preparar la imagen de #{doc.relative_path}: #{e.message}"
        end
      end
    end

    def procesar_documento(site, doc)
      original = doc.data["image"]
      ruta = local(site, original)
      if ruta
        datos = info(ruta)
        if datos && !social_ok?(ruta, datos)
          archivo = nombre(ruta, "social")
          destino = File.join(site.source, DIR, archivo)
          if File.file?(destino) || generar_social(ruta, destino, datos)
            doc.data["cover"] ||= original.start_with?("/") ? original : "/#{original}"
            doc.data["image"] = publicar(site, archivo)
            Jekyll.logger.info "Imágenes:", "#{doc.relative_path}: previsualización generada (#{File.size(destino) / 1024} KB)"
          end
        end
      end

      portada = doc.data["cover"]
      ruta_portada = local(site, portada)
      return unless ruta_portada

      datos = info(ruta_portada)
      return unless datos && (datos[0] > WEB_ANCHO || File.size(ruta_portada) > WEB_PESO)

      archivo = nombre(ruta_portada, "web")
      destino = File.join(site.source, DIR, archivo)
      return unless File.file?(destino) || generar_web(ruta_portada, destino)
      return unless File.size(destino) < File.size(ruta_portada)

      doc.data["cover"] = publicar(site, archivo)
    end
  end
end

Jekyll::Hooks.register :site, :post_read do |site|
  Creamos::Imagenes.procesar(site)
end
