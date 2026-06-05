# Mchakataji Spring Boot Backend

Spring Boot + MySQL API scaffold for the Angular app.

## Setup

1. Create a MySQL database named `mchakataji_enterprise` in MySQL Workbench.
2. Update `src/main/resources/application.properties` with your MySQL username/password.
3. Install Maven if it is not already installed.
4. Start the backend:

```bash
mvn spring-boot:run
```

The API runs at `http://localhost:3000/api`.

Spring JPA is set to `ddl-auto=update`, so tables are created automatically.
