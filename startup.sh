#!/bin/sh

echo "Running"
echo "Waiting for postgres_db services to start..."

wait_for_port() {
  HOST=$1
  PORT=$2

  while true; do
    nc -z "$HOST" "$PORT"
    result=$?

    if [ $result -eq 0 ]; then
      echo "Port $PORT on host $HOST is open. Service is ready!"
      break
    else
      echo "Port $PORT on host $HOST is not open. Waiting..."
      sleep 1
    fi
  done
}

# Call the function with rabbitmq
# wait_for_port "rabbitmq" "5672"

# Call the function with local_pgdb
wait_for_port "local_pgdb" "5432"

# /bin/sh /app/process.sh rabbitmq:5672 -- echo "RabbitMQ is ready!"
# /bin/sh /app/process.sh local_pgdb:5432 -- echo "PostgreSQL is ready!"
