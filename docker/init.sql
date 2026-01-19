-- Create user and database
CREATE USER harpa_user WITH PASSWORD 'harpa_password';
CREATE DATABASE harpa_digital OWNER harpa_user;
GRANT ALL PRIVILEGES ON DATABASE harpa_digital TO harpa_user;

