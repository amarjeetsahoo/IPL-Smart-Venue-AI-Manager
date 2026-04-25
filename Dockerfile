# Use the official, lightweight Nginx alpine image
FROM nginx:alpine

# Copy our static simulation files into the Nginx server directory
COPY index.html /usr/share/nginx/html/
COPY style.css /usr/share/nginx/html/
COPY ui.js /usr/share/nginx/html/
COPY engine.js /usr/share/nginx/html/

# Expose port 80 (Cloud Run handles routing to this port automatically)
EXPOSE 80

# Start Nginx
CMD ["nginx", "-g", "daemon off;"]
