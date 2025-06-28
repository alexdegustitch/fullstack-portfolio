FROM python:3.11-slim

# Install Java 21 from Adoptium
RUN apt-get update && \
    apt-get install -y wget gnupg curl && \
    wget -qO - https://packages.adoptium.net/artifactory/api/gpg/key/public | gpg --dearmor -o /usr/share/keyrings/adoptium.gpg && \
    echo "deb [signed-by=/usr/share/keyrings/adoptium.gpg] https://packages.adoptium.net/artifactory/deb bookworm main" > /etc/apt/sources.list.d/adoptium.list && \
    apt-get update && \
    apt-get install -y temurin-21-jre && \
    rm -rf /var/lib/apt/lists/*

# Flask setup
WORKDIR /app
COPY . /app
RUN pip install --no-cache-dir -r requirements.txt

VOLUME ["/apps"]

CMD ["flask", "--app", "app", "run", "--host=0.0.0.0", "--port=5000"]
