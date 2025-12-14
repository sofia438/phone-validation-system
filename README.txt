phone-validation-system/
├── docker-compose.yml
├── README.txt
├── api/
│   ├── Dockerfile
│   ├── package.json
│   ├── package-lock.json
│   ├── server.js
│   
├── frontend/
│   ├── Dockerfile
│   ├── index.html
│   ├── style.css
│   ├── script.js
│   └── nginx.conf
└── db/
    ├── Dockerfile
    └── init.sql

Frontend Application: http://localhost:8080

Backend API: http://localhost:3000

Database Admin (phpMyAdmin): http://localhost:8081

Database Port: 3307 (use MySQL client)
# Rebuild and start
docker-compose up --build
# Stop services
docker-compose down
docker-compose ps