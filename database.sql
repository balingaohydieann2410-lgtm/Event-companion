CREATE DATABASE IF NOT EXISTS campus_event_companion
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE campus_event_companion;

CREATE TABLE IF NOT EXISTS users (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  role ENUM('student', 'org', 'admin') NOT NULL,
  email VARCHAR(190) NOT NULL,
  password_hash VARCHAR(255) NOT NULL,
  name VARCHAR(150) NOT NULL,
  student_id VARCHAR(50) DEFAULT NULL,
  course VARCHAR(150) DEFAULT NULL,
  org_id VARCHAR(80) DEFAULT NULL,
  members INT UNSIGNED DEFAULT NULL,
  description TEXT DEFAULT NULL,
  status ENUM('approved', 'pending', 'rejected') NOT NULL DEFAULT 'approved',
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_users_email (email),
  UNIQUE KEY uq_users_org_id (org_id)
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS event_registrations (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  user_id INT UNSIGNED NOT NULL,
  event_id INT UNSIGNED NOT NULL,
  ticket_code VARCHAR(40) NOT NULL,
  status ENUM('Pending', 'Checked in', 'Cancelled') NOT NULL DEFAULT 'Pending',
  registered_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  UNIQUE KEY uq_registration_user_event (user_id, event_id),
  UNIQUE KEY uq_registration_ticket (ticket_code),
  KEY idx_registration_event (event_id),
  CONSTRAINT fk_registration_user FOREIGN KEY (user_id) REFERENCES users (id) ON DELETE CASCADE
) ENGINE=InnoDB;

CREATE TABLE IF NOT EXISTS org_events (
  id INT UNSIGNED NOT NULL AUTO_INCREMENT,
  org_id VARCHAR(80) NOT NULL,
  title VARCHAR(180) NOT NULL,
  category VARCHAR(50) NOT NULL,
  event_date DATE NOT NULL,
  event_time VARCHAR(20) NOT NULL,
  venue VARCHAR(255) NOT NULL,
  capacity INT UNSIGNED NOT NULL DEFAULT 100,
  description TEXT NOT NULL,
  image LONGTEXT DEFAULT NULL,
  review_status ENUM('pending', 'approved', 'rejected', 'on_hold') NOT NULL DEFAULT 'pending',
  cancelled TINYINT(1) NOT NULL DEFAULT 0,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (id),
  KEY idx_org_events_org (org_id),
  KEY idx_org_events_review (review_status, cancelled),
  CONSTRAINT fk_org_events_org FOREIGN KEY (org_id) REFERENCES users (org_id) ON DELETE CASCADE
) ENGINE=InnoDB;

-- Demo accounts for local development; change these passwords before deployment.
INSERT INTO users (role, email, password_hash, name, student_id, course, status)
VALUES (
  'student',
  'balingao.406812@ortigas-cainta.sti.edu.ph',
  '$2y$10$OMYWIkUgv3JxkPsXxV9B8eYRS7NKTbzlsYm98V6zAybJ2eaQZztQW',
  'Hyds Balingao',
  '406812',
  'BS in Computer Science',
  'approved'
)
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO users (role, email, password_hash, name, course, org_id, members, description, status)
VALUES (
  'org',
  'org@ortigas-cainta.sti.edu.ph',
  '$2y$10$erddX5HedRk1YMpUuQ/1E.HXJky6zmAFtoY1lygDkc0DHvOlW6Xvy',
  'ALPHA',
  'BS in Computer Science',
  'ORG-ALPHA',
  64,
  'Computer Science and IT students: coding, hackathons and tech talks.',
  'approved'
)
ON DUPLICATE KEY UPDATE email = VALUES(email);

INSERT INTO users (role, email, password_hash, name, status)
VALUES (
  'admin',
  'davis@ortigas-cainta.sti.edu.ph',
  '$2y$10$s8ZaSfm5DIfSR3FVcVW2vOfly9zkunQZoqjCs1SrKLLfWQ72axXzi',
  'Sarah Davis',
  'approved'
)
ON DUPLICATE KEY UPDATE email = VALUES(email);
