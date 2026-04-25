# Use the official, lightweight Nginx alpine image
FROM nginx:alpine

# Copy our static simulation files into the Nginx server directory
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY ui.js /usr/share/nginx/html/
COPY engine.js /usr/share/nginx/html/

# Cloud Run injects a PORT environment variable (usually 8080).
# We must tell Nginx to listen on this specific port instead of default 80.
CMD sed -i -e 's/listen.*/listen '"$PORT"';/' /etc/nginx/conf.d/default.conf && nginx -g 'daemon off;'
