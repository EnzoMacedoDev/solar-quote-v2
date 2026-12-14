# ---------- 1) Compila o projeto ----------
FROM eclipse-temurin:25-jdk AS build
WORKDIR /app

# baixa as dependências primeiro (fica em cache enquanto o pom.xml não mudar)
COPY .mvn .mvn
COPY mvnw pom.xml ./
RUN chmod +x mvnw && ./mvnw -B -q dependency:go-offline

COPY src src
RUN ./mvnw -B -q package -DskipTests

# ---------- 2) Imagem final, só com o Java de execução ----------
FROM eclipse-temurin:25-jre
WORKDIR /app

# não roda como administrador
RUN useradd --system --uid 10001 solarquote
COPY --from=build /app/target/*.jar app.jar
USER solarquote

# ajustado para os 512 MB do plano grátis do Render
ENV JAVA_OPTS="-XX:MaxRAMPercentage=70 -XX:+UseSerialGC -XX:TieredStopAtLevel=1 -Xss512k"

EXPOSE 8080
ENTRYPOINT ["sh", "-c", "exec java $JAVA_OPTS -jar app.jar"]
