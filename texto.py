import os

# Directorio actual donde se ejecuta el script
current_dir = os.getcwd()

# Nombre del archivo de salida
output_filename = 'combined_text_files.txt'

# Ruta absoluta del archivo de salida
output_path = os.path.abspath(os.path.join(current_dir, output_filename))

# Extensiones de archivos de texto soportadas
text_extensions = ('.js', '.mjs', '.svelte')

# Abrir el archivo de salida en modo escritura
with open(output_path, 'w', encoding='utf-8') as out:
    # Recorrer el directorio actual y todas las subcarpetas recursivamente
    for root, dirs, files in os.walk(current_dir):
        # Ignorar la carpeta node_modules
        if 'node_modules' in dirs:
            dirs.remove('node_modules')  # Excluye node_modules de la búsqueda
        
        for file in files:
            # Verificar si el archivo tiene una extensión permitida (.js, .mjs, .svelte)
            if not file.lower().endswith(text_extensions):
                continue
                
            # Ruta absoluta del archivo actual
            filepath = os.path.abspath(os.path.join(root, file))
            
            # Saltar el archivo de salida si se encuentra
            if filepath == output_path:
                continue
            
            try:
                # Intentar abrir el archivo como texto (UTF-8)
                with open(filepath, 'r', encoding='utf-8') as f:
                    content = f.read()
                
                # Escribir la dirección relativa del archivo
                relative_path = os.path.relpath(filepath, current_dir)
                out.write(f"Archivo: {relative_path}\n\n")
                
                # Escribir el contenido del archivo
                out.write(content)
                
                # Añadir un separador para el siguiente archivo
                out.write("\n\n---\n\n")
            
            except UnicodeDecodeError:
                # No es un archivo de texto legible, saltar
                pass
            
            except Exception as e:
                # Otros errores (por ejemplo, permisos), saltar
                pass

print(f"Proceso completado. El archivo combinado se ha guardado en: {output_path}")