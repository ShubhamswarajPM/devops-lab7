pipeline {
    agent any

    tools {
        nodejs 'NodeJS20'
    }

    options {
        skipDefaultCheckout(true)
    }

    stages {
        stage('Checkout') {
            steps {
                checkout scm
            }
        }

        stage('Install') {
            steps {
                sh 'npm ci'
            }
        }

        stage('Test') {
            steps {
                sh 'npm test'
            }
        }

        stage('Build') {
            steps {
                sh 'npm run build'
                archiveArtifacts artifacts: 'dist/**', fingerprint: true
            }
        }

        stage('Deploy') {
            steps {
                sh '''
                    set -eu
                    DEPLOY_DIR="${JENKINS_HOME:?JENKINS_HOME is not set}/deployments/devops-lab7/${BUILD_NUMBER:?BUILD_NUMBER is not set}"
                    mkdir -p "$DEPLOY_DIR"
                    cp -R "$WORKSPACE/dist/." "$DEPLOY_DIR/"
                    cd "$DEPLOY_DIR"
                    npm ci --omit=dev
                '''
            }
        }

        stage('Verify') {
            steps {
                sh '''
                    set -eu
                    DEPLOY_DIR="${JENKINS_HOME:?JENKINS_HOME is not set}/deployments/devops-lab7/${BUILD_NUMBER:?BUILD_NUMBER is not set}"
                    LOG_FILE="$DEPLOY_DIR/verify.log"
                    PORT="$(node -e '
                        const net = require("node:net");
                        const server = net.createServer();
                        server.listen(0, "127.0.0.1", () => {
                            const { port } = server.address();
                            server.close(() => console.log(port));
                        });
                    ')"

                    cd "$DEPLOY_DIR"
                    PORT="$PORT" node app.js > "$LOG_FILE" 2>&1 &
                    APP_PID=$!

                    cleanup() {
                        kill "$APP_PID" 2>/dev/null || true
                        wait "$APP_PID" 2>/dev/null || true
                    }
                    trap cleanup EXIT
                    trap 'exit 1' INT TERM

                    attempt=0
                    until response="$(curl -fsS "http://127.0.0.1:$PORT/health" 2>/dev/null)"; do
                        attempt=$((attempt + 1))
                        if [ "$attempt" -ge 30 ]; then
                            cat "$LOG_FILE"
                            echo "Deployed application did not become healthy" >&2
                            exit 1
                        fi
                        sleep 1
                    done

                    HEALTH_RESPONSE="$response" node -e '
                        const body = JSON.parse(process.env.HEALTH_RESPONSE);
                        if (body.status !== "healthy") {
                            console.error("Unexpected health response:", body);
                            process.exit(1);
                        }
                    '
                    echo "Deployed application health check passed on port $PORT"
                '''
            }
        }
    }

    post {
        success {
            echo 'CI/CD pipeline completed successfully.'
        }
        failure {
            echo 'CI/CD pipeline failed.'
        }
    }
}
