FROM maven:3.9-eclipse-temurin-21 AS build
WORKDIR /app
COPY pom.xml .
RUN mvn dependency:go-offline -B
COPY src ./src
RUN mvn clean package -DskipTests -B

FROM eclipse-temurin:21-jre-alpine
WORKDIR /app
RUN mkdir -p /app/uploads/resumes
COPY --from=build /app/target/hiresense-backend-1.0.0.jar app.jar

# Tuned for 512 MB free-tier containers (e.g., Render Free)
ENV JAVA_TOOL_OPTIONS="-Xms128m -Xmx280m -XX:+UseSerialGC -XX:MaxMetaspaceSize=110m"
ENV UPLOAD_DIR=/app/uploads/resumes

EXPOSE 8080
ENTRYPOINT ["java", "-jar", "app.jar"]
